from django.urls import path

from . import vistas

urlpatterns = [
    path("restaurantes/<int:id>/resenas", vistas.resenas_del_restaurante),
    path("resenas/<int:id>/reportes", vistas.reportar),
    path("visitas", vistas.visitas),
]
