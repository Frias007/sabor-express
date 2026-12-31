from django.urls import path

from . import vistas

urlpatterns = [
    path("recetas", vistas.recetas),
    path("recetas/por-ingredientes", vistas.por_ingredientes),
    path("recetas/categorias", vistas.categorias),
    path("recetas/mias", vistas.mias),
    path("recetas/guardadas", vistas.guardadas),
    path("recetas/guardadas/<int:id>", vistas.guardada),
    path("recetas/<int:id>", vistas.detalle),
    path("recetas/<int:id>/valoraciones", vistas.valoraciones),
    path("ingredientes", vistas.ingredientes),
]
