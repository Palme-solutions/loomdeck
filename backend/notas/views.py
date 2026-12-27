import os
from django.contrib.auth import get_user_model
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Entrada, Tema
from .serializers import EntradaSerializer, TemaSerializer

User = get_user_model()


def health_check(request):
    return JsonResponse({'status': 'ok'})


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


class TemaViewSet(viewsets.ModelViewSet):
    serializer_class = TemaSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Tema.objects.filter(usuario=self.request.user)

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)


class EntradaViewSet(viewsets.ModelViewSet):
    serializer_class = EntradaSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser, JSONParser)

    def get_queryset(self):
        qs = Entrada.objects.filter(tema__usuario=self.request.user)
        tema_id = self.request.query_params.get('tema')
        if tema_id:
            qs = qs.filter(tema_id=tema_id)
        return qs.order_by('-fecha_creacion')

    def perform_create(self, serializer):
        tema = serializer.validated_data.get('tema')
        if tema.usuario != self.request.user:
            raise PermissionDenied('No tienes permiso para escribir en este tema.')
        serializer.save()


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def tema_publico_detalle(request, slug):
    """Devuelve un tema y sus entradas únicamente si es_publico=True."""
    tema = get_object_or_404(Tema, slug=slug, es_publico=True)
    entradas = Entrada.objects.filter(tema=tema).order_by('-fecha_creacion')
    return Response({
        'tema': TemaSerializer(tema).data,
        'entradas': EntradaSerializer(entradas, many=True).data,
    }, status=status.HTTP_200_OK)