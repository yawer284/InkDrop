from django.urls import path
from .views import (
    ConfigurationListView,
    DocumentUploadView,
    OrderListCreateView,
    AssignAgentView,
    UpdateOrderStatusView,
)

urlpatterns = [
    path('configurations/', ConfigurationListView.as_view(), name='configurations'),
    path('documents/upload/', DocumentUploadView.as_view(), name='document-upload'),
    path('', OrderListCreateView.as_view(), name='orders-list-create'),
    path('<int:order_id>/assign/', AssignAgentView.as_view(), name='assign-agent'),
    path('<int:order_id>/status/', UpdateOrderStatusView.as_view(), name='update-status'),
]