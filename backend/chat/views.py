from django.core.cache import cache
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.models import Users
from orders.models import Orders
from orders.serializers import get_order_delivery_pin
from .models import ChatChannel, ChatMessage
from .serializers import ChatChannelSerializer, ChatMessageSerializer

DEFAULT_CHANNELS = [
    {
        'slug': 'issues',
        'name': 'Issues & Escalations',
        'description': 'Machine faults, paper/toner shortages & delivery blockers',
        'accent_color': '#EC4899',
    },
    {
        'slug': 'general',
        'name': 'Team General',
        'description': 'Daily shift handoffs & operator-courier coordination',
        'accent_color': '#2D68FE',
    },
]

ACTIVE_DELIVERY_STATUSES = ['Pending', 'Processing', 'Printing', 'Out_for_Delivery']


def ensure_default_channels():
    for ch in DEFAULT_CHANNELS:
        ChatChannel.objects.update_or_create(
            slug=ch['slug'],
            defaults={
                'name': ch['name'],
                'description': ch['description'],
                'accent_color': ch['accent_color'],
            },
        )


def resolve_any_user(request):
    user = getattr(request, 'user', None)
    if isinstance(user, Users) and getattr(user, 'user_id', None):
        return user

    uid = (
        request.data.get('user_id')
        or request.data.get('sender_id')
        or request.query_params.get('user_id')
        or request.query_params.get('sender_id')
    )
    if uid and str(uid).isdigit():
        return Users.objects.filter(user_id=int(uid)).first()
    return None


def resolve_staff_user(request):
    user = resolve_any_user(request)
    if user and user.role in ['Operator', 'Delivery_Agent']:
        return user
    return None


def get_active_assigned_order(user):
    if not user:
        return None
    if user.role == 'Customer':
        return (
            Orders.objects.select_related('customer', 'delivery_agent')
            .filter(
                customer=user,
                delivery_agent__isnull=False,
                order_status__in=ACTIVE_DELIVERY_STATUSES,
            )
            .order_by('-order_date')
            .first()
        )
    if user.role == 'Delivery_Agent':
        return (
            Orders.objects.select_related('customer', 'delivery_agent')
            .filter(
                delivery_agent=user,
                order_status__in=ACTIVE_DELIVERY_STATUSES,
            )
            .order_by('-order_date')
            .first()
        )
    return None


class ChannelListView(APIView):
    def get(self, request):
        ensure_default_channels()
        channels = ChatChannel.objects.exclude(slug='attendance').order_by('id')
        return Response(ChatChannelSerializer(channels, many=True).data)


class ChannelMessagesView(APIView):
    def get(self, request, slug):
        ensure_default_channels()
        channel = get_object_or_404(ChatChannel, slug=slug)
        since_id = request.query_params.get('since_id')

        qs = channel.messages.select_related('sender').all()
        if since_id and str(since_id).isdigit():
            qs = qs.filter(id__gt=int(since_id))
        else:
            total = qs.count()
            if total > 100:
                qs = qs[total - 100:]

        return Response(ChatMessageSerializer(qs, many=True).data)

    def post(self, request, slug):
        ensure_default_channels()
        channel = get_object_or_404(ChatChannel, slug=slug)
        sender = resolve_staff_user(request)
        if not sender:
            return Response(
                {'error': 'Only authorized staff members can post in team channels.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        content = str(request.data.get('content', '')).strip()
        if not content:
            return Response(
                {'error': 'Message content cannot be empty.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        msg_type = request.data.get('message_type', 'text')
        if slug == 'issues' and msg_type == 'text':
            msg_type = 'issue'

        valid_types = {'text', 'attendance_in', 'attendance_out', 'issue'}
        if msg_type not in valid_types:
            msg_type = 'text'

        msg = ChatMessage.objects.create(
            channel=channel,
            sender=sender,
            content=content,
            message_type=msg_type,
        )
        return Response(ChatMessageSerializer(msg).data, status=status.HTTP_201_CREATED)


class ToggleIssueResolvedView(APIView):
    def patch(self, request, pk):
        sender = resolve_staff_user(request)
        if not sender:
            return Response(
                {'error': 'Staff access required.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        msg = get_object_or_404(ChatMessage, pk=pk)
        msg.is_resolved = not msg.is_resolved
        msg.save(update_fields=['is_resolved'])
        return Response(ChatMessageSerializer(msg).data)


class OrderCustomerChatView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user = resolve_any_user(request)
        order = get_active_assigned_order(user)
        if not order:
            return Response({'active_order': None, 'messages': []})

        cache_key = f'inkdrop_order_chat_{order.order_id}'
        messages = cache.get(cache_key, [])
        pin_code = get_order_delivery_pin(order) if user.role == 'Customer' else None

        return Response(
            {
                'active_order': {
                    'order_id': order.order_id,
                    'order_status': order.order_status,
                    'delivery_address': order.delivery_address,
                    'delivery_pin': pin_code,
                    'customer_id': order.customer.user_id,
                    'customer_name': order.customer.full_name,
                    'delivery_agent_id': order.delivery_agent.user_id,
                    'delivery_agent_name': order.delivery_agent.full_name,
                },
                'messages': messages,
            }
        )

    def post(self, request):
        user = resolve_any_user(request)
        order = get_active_assigned_order(user)
        if not order:
            return Response(
                {'error': 'No active assigned delivery order found.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        content = str(request.data.get('content', '')).strip()
        if not content:
            return Response(
                {'error': 'Message cannot be empty.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cache_key = f'inkdrop_order_chat_{order.order_id}'
        messages = list(cache.get(cache_key, []))
        new_msg = {
            'id': len(messages) + 1,
            'sender_id': user.user_id,
            'sender_name': user.full_name,
            'sender_role': user.role,
            'content': content,
            'is_pin': bool(request.data.get('is_pin', False)),
            'created_at': timezone.now().isoformat(),
        }
        messages.append(new_msg)
        cache.set(cache_key, messages, timeout=86400)

        return Response(new_msg, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([AllowAny])
def staff_roster(request):
    uid = request.query_params.get('user_id') or getattr(request.user, 'user_id', None)
    if uid:
        try:
            cache.set(f'inkdrop_staff_online_{int(uid)}', True, timeout=20)
        except (TypeError, ValueError):
            pass

    staff_qs = Users.objects.filter(
        role__in=['Operator', 'Delivery_Agent', 'Delivery Agent']
    ).order_by('user_id')

    data = [
        {
            'id': u.user_id,
            'full_name': u.full_name,
            'role': u.role,
            'is_online': bool(cache.get(f'inkdrop_staff_online_{u.user_id}')),
        }
        for u in staff_qs
    ]
    return Response(data)