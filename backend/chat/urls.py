from django.urls import path
from .views import ChannelListView, ChannelMessagesView, ToggleIssueResolvedView

urlpatterns = [
    path('channels/', ChannelListView.as_view(), name='chat-channels'),
    path('channels/<slug:slug>/messages/', ChannelMessagesView.as_view(), name='chat-messages'),
    path('messages/<int:pk>/resolve/', ToggleIssueResolvedView.as_view(), name='chat-toggle-resolve'),
]