from django.urls import path
from .views import (
    ChannelListView,
    ChannelMessagesView,
    ToggleIssueResolvedView,
    OrderCustomerChatView,
    staff_roster,
)

urlpatterns = [
    path('channels/', ChannelListView.as_view(), name='chat-channels'),
    path('channels/<slug:slug>/messages/', ChannelMessagesView.as_view(), name='chat-messages'),
    path('messages/<int:pk>/resolve/', ToggleIssueResolvedView.as_view(), name='chat-resolve'),
    path('order-chat/', OrderCustomerChatView.as_view(), name='order-customer-chat'),
    path('staff/', staff_roster, name='staff-roster'),
]