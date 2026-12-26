import django.contrib.gis.db.models.fields
import django.db.models.deletion
import django.utils.timezone
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        ("usuarios", "__first__"),
    ]

    operations = [
        migrations.CreateModel(
            name="Categoria",
            fields=[
                (
                    "id",
                    models.AutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("nombre", models.CharField(max_length=60)),
            ],
            options={
                "verbose_name": "categoría",
                "db_table": "categoria",
            },
        ),
        migrations.CreateModel(
            name="Restaurante",
            fields=[
                (
                    "id",
                    models.AutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("nombre", models.CharField(max_length=120)),
                ("descripcion", models.TextField(verbose_name="descripción")),
                ("direccion", models.CharField(max_length=200, verbose_name="dirección")),
                (
                    "ubicacion",
                    django.contrib.gis.db.models.fields.PointField(
                        geography=True, srid=4326, verbose_name="ubicación"
                    ),
                ),
                (
                    "telefono",
                    models.CharField(
                        help_text="Solo el número público del local.",
                        max_length=20,
                        verbose_name="teléfono",
                    ),
                ),
                ("ofrece_delivery", models.BooleanField(default=False)),
                (
                    "estado",
                    models.CharField(
                        choices=[
                            ("PENDIENTE", "Pendiente"),
                            ("ACTIVO", "Activo"),
                            ("RECHAZADO", "Rechazado"),
                            ("SUSPENDIDO", "Suspendido"),
                        ],
                        default="PENDIENTE",
                        max_length=20,
                    ),
                ),
                (
                    "dueno",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="restaurantes",
                        to=settings.AUTH_USER_MODEL,
                        verbose_name="dueño",
                    ),
                ),
            ],
            options={
                "db_table": "restaurante",
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(
                            ("estado__in", ["PENDIENTE", "ACTIVO", "RECHAZADO", "SUSPENDIDO"])
                        ),
                        name="restaurante_estado_valido",
                    )
                ],
            },
        ),
        migrations.CreateModel(
            name="RestauranteCategoria",
            fields=[
                (
                    "pk",
                    models.CompositePrimaryKey(
                        "restaurante_id",
                        "categoria_id",
                        blank=True,
                        editable=False,
                        primary_key=True,
                        serialize=False,
                    ),
                ),
                (
                    "restaurante",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE, to="restaurantes.restaurante"
                    ),
                ),
                (
                    "categoria",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT, to="restaurantes.categoria"
                    ),
                ),
            ],
            options={
                "db_table": "restaurante_categoria",
            },
        ),
        migrations.CreateModel(
            name="Producto",
            fields=[
                (
                    "id",
                    models.AutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                (
                    "restaurante",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="productos",
                        to="restaurantes.restaurante",
                    ),
                ),
                ("nombre", models.CharField(max_length=120)),
                (
                    "precio_usd",
                    models.DecimalField(
                        decimal_places=2, max_digits=10, verbose_name="precio en $"
                    ),
                ),
                ("disponible", models.BooleanField(default=True)),
            ],
            options={
                "db_table": "producto",
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(("precio_usd__gte", 0)),
                        name="producto_precio_no_negativo",
                        violation_error_message="El precio no puede ser negativo.",
                    )
                ],
            },
        ),
        migrations.CreateModel(
            name="FotoRestaurante",
            fields=[
                (
                    "id",
                    models.AutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                (
                    "restaurante",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="fotos",
                        to="restaurantes.restaurante",
                    ),
                ),
                ("url", models.URLField(max_length=255)),
                ("orden", models.PositiveSmallIntegerField(help_text="1 es la foto principal.")),
            ],
            options={
                "db_table": "foto_restaurante",
                "ordering": ["orden"],
                "constraints": [
                    models.UniqueConstraint(
                        fields=("restaurante", "orden"), name="foto_orden_unico"
                    )
                ],
            },
        ),
        migrations.CreateModel(
            name="HorarioRestaurante",
            fields=[
                (
                    "id",
                    models.AutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                (
                    "restaurante",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="horarios",
                        to="restaurantes.restaurante",
                    ),
                ),
                (
                    "dia",
                    models.PositiveSmallIntegerField(
                        choices=[
                            (0, "Lunes"),
                            (1, "Martes"),
                            (2, "Miércoles"),
                            (3, "Jueves"),
                            (4, "Viernes"),
                            (5, "Sábado"),
                            (6, "Domingo"),
                        ],
                        verbose_name="día",
                    ),
                ),
                ("abre", models.TimeField()),
                ("cierra", models.TimeField()),
            ],
            options={
                "db_table": "horario_restaurante",
                "ordering": ["dia", "abre"],
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(("dia__in", [0, 1, 2, 3, 4, 5, 6])),
                        name="horario_dia_valido",
                    ),
                    models.UniqueConstraint(
                        fields=("restaurante", "dia", "abre"), name="horario_turno_unico"
                    ),
                ],
            },
        ),
        migrations.CreateModel(
            name="ReclamoRestaurante",
            fields=[
                (
                    "id",
                    models.AutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                (
                    "restaurante",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="reclamos",
                        to="restaurantes.restaurante",
                    ),
                ),
                (
                    "usuario",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="reclamos",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                ("mensaje", models.TextField()),
                (
                    "estado",
                    models.CharField(
                        choices=[
                            ("PENDIENTE", "Pendiente"),
                            ("APROBADO", "Aprobado"),
                            ("RECHAZADO", "Rechazado"),
                        ],
                        default="PENDIENTE",
                        max_length=20,
                    ),
                ),
                ("fecha", models.DateTimeField(default=django.utils.timezone.now)),
                (
                    "revisado_por",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="reclamos_revisados",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "db_table": "reclamo_restaurante",
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(("estado__in", ["PENDIENTE", "APROBADO", "RECHAZADO"])),
                        name="reclamo_estado_valido",
                    ),
                    models.CheckConstraint(
                        condition=models.Q(
                            models.Q(("estado", "PENDIENTE"), ("revisado_por__isnull", True)),
                            models.Q(
                                models.Q(("estado", "PENDIENTE"), _negated=True),
                                ("revisado_por__isnull", False),
                            ),
                            _connector="OR",
                        ),
                        name="reclamo_decidido_por_alguien",
                        violation_error_message="Un reclamo decidido debe decir quién lo revisó.",
                    ),
                    models.UniqueConstraint(
                        condition=models.Q(("estado", "PENDIENTE")),
                        fields=("restaurante", "usuario"),
                        name="reclamo_pendiente_unico",
                        violation_error_message="Ya reclamaste este local. Lo estamos revisando.",
                    ),
                ],
            },
        ),
        migrations.CreateModel(
            name="TasaCambio",
            fields=[
                (
                    "id",
                    models.AutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("fecha", models.DateField(unique=True)),
                (
                    "valor_bs",
                    models.DecimalField(
                        decimal_places=2, max_digits=10, verbose_name="valor en Bs"
                    ),
                ),
                (
                    "registrada_por",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="tasas_registradas",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "verbose_name": "tasa de cambio",
                "db_table": "tasa_cambio",
                "get_latest_by": "fecha",
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(("valor_bs__gt", 0)),
                        name="tasa_valor_positivo",
                        violation_error_message="La tasa debe ser mayor que cero.",
                    )
                ],
            },
        ),
        migrations.AddField(
            model_name="restaurante",
            name="categorias",
            field=models.ManyToManyField(
                related_name="restaurantes",
                through="restaurantes.RestauranteCategoria",
                to="restaurantes.categoria",
            ),
        ),
    ]
