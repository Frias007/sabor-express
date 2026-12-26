import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("restaurantes", "0001_initial"),
        ("usuarios", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="Favorito",
            fields=[
                (
                    "pk",
                    models.CompositePrimaryKey(
                        "usuario_id",
                        "restaurante_id",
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
                    "restaurante",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE, to="restaurantes.restaurante"
                    ),
                ),
            ],
            options={
                "db_table": "favorito",
            },
        ),
        migrations.AddField(
            model_name="usuario",
            name="favoritos",
            field=models.ManyToManyField(
                related_name="favorito_de",
                through="usuarios.Favorito",
                to="restaurantes.restaurante",
            ),
        ),
    ]
