"""Los tipos de comida de Recetas, también para los restaurantes.

Cambia filas, no tablas. Va como migración porque cargar_demo solo llena una base vacía y
Render no trae consola: así la base publicada se pone al día sola, sin borrar nada.
"""

from django.db import migrations

# Tipo de comida → en qué locales, y el plato de su menú que lo respalda.
NUEVAS = {
    "Desayunos": {
        "El Budare": "Desayuno criollo",
        "La Cachamita Dorada": "Desayuno criollo",
    },
    "Platos fuertes": {
        "El Budare": "Combo Pack",
        "La Cachamita Dorada": "Cachama frita",
        "La Cascada": "Pabellón criollo",
        "Ahumados Restaurant": "Lomito de res",
        "El Pollo Dorado": "Pabellón criollo",
        "El Fogón de la Abuela": "Pabellón criollo",
    },
    "Sopas": {
        "La Cachamita Dorada": "Sopa de pescado",
        "Ahumados Restaurant": "Picadillo llanero",
        "El Fogón de la Abuela": "Sopa de picadillo",
    },
    "Para picar": {
        "Ahumados Restaurant": "Ración de tequeños",
        "Pizzería La Llanera": "Tequeños",
    },
    "Dulces": {
        "El Fogón de la Abuela": "Quesillo",
    },
}


def agregar(apps, schema_editor):
    Categoria = apps.get_model("restaurantes", "Categoria")
    Restaurante = apps.get_model("restaurantes", "Restaurante")
    RestauranteCategoria = apps.get_model("restaurantes", "RestauranteCategoria")
    # Una base vacía la llena cargar_demo, que ya trae estas categorías.
    if not Categoria.objects.exists():
        return
    # Ningún local tenía postres: Jhonny aprobó este para un local de ejemplo.
    fogon = Restaurante.objects.filter(nombre="El Fogón de la Abuela").first()
    if fogon and not fogon.productos.filter(nombre="Quesillo").exists():
        fogon.productos.create(nombre="Quesillo", precio_usd=2)
    for nombre, locales in NUEVAS.items():
        # Si el administrador ya la agregó en su panel, se usa esa.
        categoria = Categoria.objects.filter(nombre__iexact=nombre).first()
        categoria = categoria or Categoria.objects.create(nombre=nombre)
        for local, plato in locales.items():
            # Solo si el local sigue teniendo ese plato en su menú.
            for restaurante in Restaurante.objects.filter(
                nombre=local, productos__nombre__startswith=plato
            ).distinct():
                RestauranteCategoria.objects.get_or_create(
                    restaurante=restaurante, categoria=categoria
                )


class Migration(migrations.Migration):
    dependencies = [("restaurantes", "0001_initial")]

    operations = [migrations.RunPython(agregar, migrations.RunPython.noop)]
