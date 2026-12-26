"""Las direcciones del backend. Las de la API REST se agregan en la Fase 3."""

from django.urls import path

from config.vistas import salud

urlpatterns = [
    path("salud", salud),
]
