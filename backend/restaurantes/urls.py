from django.urls import path

from . import vistas

urlpatterns = [
    path("restaurantes", vistas.buscar),
    path("restaurantes/top", vistas.top),
    path("restaurantes/<int:id>", vistas.perfil),
    path("categorias", vistas.categorias),
    path("tasa", vistas.tasa),
]
