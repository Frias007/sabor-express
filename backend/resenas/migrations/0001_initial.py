import django.db.models.deletion
import django.utils.timezone
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        ("restaurantes", "0001_initial"),
        ("usuarios", "__first__"),
    ]

    operations = [
        migrations.CreateModel(
            name="Visita",
            fields=[
                (
                    "id",
                    models.AutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                (
                    "usuario",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="visitas",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                (
                    "restaurante",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="visitas",
                        to="restaurantes.restaurante",
                    ),
                ),
                ("fecha", models.DateTimeField(default=django.utils.timezone.now)),
                ("confirmada", models.BooleanField(default=False)),
            ],
            options={
                "db_table": "visita",
            },
        ),
        migrations.CreateModel(
            name="Resena",
            fields=[
                (
                    "id",
                    models.AutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                (
                    "usuario",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="resenas",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                (
                    "restaurante",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="resenas",
                        to="restaurantes.restaurante",
                    ),
                ),
                ("estrellas", models.PositiveSmallIntegerField()),
                ("comentario", models.TextField()),
                ("fecha", models.DateTimeField(default=django.utils.timezone.now)),
                ("visita_verificada", models.BooleanField(default=False)),
                (
                    "estado",
                    models.CharField(
                        choices=[
                            ("PUBLICADA", "Publicada"),
                            ("REPORTADA", "Reportada"),
                            ("EN_REVISION", "En revisión"),
                            ("OCULTA", "Oculta"),
                        ],
                        default="PUBLICADA",
                        max_length=20,
                    ),
                ),
            ],
            options={
                "verbose_name": "reseña",
                "db_table": "resena",
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(("estrellas__range", (1, 5))),
                        name="resena_estrellas_de_1_a_5",
                        violation_error_message="Elige de 1 a 5 estrellas.",
                    ),
                    models.CheckConstraint(
                        condition=models.Q(
                            ("estado__in", ["PUBLICADA", "REPORTADA", "EN_REVISION", "OCULTA"])
                        ),
                        name="resena_estado_valido",
                    ),
                    models.UniqueConstraint(
                        fields=("usuario", "restaurante"),
                        name="resena_una_por_persona_y_local",
                        violation_error_message="Ya dejaste tu reseña de este local.",
                    ),
                ],
            },
        ),
        migrations.CreateModel(
            name="Respuesta",
            fields=[
                (
                    "id",
                    models.AutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                (
                    "resena",
                    models.OneToOneField(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="respuesta",
                        to="resenas.resena",
                    ),
                ),
                ("texto", models.TextField()),
                ("fecha", models.DateTimeField(default=django.utils.timezone.now)),
            ],
            options={
                "db_table": "respuesta",
            },
        ),
        migrations.CreateModel(
            name="Reporte",
            fields=[
                (
                    "id",
                    models.AutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                (
                    "resena",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="reportes",
                        to="resenas.resena",
                    ),
                ),
                (
                    "usuario",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="reportes",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                ("motivo", models.CharField(max_length=200)),
                ("fecha", models.DateTimeField(default=django.utils.timezone.now)),
                ("atendido", models.BooleanField(default=False)),
            ],
            options={
                "db_table": "reporte",
                "constraints": [
                    models.UniqueConstraint(
                        condition=models.Q(("atendido", False)),
                        fields=("resena", "usuario"),
                        name="reporte_sin_atender_unico",
                        violation_error_message="Ya reportaste esta reseña. La estamos revisando.",
                    )
                ],
            },
        ),
    ]
