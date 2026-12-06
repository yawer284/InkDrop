from django.core.signing import Signer, BadSignature
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from .models import Users


class CustomTokenAuthentication(BaseAuthentication):
    def authenticate(self, request):
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Token '):
            return None

        token = auth_header.split(' ', 1)[1].strip()
        signer = Signer()
        try:
            user_id = signer.unsign(token)
            user = Users.objects.get(user_id=user_id)
        except (BadSignature, Users.DoesNotExist):
            raise AuthenticationFailed('Invalid or expired token.')

        return (user, token)
