import os
from django.contrib.auth import get_user_model
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests
from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def google_login(request):
    token = request.data.get('credential')
    if not token:
        return Response(
            {'detail': 'Falta el token de Google.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        info = id_token.verify_oauth2_token(
            token,
            google_requests.Request(),
            os.getenv('GOOGLE_CLIENT_ID'),
        )
    except ValueError:
        return Response(
            {'detail': 'Token de Google inválido o expirado.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    email = info.get('email')
    if not email or not info.get('email_verified'):
        return Response(
            {'detail': 'La cuenta de Google no tiene un correo verificado.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    username_base = email.split('@')[0]
    user, created = User.objects.get_or_create(
        email=email,
        defaults={
            'username': username_base,
            'first_name': info.get('given_name', ''),
            'last_name': info.get('family_name', ''),
        },
    )
    if created:
        # No usa contraseña local
        user.set_unusable_password()
        user.save()

    refresh = RefreshToken.for_user(user)
    return Response({
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'nombre': user.first_name or user.username,
        },
    })