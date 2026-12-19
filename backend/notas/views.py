from rest_framework import viewsets
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from .models import Tema, Entrada
from .serializers import TemaSerializer, EntradaSerializer
from django.http import JsonResponse

class TemaViewSet(viewsets.ModelViewSet):
    queryset = Tema.objects.all().order_by('orden', 'id')
    serializer_class = TemaSerializer


class EntradaViewSet(viewsets.ModelViewSet):
    serializer_class = EntradaSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        qs = Entrada.objects.select_related('tema', 'padre').order_by('fecha_creacion', 'id')
        tema_id = self.request.query_params.get('tema')
        if tema_id:
            qs = qs.filter(tema_id=tema_id)
        return qs

def health_check(request):
    return JsonResponse({'status': 'ok'})