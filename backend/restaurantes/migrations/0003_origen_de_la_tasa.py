"""La tasa dice de dónde salió, y puede no haberla registrado una persona (ficha 0014)."""

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ("restaurantes", "0002_categorias_como_en_recetas"),
    ]

    operations = [
        # Las que ya están guardadas las registró una persona: quedan como manuales.
        migrations.AddField(
            model_name="tasacambio",
            name="origen",
            field=models.CharField(
                choices=[("BCV", "BCV automática"), ("MANUAL", "Manual")],
                default="MANUAL",
                max_length=20,
            ),
            preserve_default=False,
        ),
        migrations.AlterField(
            model_name="tasacambio",
            name="registrada_por",
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.PROTECT,
                related_name="tasas_registradas",
                to=settings.AUTH_USER_MODEL,
            ),
        ),
        migrations.AddConstraint(
            model_name="tasacambio",
            constraint=models.CheckConstraint(
                condition=models.Q(("origen", "BCV"), ("registrada_por__isnull", True))
                | models.Q(("origen", "MANUAL"), ("registrada_por__isnull", False)),
                name="tasa_con_su_origen",
                violation_error_message="Una tasa manual debe decir quién la registró.",
            ),
        ),
    ]
