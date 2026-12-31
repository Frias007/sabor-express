"""Las direcciones del backend. Las de la API REST están en el «urls.py» de cada módulo."""

from django.urls import include, path

from config.vistas import salud

urlpatterns = [
    path("salud", salud),
    path("", include("usuarios.urls")),
    path("", include("restaurantes.urls")),
    path("", include("resenas.urls")),
    path("", include("recetas.urls")),
    path("administracion/", include("administracion.urls")),
]
