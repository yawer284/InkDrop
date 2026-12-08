from rest_framework import serializers
from .models import ChatChannel, ChatMessage


class ChatMessageSerializer(serializers.ModelSerializer):
    sender_id = serializers.IntegerField(source='sender.user_id', read_only=True)
    sender_name = serializers.CharField(source='sender.full_name', read_only=True)
    sender_role = serializers.CharField(source='sender.role', read_only=True)

    class Meta:
        model = ChatMessage
        fields = [
            'id',
            'channel',
            'sender_id',
            'sender_name',
            'sender_role',
            'content',
            'message_type',
            'is_resolved',
            'created_at',
        ]
        read_only_fields = ['id', 'channel', 'created_at']


class ChatChannelSerializer(serializers.ModelSerializer):
    message_count = serializers.IntegerField(source='messages.count', read_only=True)
    last_message = serializers.SerializerMethodField()

    class Meta:
        model = ChatChannel
        fields = [
            'id',
            'slug',
            'name',
            'description',
            'accent_color',
            'message_count',
            'last_message',
        ]

    def get_last_message(self, obj):
        last = obj.messages.select_related('sender').last()
        if not last:
            return None
        return {
            'sender_name': last.sender.full_name,
            'content': last.content,
            'created_at': last.created_at,
        }