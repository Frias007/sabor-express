"""Todas comienzan por «administracion/» y piden el rol ADMINISTRADOR."""

from django.urls import path

from . import contenido, vistas

urlpatterns = [
    path("restaurantes", vistas.restaurantes),
    path("restaurantes/<int:id>/estado", vistas.estado_del_restaurante),
    path("reclamos/<int:id>/estado", vistas.estado_del_reclamo),
    path("resenas", vistas.resenas),
    path("resenas/<int:id>/estado", vistas.estado_de_la_resena),
    path("tasas", contenido.tasas),
    path("categorias", contenido.categorias),
    path("categorias/<str:lista>", contenido.nueva_categoria),
    path("categorias/<str:lista>/<int:id>", contenido.categoria),
    path("recetas", contenido.recetas),
    path("recetas/<int:id>", contenido.receta),
    path("regiones", contenido.nueva_region),
    path("regiones/<int:id>", contenido.region),
]
