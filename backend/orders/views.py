import os
import uuid
from decimal import Decimal, ROUND_HALF_UP
from django.conf import settings
from django.db import transaction
from pypdf import PdfReader
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.models import Users
from .models import Configurations, Documents, Orders, OrderItem, Payment
from .serializers import (
    ConfigurationSerializer,
    DocumentSerializer,
    OrderSerializer,
    get_order_delivery_pin,
)

VALID_PAPER_SIZES = {'A0', 'A1', 'A2', 'A3', 'A4', 'A5'}
VALID_COLOR_MODES = {'Black_White', 'Color'}
VALID_LAYOUTS = {'Single_Sided', 'Double_Sided'}
VALID_BINDINGS = {'None', 'Spiral', 'Thermal', 'Hardcover'}


def normalize_spec_values(paper_size, color_mode, layout, binding_type):
    size = str(paper_size or 'A4').strip().upper()
    if size not in VALID_PAPER_SIZES:
        size = 'A4'

    raw_color = str(color_mode or 'Black_White').strip().lower()
    color = 'Color' if 'color' in raw_color else 'Black_White'

    raw_layout = str(layout or 'Single_Sided').strip().lower()
    layout_val = 'Double_Sided' if 'double' in raw_layout else 'Single_Sided'

    raw_binding = str(binding_type or 'None').strip().lower()
    if 'spiral' in raw_binding:
        binding = 'Spiral'
    elif 'thermal' in raw_binding:
        binding = 'Thermal'
    elif 'hard' in raw_binding:
        binding = 'Hardcover'
    else:
        binding = 'None'

    # Large format sheets (A0-A2) print single-sided without binding
    if size in {'A0', 'A1', 'A2'}:
        layout_val = 'Single_Sided'
        binding = 'None'

    return size, color, layout_val, binding


def compute_price_per_page(paper_size, color_mode, layout, binding_type):
    base_rates = {
        ('A5', 'Black_White'): Decimal('0.75'),
        ('A5', 'Color'): Decimal('3.50'),
        ('A4', 'Black_White'): Decimal('1.00'),
        ('A4', 'Color'): Decimal('4.50'),
        ('A3', 'Black_White'): Decimal('2.50'),
        ('A3', 'Color'): Decimal('10.00'),
        ('A2', 'Black_White'): Decimal('6.00'),
        ('A2', 'Color'): Decimal('15.00'),
        ('A1', 'Black_White'): Decimal('10.00'),
        ('A1', 'Color'): Decimal('25.00'),
        ('A0', 'Black_White'): Decimal('18.00'),
        ('A0', 'Color'): Decimal('40.00'),
    }
    price = base_rates.get((paper_size, color_mode), Decimal('1.00'))

    if layout == 'Double_Sided':
        price = price * Decimal('1.40')

    binding_addons = {
        'None': Decimal('0.00'),
        'Spiral': Decimal('0.50'),
        'Thermal': Decimal('0.50'),
        'Hardcover': Decimal('1.50'),
    }
    price += binding_addons.get(binding_type, Decimal('0.00'))
    return price.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)


class ConfigurationListView(APIView):
    def get(self, request):
        configs = Configurations.objects.all()
        return Response(ConfigurationSerializer(configs, many=True).data)


class DocumentUploadView(APIView):
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        if not request.user or not getattr(request.user, 'user_id', None):
            return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

        uploaded_file = request.FILES.get('file')
        if not uploaded_file:
            return Response({'error': 'No file provided'}, status=status.HTTP_400_BAD_REQUEST)

        if not uploaded_file.name.lower().endswith('.pdf'):
            return Response({'error': 'Only PDF files are allowed'}, status=status.HTTP_400_BAD_REQUEST)

        if uploaded_file.size > 25 * 1024 * 1024:
            return Response({'error': 'File size exceeds 25MB limit'}, status=status.HTTP_400_BAD_REQUEST)

        upload_dir = os.path.join(settings.MEDIA_ROOT, 'documents')
        os.makedirs(upload_dir, exist_ok=True)
        unique_name = f"{uuid.uuid4().hex}_{uploaded_file.name}"
        full_path = os.path.join(upload_dir, unique_name)

        with open(full_path, 'wb+') as destination:
            for chunk in uploaded_file.chunks():
                destination.write(chunk)

        try:
            reader = PdfReader(full_path)
            page_count = len(reader.pages)
            if page_count == 0:
                raise ValueError("Empty PDF")
        except Exception:
            os.remove(full_path)
            return Response({'error': 'Invalid or corrupted PDF file'}, status=status.HTTP_400_BAD_REQUEST)

        doc = Documents.objects.create(
            customer=request.user,
            file_name=uploaded_file.name,
            file_path=f"documents/{unique_name}",
            file_type='application/pdf',
            page_count=page_count
        )

        return Response(DocumentSerializer(doc, context={'request': request}).data, status=status.HTTP_201_CREATED)


