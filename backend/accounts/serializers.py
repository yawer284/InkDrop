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
        fields = ['email', 'full_name', 'password', 'phone_number']

    def create(self, validated_data):
        raw_password = validated_data.pop('password')
        validated_data['password_hash'] = make_password(raw_password)
        validated_data['role'] = 'Customer'
        return Users.objects.create(**validated_data)