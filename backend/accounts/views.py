from django.contrib.auth.hashers import check_password
from django.core.signing import Signer
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Users
from .serializers import RegisterSerializer, UserSerializer


class RegisterView(APIView):
    def post(self, request):
        data = request.data.copy()
        if 'role' not in data or not data['role']:
            data['role'] = 'Customer'

        serializer = RegisterSerializer(data=data)
        if serializer.is_valid():
            user = serializer.save()
            token = Signer().sign(str(user.user_id))
            return Response({
                'token': token,
                'user': UserSerializer(user).data
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    def post(self, request):
        email = request.data.get('email', '').strip()
        password = request.data.get('password', '')

        user = Users.objects.filter(email=email).first()
        if not user:
            return Response({'error': 'Invalid email or password'}, status=status.HTTP_401_UNAUTHORIZED)

        is_valid = check_password(password, user.password_hash) or (
            user.password_hash == password)
        if not is_valid:
            return Response({'error': 'Invalid email or password'}, status=status.HTTP_401_UNAUTHORIZED)

        token = Signer().sign(str(user.user_id))
        return Response({
            'token': token,
            'user': UserSerializer(user).data
        }, status=status.HTTP_200_OK)


class DeliveryAgentListView(APIView):
    def get(self, request):
        agents = Users.objects.filter(role='Delivery_Agent')
        return Response(UserSerializer(agents, many=True).data)
