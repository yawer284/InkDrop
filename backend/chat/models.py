from django.db import models
from accounts.models import Users


class ChatChannel(models.Model):
    slug = models.SlugField(max_length=50, unique=True)
    name = models.CharField(max_length=100)
    description = models.CharField(max_length=255, blank=True)
    accent_color = models.CharField(max_length=20, default='#2D68FE')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"#{self.slug} - {self.name}"


class ChatMessage(models.Model):
    MESSAGE_TYPES = [
        ('text', 'Text Message'),
        ('attendance_in', 'Shift Check-In'),
        ('attendance_out', 'Shift Check-Out'),
        ('issue', 'Issue Report'),
    ]

    channel = models.ForeignKey(
        ChatChannel,
        on_delete=models.CASCADE,
        related_name='messages',
    )
    sender = models.ForeignKey(
        Users,
        on_delete=models.CASCADE,
        related_name='chat_messages',
    )
    content = models.TextField()
    message_type = models.CharField(
        max_length=20,
        choices=MESSAGE_TYPES,
        default='text',
    )
    is_resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at', 'id']

    def __str__(self):
        return f"[{self.channel.slug}] {self.sender.full_name}: {self.content[:30]}"