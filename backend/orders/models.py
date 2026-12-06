from django.db import models
from accounts.models import Users


class Configurations(models.Model):
    config_id = models.AutoField(db_column='Config_ID', primary_key=True)
    paper_size = models.CharField(db_column='Paper_Size', max_length=2)
    color_mode = models.CharField(db_column='Color_Mode', max_length=11)
    layout = models.CharField(db_column='Layout', max_length=12)
    binding_type = models.CharField(db_column='Binding_Type', max_length=9)
    price_per_page = models.DecimalField(
        db_column='Price_Per_Page', max_digits=10, decimal_places=2)

    class Meta:
        managed = False
        db_table = 'Configurations'

    def __str__(self):
        return f"{self.paper_size} | {self.color_mode} | {self.binding_type} ({self.price_per_page} EGP)"


class Documents(models.Model):
    document_id = models.AutoField(db_column='Document_ID', primary_key=True)
    customer = models.ForeignKey(
        Users, models.DO_NOTHING, db_column='Customer_ID')
    file_name = models.CharField(db_column='File_Name', max_length=255)
    file_path = models.CharField(db_column='File_Path', max_length=500)
    file_type = models.CharField(db_column='File_Type', max_length=50)
    page_count = models.IntegerField(db_column='Page_Count')
    uploaded_at = models.DateTimeField(
        db_column='Uploaded_At', auto_now_add=True, blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'Documents'

    def __str__(self):
        return f"{self.file_name} ({self.page_count} pages)"


class Orders(models.Model):
    order_id = models.AutoField(db_column='Order_ID', primary_key=True)
    customer = models.ForeignKey(
        Users, models.DO_NOTHING, db_column='Customer_ID', related_name='customer_orders')
    operator = models.ForeignKey(Users, models.DO_NOTHING, db_column='Operator_ID',
                                 related_name='operator_orders', blank=True, null=True)
    delivery_agent = models.ForeignKey(
        Users, models.DO_NOTHING, db_column='Delivery_Agent_ID', related_name='delivery_orders', blank=True, null=True)
    order_date = models.DateTimeField(
        db_column='Order_Date', auto_now_add=True, blank=True, null=True)
    order_status = models.CharField(
        db_column='Order_Status', max_length=16, default='Pending')
    delivery_address = models.CharField(
        db_column='Delivery_Address', max_length=255)
    total_amount = models.DecimalField(
        db_column='Total_Amount', max_digits=10, decimal_places=2)

    class Meta:
        managed = False
        db_table = 'Orders'

    def __str__(self):
        return f"Order #{self.order_id} - {self.order_status}"


class OrderItem(models.Model):
    order_item_id = models.AutoField(
        db_column='Order_Item_ID', primary_key=True)
    order = models.ForeignKey(
        Orders, models.DO_NOTHING, db_column='Order_ID', related_name='items')
    document = models.ForeignKey(
        Documents, models.DO_NOTHING, db_column='Document_ID')
    config = models.ForeignKey(
        Configurations, models.DO_NOTHING, db_column='Config_ID')
    copies = models.IntegerField(db_column='Copies')
    subtotal = models.DecimalField(
        db_column='Subtotal', max_digits=10, decimal_places=2)

    class Meta:
        managed = False
        db_table = 'Order_Item'

    def __str__(self):
        return f"Item #{self.order_item_id} (Order #{self.order_id})"


class Payment(models.Model):
    payment_id = models.AutoField(db_column='Payment_ID', primary_key=True)
    order = models.OneToOneField(
        Orders, models.DO_NOTHING, db_column='Order_ID', related_name='payment')
    payment_method = models.CharField(
        db_column='Payment_Method', max_length=16)
    payment_status = models.CharField(db_column='Payment_Status', max_length=8)
    amount_paid = models.DecimalField(
        db_column='Amount_Paid', max_digits=10, decimal_places=2)
    payment_date = models.DateTimeField(
        db_column='Payment_Date', auto_now_add=True, blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'Payment'

    def __str__(self):
        return f"Payment #{self.payment_id} - {self.payment_status}"
