import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="Region",
            fields=[
                (
                    "id",
                    models.AutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("estado", models.CharField(max_length=50)),
                ("saludo", models.CharField(max_length=100)),
            ],
            options={
                "verbose_name": "región",
                "verbose_name_plural": "regiones",
                "db_table": "region",
            },
        ),
        migrations.CreateModel(
            name="Usuario",
            fields=[
                (
                    "id",
                    models.AutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                ("nombre", models.CharField(max_length=100)),
                (
                    "correo",
                    models.EmailField(
                        error_messages={"unique": "Ya hay una cuenta con ese correo."},
                        max_length=120,
                        unique=True,
                    ),
                ),
                (
                    "password",
                    models.CharField(db_column="clave", max_length=255, verbose_name="contraseña"),
                ),
                (
                    "rol",
                    models.CharField(
                        choices=[
                            ("USUARIO", "Usuario registrado"),
                            ("DUEÑO", "Dueño de restaurante"),
                            ("ADMINISTRADOR", "Administrador"),
                        ],
                        default="USUARIO",
                        max_length=20,
                    ),
                ),
                (
                    "region",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="usuarios",
                        to="usuarios.region",
                    ),
                ),
            ],
            options={
                "db_table": "usuario",
                "constraints": [
                    models.CheckConstraint(
                        condition=models.Q(("rol__in", ["USUARIO", "DUEÑO", "ADMINISTRADOR"])),
                        name="usuario_rol_valido",
                    )
                ],
            },
        ),
    ]
