from django.contrib import admin
from .models import Configurations, Documents, Orders, OrderItem, Payment

admin.site.register([Configurations, Documents, Orders, OrderItem, Payment])