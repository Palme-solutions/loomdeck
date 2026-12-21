import json
from PIL import Image, UnidentifiedImageError
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import Tema, Entrada

User = get_user_model()

POSICIONES_VALIDAS = {
    'arriba', 'abajo', 'izquierda', 'derecha',
    'columna-izq', 'columna-der', 'dentro', 'fondo',
}
FORMAS_VALIDAS = {
    'redondeada', 'cuadrada', 'circulo', 'arco',
    'blob', 'hexagono', 'corazon', 'estrella',
}
MARCOS_VALIDOS = {
    'simple', 'ninguno', 'polaroid', 'pastel', 'cinta', 'sticker',
}
FILTROS_VALIDOS = {
    'ninguno', 'suave', 'calido', 'atardecer', 'byn', 'sepia', 'vivo',
}
MAX_IMAGEN_BYTES = 10 * 1024 * 1024  # 10 MB
MAX_JSON_BYTES = 8 * 1024  # 8 KB


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password],
    )
    password2 = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'password2')
        extra_kwargs = {
            'email': {'required': False},
        }

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password': 'Las contraseñas no coinciden.'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2', None)
        return User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
        )


class TemaSerializer(serializers.ModelSerializer):
    total_entradas = serializers.SerializerMethodField()

    class Meta:
        model = Tema
        fields = [
            'id',
            'titulo',
            'slug',
            'descripcion',
            'color_acento',
            'icono',
            'orden',
            'es_publico',
            'total_entradas',
            'fecha_creacion',
        ]
        read_only_fields = ['id', 'slug', 'fecha_creacion']

    def get_total_entradas(self, obj):
        return obj.entradas.filter(es_comentario=False).count()


class EntradaSerializer(serializers.ModelSerializer):
    imagen = serializers.ImageField(required=False, allow_null=True)
    imagen_extra = serializers.JSONField(required=False)

    class Meta:
        model = Entrada
        fields = [
            'id',
            'tema',
            'padre',
            'contenido',
            'contenido_json',
            'estilo_tarjeta',
            'es_comentario',
            'autor_nombre',
            'imagen',
            'imagen_ancho',
            'imagen_alineacion',
            'imagen_ajuste',
            'imagen_extra',
            'fecha_creacion',
        ]
        read_only_fields = ['id', 'fecha_creacion']

    def to_internal_value(self, data):
        # Convertir QueryDict a dict normal de Python para evitar listas/strings crudos
        if hasattr(data, 'dict'):
            data = data.dict()
        else:
            data = dict(data)

        # Permitir borrar la imagen enviando imagen='' en FormData o JSON
        if 'imagen' in data and data['imagen'] in ('', 'null', 'None', 'undefined'):
            data['imagen'] = None

        # Parsear strings JSON provenientes de FormData multipart
        for campo_json in ('contenido_json', 'imagen_extra'):
            val = data.get(campo_json)
            if isinstance(val, str):
                val_strip = val.strip()
                if not val_strip or val_strip in ('null', 'None', 'undefined'):
                    data[campo_json] = {} if campo_json == 'imagen_extra' else None
                else:
                    try:
                        data[campo_json] = json.loads(val_strip)
                    except json.JSONDecodeError:
                        raise serializers.ValidationError({
                            campo_json: 'Formato JSON inválido.'
                        })

        return super().to_internal_value(data)

    def validate_imagen(self, value):
        if value is None:
            return None

        if value.size > MAX_IMAGEN_BYTES:
            raise serializers.ValidationError(
                'La imagen no puede superar los 10 MB.'
            )

        try:
            pos = value.tell()
            img = Image.open(value)
            img.verify()
            value.seek(pos)
        except (UnidentifiedImageError, OSError, Exception):
            raise serializers.ValidationError(
                'El archivo no es una imagen válida.'
            )

        return value

    def validate_imagen_ancho(self, value):
        if not (30 <= value <= 100):
            raise serializers.ValidationError(
                'imagen_ancho debe estar entre 30 y 100.'
            )
        return value

    def validate_imagen_extra(self, value):
        if value is None:
            return {}
        if not isinstance(value, dict):
            raise serializers.ValidationError(
                'imagen_extra debe ser un objeto JSON.'
            )

        if len(json.dumps(value, ensure_ascii=False).encode('utf-8')) > MAX_JSON_BYTES:
            raise serializers.ValidationError(
                'imagen_extra excede el tamaño máximo permitido (8 KB).'
            )

        reglas_enum = {
            'posicion': POSICIONES_VALIDAS,
            'forma': FORMAS_VALIDAS,
            'marco': MARCOS_VALIDOS,
            'filtro': FILTROS_VALIDOS,
        }
        for key, permitidos in reglas_enum.items():
            if key in value and value[key] not in permitidos:
                raise serializers.ValidationError(
                    f"Valor inválido para '{key}'. Permitidos: {sorted(permitidos)}."
                )

        if 'giro' in value:
            giro = value['giro']
            if isinstance(giro, bool) or not isinstance(giro, int) or not (-6 <= giro <= 6):
                raise serializers.ValidationError(
                    "'giro' debe ser un entero entre -6 y 6."
                )

        if 'parrafo' in value:
            p = value['parrafo']
            if isinstance(p, bool) or not isinstance(p, int) or not (1 <= p <= 99):
                raise serializers.ValidationError(
                    "'parrafo' debe ser un entero entre 1 y 99."
                )

        if 'pie' in value:
            if not isinstance(value['pie'], str) or len(value['pie']) > 140:
                raise serializers.ValidationError(
                    "'pie' debe ser texto de máximo 140 caracteres."
                )

        if 'alt' in value:
            if not isinstance(value['alt'], str) or len(value['alt']) > 160:
                raise serializers.ValidationError(
                    "'alt' debe ser texto de máximo 160 caracteres."
                )

        if 'pines' in value:
            pines = value['pines']
            if not isinstance(pines, list) or len(pines) > 8:
                raise serializers.ValidationError(
                    "'pines' debe ser una lista de máximo 8 elementos."
                )
            for i, pin in enumerate(pines):
                if not isinstance(pin, dict):
                    raise serializers.ValidationError(
                        f"El pin #{i + 1} debe ser un objeto."
                    )
                for coord in ('x', 'y'):
                    c = pin.get(coord)
                    if isinstance(c, bool) or not isinstance(c, (int, float)) or not (0 <= c <= 100):
                        raise serializers.ValidationError(
                            f"'{coord}' en pin #{i + 1} debe estar entre 0 y 100."
                        )
                t = pin.get('t', '')
                if not isinstance(t, str) or len(t) > 120:
                    raise serializers.ValidationError(
                        f"'t' en pin #{i + 1} debe ser texto de máximo 120 caracteres."
                    )

        return value