from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TemaViewSet, EntradaViewSet
from notas.views import health_check
from .views import health_check, google_login

router = DefaultRouter()
router.register(r'temas', TemaViewSet, basename='tema')
router.register(r'entradas', EntradaViewSet, basename='entrada')
urlpatterns = [
    path('', include(router.urls)),
    path('api/health/', health_check),
    path('health/', health_check),
    path('auth/google/', google_login),
    path('public/temas/<slug:slug>/', tema_publico_detalle, name='tema-publico-detalle'),
]