from django.urls import path

from . import vistas

urlpatterns = [
    path("regiones", vistas.regiones),
    path("saludo", vistas.saludo),
    path("cuentas", vistas.cuentas),
    path("sesion", vistas.Sesion.as_view()),
    path("favoritos", vistas.favoritos),
    path("favoritos/<int:id>", vistas.favorito),
]
