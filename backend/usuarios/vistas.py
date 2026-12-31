"""La cuenta, la sesión y los favoritos (RF-10 y RF-14)."""

from django.contrib.auth import authenticate
from django.utils import timezone
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    permission_classes,
)
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from config.errores import Conflicto, Rechazado, una_sola_vez
from config.pedidos import leer
from restaurantes.busqueda import ordenar
from restaurantes.models import Restaurante
from restaurantes.serializadores import RestauranteResumido
from restaurantes.vistas import el_restaurante
from ubicacion.punto import PedidoConPunto

from .intentos import anotar_intento, olvidar_intentos
from .models import Favorito, Region, Usuario
from .serializadores import (
    PedidoDeCuenta,
    PedidoDeSesion,
    RegionSerializador,
    UsuarioSerializador,
)
from .sesion import abrir_sesion, cerrar_sesion


def con_token(usuario):
    """Lo que recibe la app al entrar: el token para guardar y quién es la persona."""
    return {"token": abrir_sesion(usuario), "usuario": UsuarioSerializador(usuario).data}


@api_view(["GET"])
def regiones(request):
    """GET /regiones: los estados que se pueden elegir al registrarse."""
    return Response(RegionSerializador(Region.objects.order_by("id"), many=True).data)


@api_view(["POST"])
@authentication_classes([])
@permission_classes([])
def cuentas(request):
    """POST /cuentas: se registra y queda con la sesión iniciada (RF-10)."""
    datos = leer(PedidoDeCuenta, request)
    try:
        with una_sola_vez("Ya hay una cuenta con ese correo. Inicia sesión."):
            usuario = Usuario.objects.create_user(datos.pop("correo"), datos.pop("clave"), **datos)
    except Conflicto as error:
        # Es el dato de un campo: va con su nombre, para que la pantalla lo marque.
        raise ValidationError({"correo": [error.detail]}) from None
    return Response(con_token(usuario), status=201)


class Sesion(APIView):
    """/sesion: entrar (POST), saber quién soy (GET) y salir (DELETE)."""

    permission_classes = [IsAuthenticated]

    # Para entrar no se mira el token: quien tiene uno viejo también debe poder hacerlo.
    def get_authenticators(self):
        return [] if self.request.method == "POST" else super().get_authenticators()

    def get_permissions(self):
        return [] if self.request.method == "POST" else super().get_permissions()

    def post(self, request):
        datos = leer(PedidoDeSesion, request)
        anotar_intento(request, datos["correo"])
        usuario = authenticate(username=datos["correo"], password=datos["clave"])
        if usuario is None:
            # No dice cuál de los dos falló: así nadie averigua qué correos tienen cuenta.
            raise Rechazado("El correo o la contraseña no coinciden.")
        olvidar_intentos(request, datos["correo"])
        return Response(con_token(usuario))

    def get(self, request):
        return Response(UsuarioSerializador(request.user).data)

    def delete(self, request):
        cerrar_sesion(request.user)
        return Response(status=204)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def favoritos(request):
    """GET /favoritos: los locales que guardó la persona (RF-14)."""
    punto = leer(PedidoConPunto, request)["punto"]
    guardados = Restaurante.objects.visibles().con_resumen(punto).filter(favorito_de=request.user)
    contexto = {"ahora": timezone.now()}
    return Response(RestauranteResumido(ordenar(guardados), many=True, context=contexto).data)


@api_view(["PUT", "DELETE"])
def favorito(request, id):
    """PUT /favoritos/15 lo guarda y DELETE lo quita. Repetirlo no cambia nada (RF-14)."""
    if request.method == "PUT":
        Favorito.objects.get_or_create(
            usuario=request.user, restaurante=el_restaurante(Restaurante.objects, id)
        )
    else:
        Favorito.objects.filter(usuario=request.user, restaurante=id).delete()
    return Response(status=204)
