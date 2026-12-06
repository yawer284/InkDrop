from django.urls import path
from .views import RegisterView, LoginView, DeliveryAgentListView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('delivery-agents/', DeliveryAgentListView.as_view(), name='delivery-agents'),
]