"""Tablas region, usuario y favorito (Figuras 11 y 22)."""

from django.contrib.auth.base_user import AbstractBaseUser, BaseUserManager
from django.db import models
from django.db.models import Q


class Region(models.Model):
    """Un estado del país con su saludo, como «¡Épale, llanero!» en Barinas (RF-25)."""

    estado = models.CharField(max_length=50)
    saludo = models.CharField(max_length=100)

    class Meta:
        db_table = "region"
        verbose_name = "región"
        verbose_name_plural = "regiones"

    def __str__(self):
        return self.estado


class Rol(models.TextChoices):
    """Lo que puede hacer cada cuenta (Figura 11). El visitante no tiene cuenta."""

    USUARIO = "USUARIO", "Usuario registrado"
    DUENO = "DUEÑO", "Dueño de restaurante"
    ADMINISTRADOR = "ADMINISTRADOR", "Administrador"


class UsuarioManager(BaseUserManager):
    """Crea las cuentas con el correo en minúsculas y la clave convertida en hash."""

    def get_by_natural_key(self, correo):
        return self.get(correo=correo.strip().lower())

    def create_user(self, correo, password=None, **datos):
        usuario = self.model(correo=correo.strip().lower(), **datos)
        # Sin contraseña, Django guarda una marca con la que nadie puede entrar.
        usuario.set_password(password)
        usuario.save(using=self._db)
        return usuario

    def create_superuser(self, correo, password=None, **datos):
        # Lo llama «manage.py createsuperuser», que solo da el estado por su id.
        if not isinstance(region := datos.pop("region"), Region):
            region = Region.objects.get(pk=region)
        return self.create_user(
            correo, password, region=region, **{**datos, "rol": Rol.ADMINISTRADOR}
        )


class Usuario(AbstractBaseUser):
    """Una cuenta. Entra con su correo y su contraseña (RF-10)."""

    nombre = models.CharField(max_length=100)
    correo = models.EmailField(
        max_length=120, unique=True, error_messages={"unique": "Ya hay una cuenta con ese correo."}
    )
    # Django la llama «password»; en la tabla es «clave». Guarda el hash, nunca el texto (RNF-06).
    password = models.CharField("contraseña", max_length=255, db_column="clave")
    rol = models.CharField(max_length=20, choices=Rol, default=Rol.USUARIO)
    region = models.ForeignKey(Region, on_delete=models.PROTECT, related_name="usuarios")
    favoritos = models.ManyToManyField(
        "restaurantes.Restaurante", through="Favorito", related_name="favorito_de"
    )

    # Django trae este campo, pero no está en la Figura 22.
    last_login = None

    objects = UsuarioManager()

    USERNAME_FIELD = "correo"
    EMAIL_FIELD = "correo"
    REQUIRED_FIELDS = ["nombre", "region"]

    class Meta:
        db_table = "usuario"
        constraints = [
            models.CheckConstraint(condition=Q(rol__in=Rol.values), name="usuario_rol_valido"),
        ]

    def __str__(self):
        return self.nombre


class Favorito(models.Model):
    """Un restaurante que guardó una persona (RF-14). Las dos columnas juntas son la clave."""

    pk = models.CompositePrimaryKey("usuario_id", "restaurante_id")
    usuario = models.ForeignKey(Usuario, on_delete=models.CASCADE)
    restaurante = models.ForeignKey("restaurantes.Restaurante", on_delete=models.CASCADE)

    class Meta:
        db_table = "favorito"

    def __str__(self):
        return f"{self.usuario} guardó {self.restaurante}"
