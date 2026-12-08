from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.models import Users
from .models import ChatChannel, ChatMessage
from .serializers import ChatChannelSerializer, ChatMessageSerializer

DEFAULT_CHANNELS = [
    {
        'slug': 'attendance',
        'name': 'الحضور والانصراف',
        'description': 'متابعة مواعيد حضور وانصراف الموظفين وبداية ونهاية الشيفتات',
        'accent_color': '#10B981',
    },
    {
        'slug': 'issues',
        'name': 'المشاكل والأعطال',
        'description': 'التبليغ عن مشاكل الماكينات، نقص الخامات، أو عقبات التوصيل ومتابعة حلها',
        'accent_color': '#EC4899',
    },
    {
        'slug': 'general',
        'name': 'تواصل الموظفين',
        'description': 'مساحة التواصل اليومي والتنسيق بين الأوبريتورز وفريق الدليفري',
        'accent_color': '#2D68FE',
    },
]


def ensure_default_channels():
    for ch in DEFAULT_CHANNELS:
        ChatChannel.objects.get_or_create(
            slug=ch['slug'],
            defaults={
                'name': ch['name'],
                'description': ch['description'],
                'accent_color': ch['accent_color'],
            },
        )


def resolve_staff_user(request):
    user = getattr(request, 'user', None)
    if isinstance(user, Users) and user.role in ['Operator', 'Delivery_Agent']:
        return user

    sender_id = request.data.get('sender_id') or request.query_params.get('sender_id')
    if sender_id:
        return Users.objects.filter(
            user_id=sender_id,
            role__in=['Operator', 'Delivery_Agent'],
        ).first()
    return None


class ChannelListView(APIView):
    def get(self, request):
        ensure_default_channels()
        channels = ChatChannel.objects.all().order_by('id')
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
            # آخر 100 رسالة عند الفتح أول مرة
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