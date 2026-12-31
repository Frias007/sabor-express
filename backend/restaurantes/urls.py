from django.urls import path

from . import duenos, vistas

urlpatterns = [
    path("restaurantes", vistas.restaurantes),
    path("restaurantes/top", vistas.top),
    path("restaurantes/mios", duenos.mios),
    path("restaurantes/sin-dueno", duenos.sin_dueno),
    path("restaurantes/<int:id>", vistas.restaurante),
    path("restaurantes/<int:id>/reclamos", duenos.reclamar),
    path("restaurantes/<int:id>/horario", duenos.horario),
    path("restaurantes/<int:id>/productos", duenos.platos),
    path("restaurantes/<int:id>/productos/<int:plato_id>", duenos.plato),
    path("restaurantes/<int:id>/fotos", duenos.fotos),
    path("restaurantes/<int:id>/fotos/<int:foto_id>", duenos.foto),
    path("categorias", vistas.categorias),
    path("tasa", vistas.tasa),
]
