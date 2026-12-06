from rest_framework import serializers
from .models import Configurations, Documents, Orders, OrderItem, Payment


class ConfigurationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Configurations
        fields = '__all__'


class DocumentSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = Documents
        fields = ['document_id', 'file_name', 'file_path', 'file_url', 'file_type', 'page_count', 'uploaded_at']

    def get_file_url(self, obj):
        request = self.context.get('request')
        if request and obj.file_path:
            return request.build_absolute_uri(f"/media/{obj.file_path}")
        return f"/media/{obj.file_path}"


class OrderItemDetailSerializer(serializers.ModelSerializer):
    document = DocumentSerializer(read_only=True)
    config = ConfigurationSerializer(read_only=True)

    class Meta:
        model = OrderItem
        fields = ['order_item_id', 'document', 'config', 'copies', 'subtotal']


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ['payment_id', 'payment_method', 'payment_status', 'amount_paid', 'payment_date']


class OrderSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source='customer.full_name', read_only=True)
    customer_phone = serializers.CharField(source='customer.phone_number', read_only=True)
    operator_name = serializers.CharField(source='operator.full_name', read_only=True, default=None)
    delivery_agent_name = serializers.CharField(source='delivery_agent.full_name', read_only=True, default=None)
    items = serializers.SerializerMethodField()
    payment = PaymentSerializer(read_only=True)

    class Meta:
        model = Orders
        fields = [
            'order_id', 'customer', 'customer_name', 'customer_phone',
            'operator', 'operator_name', 'delivery_agent', 'delivery_agent_name',
            'order_date', 'order_status', 'delivery_address', 'total_amount',
            'items', 'payment'
        ]

    def get_items(self, obj):
        qs = obj.items.all() if hasattr(obj, 'items') else obj.orderitem_set.all()
        return OrderItemDetailSerializer(qs, many=True, context=self.context).data