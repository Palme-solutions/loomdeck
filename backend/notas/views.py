from django.http import JsonResponse
from rest_framework import viewsets, permissions
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import Tema, Entrada
from .serializers import TemaSerializer, EntradaSerializer


def health_check(request):
    return JsonResponse({'status': 'ok'})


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
        return Entrada.objects.filter(tema__usuario=self.request.user)

    def perform_create(self, serializer):
        tema = serializer.validated_data.get('tema')
        if tema.usuario != self.request.user:
            raise PermissionDenied('No tienes permiso para escribir en este tema.')
        serializer.save()