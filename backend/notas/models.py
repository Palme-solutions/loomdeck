import os
import uuid
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models
from django.utils.text import slugify


def ruta_imagen_entrada(instance, filename):
    ext = os.path.splitext(filename)[1].lower() or '.jpg'
    return f"entradas/{uuid.uuid4().hex}{ext}"


class Tema(models.Model):
    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='temas',
    )
    titulo = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140, blank=True)
    descripcion = models.TextField(blank=True, default='')
    color_acento = models.CharField(max_length=20, default='#7c3aed')
    icono = models.CharField(max_length=40, default='BookOpen')
    orden = models.PositiveIntegerField(default=0)
    es_publico = models.BooleanField(default=False)
    fecha_creacion = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['orden', 'id']
        constraints = [
            models.UniqueConstraint(
                fields=['usuario', 'slug'],
                name='unique_slug_por_usuario',
            )
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.titulo) or 'tema'
            slug = base
            contador = 1
            while (
                Tema.objects.filter(usuario=self.usuario, slug=slug)
                .exclude(pk=self.pk)
                .exists()
            ):
                slug = f"{base}-{contador}"
                contador += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.titulo} ({self.usuario})"


class Entrada(models.Model):
    ESTILO_CHOICES = [
        ('normal', 'Normal'),
        ('cita', 'Cita'),
        ('codigo', 'Código'),
    ]
    ALINEACION_CHOICES = [
        ('left', 'Izquierda'),
        ('center', 'Centro'),
        ('right', 'Derecha'),
    ]
    AJUSTE_CHOICES = [
        ('cover', 'Llenar'),
        ('contain', 'Ajustar'),
    ]

    tema = models.ForeignKey(
        Tema,
        on_delete=models.CASCADE,
        related_name='entradas',
    )
    padre = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='respuestas',
    )
    contenido = models.TextField(blank=True, default='')
    contenido_json = models.JSONField(null=True, blank=True)
    estilo_tarjeta = models.CharField(
        max_length=20,
        choices=ESTILO_CHOICES,
        default='normal',
    )
    es_comentario = models.BooleanField(default=False)
    autor_nombre = models.CharField(max_length=80, blank=True, default='')

    # Imagen y configuración visual
    imagen = models.ImageField(
        upload_to=ruta_imagen_entrada,
        null=True,
        blank=True,
    )
    imagen_ancho = models.PositiveSmallIntegerField(
        default=100,
        validators=[MinValueValidator(30), MaxValueValidator(100)],
    )
    imagen_alineacion = models.CharField(
        max_length=10,
        choices=ALINEACION_CHOICES,
        default='center',
    )
    imagen_ajuste = models.CharField(
        max_length=10,
        choices=AJUSTE_CHOICES,
        default='cover',
    )
    imagen_extra = models.JSONField(default=dict, blank=True)

    fecha_creacion = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['fecha_creacion', 'id']

    def __str__(self):
        return f"Entrada #{self.id} ({self.tema.titulo})"