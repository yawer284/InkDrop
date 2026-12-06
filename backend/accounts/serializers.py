from django.contrib.auth.hashers import make_password
from rest_framework import serializers
from .models import Users


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = Users
        fields = ['user_id', 'email', 'full_name', 'phone_number', 'role', 'created_at']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=4)

    class Meta:
        model = Users
        fields = ['email', 'full_name', 'password', 'phone_number', 'role']

    def validate_role(self, value):
        allowed_roles = ['Customer', 'Operator', 'Delivery_Agent']
        if value not in allowed_roles:
            raise serializers.ValidationError(f"Role must be one of: {', '.join(allowed_roles)}")
        return value

    def create(self, validated_data):
        raw_password = validated_data.pop('password')
        validated_data['password_hash'] = make_password(raw_password)
        return Users.objects.create(**validated_data)