class OrderListCreateView(APIView):
    def get(self, request):
        if not request.user or not getattr(request.user, 'user_id', None):
            return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

        role = request.user.role
        if role == 'Customer':
            orders = Orders.objects.filter(customer=request.user).order_by('-order_date')
        elif role == 'Operator':
            orders = Orders.objects.all().order_by('-order_date')
        elif role == 'Delivery_Agent':
            orders = Orders.objects.filter(delivery_agent=request.user).order_by('-order_date')
        else:
            orders = Orders.objects.none()

        serializer = OrderSerializer(orders, many=True, context={'request': request})
        return Response(serializer.data)

    @transaction.atomic
    def post(self, request):
        if not request.user or not getattr(request.user, 'user_id', None):
            return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)

        delivery_address = request.data.get('delivery_address', '').strip()
        payment_method = request.data.get('payment_method', 'Cash_on_Delivery')
        delivery_fee = Decimal(str(request.data.get('delivery_fee', '0')))
        items_data = request.data.get('items', [])

        allowed_methods = ['Cash_on_Delivery', 'Credit_Card', 'Vodafone_Cash', 'InstaPay']
        if payment_method not in allowed_methods:
            return Response({'error': 'Invalid payment method'}, status=status.HTTP_400_BAD_REQUEST)

        if not delivery_address or not items_data:
            return Response({'error': 'Delivery address and at least one item are required'}, status=status.HTTP_400_BAD_REQUEST)

        total_amount = delivery_fee
        prepared_items = []

        for item in items_data:
            doc = Documents.objects.filter(document_id=item.get('document_id')).first()
            copies = int(item.get('copies', 1))

            if not doc or copies < 1:
                return Response({'error': 'Invalid document or copies count'}, status=status.HTTP_400_BAD_REQUEST)

            has_explicit_specs = any(
                item.get(k) is not None
                for k in ('paper_size', 'color_mode', 'layout', 'binding_type')
            )

            if has_explicit_specs:
                size, color, layout_val, binding = normalize_spec_values(
                    item.get('paper_size'),
                    item.get('color_mode'),
                    item.get('layout'),
                    item.get('binding_type'),
                )
                config = Configurations.objects.filter(
                    paper_size=size,
                    color_mode=color,
                    layout=layout_val,
                    binding_type=binding,
                ).first()

                if not config:
                    unit_price = compute_price_per_page(size, color, layout_val, binding)
                    config = Configurations.objects.create(
                        paper_size=size,
                        color_mode=color,
                        layout=layout_val,
                        binding_type=binding,
                        price_per_page=unit_price,
                    )
            else:
                config = Configurations.objects.filter(config_id=item.get('config_id')).first()

            if not config:
                return Response({'error': 'Invalid print configuration'}, status=status.HTTP_400_BAD_REQUEST)

            subtotal = Decimal(doc.page_count) * config.price_per_page * Decimal(copies)
            total_amount += subtotal
            prepared_items.append((doc, config, copies, subtotal))

        order = Orders.objects.create(
            customer=request.user,
            order_status='Pending',
            delivery_address=delivery_address,
            total_amount=total_amount
        )

        for doc, config, copies, subtotal in prepared_items:
            OrderItem.objects.create(
                order=order,
                document=doc,
                config=config,
                copies=copies,
                subtotal=subtotal
            )

        payment_status = 'Pending' if payment_method == 'Cash_on_Delivery' else 'Paid'
        Payment.objects.create(
            order=order,
            payment_method=payment_method,
            payment_status=payment_status,
            amount_paid=total_amount
        )

        return Response(OrderSerializer(order, context={'request': request}).data, status=status.HTTP_201_CREATED)


class AssignAgentView(APIView):
    def patch(self, request, order_id):
        if not request.user or request.user.role != 'Operator':
            return Response({'error': 'Only operators can assign delivery agents'}, status=status.HTTP_403_FORBIDDEN)

        order = Orders.objects.filter(order_id=order_id).first()
        if not order:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)

        agent_id = request.data.get('delivery_agent_id')
        agent = Users.objects.filter(user_id=agent_id, role='Delivery_Agent').first()
        if not agent:
            return Response({'error': 'Valid delivery agent not found'}, status=status.HTTP_400_BAD_REQUEST)

        order.operator = request.user
        order.delivery_agent = agent
        order.save()

        return Response(OrderSerializer(order, context={'request': request}).data)


class UpdateOrderStatusView(APIView):
    def patch(self, request, order_id):
        if not request.user or request.user.role not in ['Operator', 'Delivery_Agent']:
            return Response({'error': 'Unauthorized role'}, status=status.HTTP_403_FORBIDDEN)

        order = Orders.objects.filter(order_id=order_id).first()
        if not order:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)

        new_status = request.data.get('order_status')
        allowed_statuses = ['Pending', 'Processing', 'Printing', 'Out_for_Delivery', 'Delivered', 'Cancelled']
        if new_status not in allowed_statuses:
            return Response({'error': f"Status must be one of: {', '.join(allowed_statuses)}"}, status=status.HTTP_400_BAD_REQUEST)

        if new_status == 'Delivered':
            submitted_pin = str(request.data.get('delivery_pin', '')).strip()
            expected_pin = get_order_delivery_pin(order)
            if not submitted_pin:
                return Response(
                    {'error': 'Customer 4-digit Delivery PIN is required to confirm delivery.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            if submitted_pin != expected_pin:
                return Response(
                    {'error': 'Incorrect Delivery PIN. Ask the customer for the 4-digit code shown on their order.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        if request.user.role == 'Operator' and not order.operator:
            order.operator = request.user

        order.order_status = new_status
        order.save()

        if new_status == 'Delivered' and hasattr(order, 'payment') and order.payment.payment_status != 'Paid':
            order.payment.payment_status = 'Paid'
            order.payment.save()

        return Response(OrderSerializer(order, context={'request': request}).data)

    