from decimal import Decimal

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        ("usuarios", "__first__"),
    ]

    operations = [
        migrations.CreateModel(
            name="CategoriaReceta",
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
                "verbose_name": "categoría de receta",
                "db_table": "categoria_receta",
            },
        ),
        migrations.CreateModel(
            name="Ingrediente",
            fields=[
                (
                    "id",
                    models.AutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("nombre", models.CharField(max_length=80, unique=True)),
                ("es_basico", models.BooleanField(default=False, verbose_name="es básico")),
            ],
            options={
                "db_table": "ingrediente",
            },
        ),
        migrations.CreateModel(
            name="Receta",
            fields=[
                (
                    "id",
                    models.AutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("nombre", models.CharField(max_length=150)),
                ("preparacion", models.TextField(verbose_name="preparación")),
                ("porciones", models.PositiveSmallIntegerField()),
                ("es_tipica", models.BooleanField(default=False, verbose_name="es típica")),
                (
                    "valoracion",
                    models.DecimalField(
                        decimal_places=2,
                        default=Decimal("4.00"),
                        max_digits=3,
                        verbose_name="valoración",
                    ),
                ),
                (
                    "autor",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="recetas",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                (
                    "receta_origen",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="versiones",
                        to="recetas.receta",
                    ),
                ),
            ],
            options={
                "db_table": "receta",
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(("porciones__gte", 1)), name="receta_porciones_minimo_1"
                    ),
                    models.CheckConstraint(
                        condition=models.Q(("valoracion__range", (1, 5))),
                        name="receta_valoracion_de_1_a_5",
                    ),
                ],
            },
        ),
        migrations.CreateModel(
            name="RecetaCategoria",
            fields=[
                (
                    "pk",
                    models.CompositePrimaryKey(
                        "receta_id",
                        "categoria_id",
                        blank=True,
                        editable=False,
                        primary_key=True,
                        serialize=False,
                    ),
                ),
                (
                    "receta",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE, to="recetas.receta"
                    ),
                ),
                (
                    "categoria",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT, to="recetas.categoriareceta"
                    ),
                ),
            ],
            options={
                "db_table": "receta_categoria",
            },
        ),
        migrations.CreateModel(
            name="RecetaIngrediente",
            fields=[
                (
                    "pk",
                    models.CompositePrimaryKey(
                        "receta_id",
                        "ingrediente_id",
                        blank=True,
                        editable=False,
                        primary_key=True,
                        serialize=False,
                    ),
                ),
                (
                    "receta",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="ingredientes",
                        to="recetas.receta",
                    ),
                ),
                (
                    "ingrediente",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT, to="recetas.ingrediente"
                    ),
                ),
                ("cantidad", models.DecimalField(decimal_places=2, max_digits=8)),
                (
                    "unidad",
                    models.CharField(
                        choices=[
                            ("unidades", "Unidades"),
                            ("g", "G"),
                            ("kg", "Kg"),
                            ("ml", "Ml"),
                            ("litros", "Litros"),
                            ("tazas", "Tazas"),
                            ("cucharadas", "Cucharadas"),
                            ("cucharaditas", "Cucharaditas"),
                            ("pizcas", "Pizcas"),
                            ("dientes", "Dientes"),
                            ("ramas", "Ramas"),
                        ],
                        max_length=20,
                    ),
                ),
            ],
            options={
                "db_table": "receta_ingrediente",
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(("cantidad__gt", 0)),
                        name="receta_ingrediente_cantidad_positiva",
                        violation_error_message="La cantidad debe ser mayor que cero.",
                    )
                ],
            },
        ),
        migrations.CreateModel(
            name="ValoracionReceta",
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
                        related_name="valoraciones_de_recetas",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
                (
                    "receta",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="valoraciones",
                        to="recetas.receta",
                    ),
                ),
                ("estrellas", models.PositiveSmallIntegerField()),
                ("comentario", models.TextField(blank=True)),
            ],
            options={
                "verbose_name": "valoración de receta",
                "db_table": "valoracion_receta",
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(("estrellas__range", (1, 5))),
                        name="valoracion_receta_de_1_a_5",
                        violation_error_message="Elige de 1 a 5 estrellas.",
                    ),
                    models.UniqueConstraint(
                        fields=("usuario", "receta"),
                        name="valoracion_una_por_persona_y_receta",
                        violation_error_message="Ya valoraste esta receta.",
                    ),
                ],
            },
        ),
        migrations.CreateModel(
            name="RecetaGuardada",
            fields=[
                (
                    "pk",
                    models.CompositePrimaryKey(
                        "usuario_id",
                        "receta_id",
                        blank=True,
                        editable=False,
                        primary_key=True,
                        serialize=False,
                    ),
                ),
                (
                    "usuario",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE, to=settings.AUTH_USER_MODEL
                    ),
                ),
                (
                    "receta",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE, to="recetas.receta"
                    ),
                ),
            ],
            options={
                "db_table": "receta_guardada",
            },
        ),
        migrations.AddField(
            model_name="receta",
            name="categorias",
            field=models.ManyToManyField(
                related_name="recetas",
                through="recetas.RecetaCategoria",
                to="recetas.categoriareceta",
            ),
        ),
        migrations.AddField(
            model_name="receta",
            name="guardada_por",
            field=models.ManyToManyField(
                related_name="recetas_guardadas",
                through="recetas.RecetaGuardada",
                to=settings.AUTH_USER_MODEL,
            ),
        ),
    ]
