"""Las consultas públicas de restaurantes (RF-01 a RF-06, RF-08 y RF-09).

Cada función recibe el pedido, lo revisa, llama a la lógica y responde en JSON. Ninguna
pide cuenta: son las del Visitante (Figura 2).
"""

from django.utils import timezone
from rest_framework.decorators import api_view
from rest_framework.exceptions import NotFound
from rest_framework.response import Response

from ubicacion.punto import PedidoConPunto

from .busqueda import buscar_restaurantes, top_de_lugares
from .models import Categoria, Restaurante, TasaCambio
from .serializadores import (
    CategoriaSerializador,
    PedidoDeBusqueda,
    PedidoDelTop,
    RestauranteCompleto,
    RestauranteEncontrado,
    RestauranteResumido,
    TasaSerializador,
)


def leer(Pedido, request):
    """Revisa los datos de la dirección. Si algo no vale, responde 400 y dice qué (RNF-08)."""
    pedido = Pedido(data=request.query_params)
    pedido.is_valid(raise_exception=True)
    return pedido.validated_data


def el_restaurante(consulta, id):
    """Lo busca entre los que se ven. Uno Pendiente no aparece ni con el enlace (RN-06)."""
    restaurante = consulta.visibles().filter(pk=id).first()
    if restaurante is None:
        raise NotFound("No conseguimos este local.")
    return restaurante


@api_view(["GET"])
def buscar(request):
    """GET /restaurantes: buscar, filtrar y ordenar (RF-01 a RF-03)."""
    ahora = timezone.now()
    encontrados = buscar_restaurantes(ahora=ahora, **leer(PedidoDeBusqueda, request))
    return Response(RestauranteEncontrado(encontrados, many=True, context={"ahora": ahora}).data)


@api_view(["GET"])
def top(request):
    """GET /restaurantes/top: los mejor valorados (RF-04)."""
    mejores = top_de_lugares(**leer(PedidoDelTop, request))
    contexto = {"ahora": timezone.now()}
    return Response(RestauranteResumido(mejores, many=True, context=contexto).data)


@api_view(["GET"])
def perfil(request, id):
    """GET /restaurantes/15: perfil, menú y distancia (RF-05, RF-06 y RF-08, Figura 18)."""
    punto = leer(PedidoConPunto, request)["punto"]
    restaurante = el_restaurante(Restaurante.objects.con_resumen(punto), id)
    contexto = {"ahora": timezone.now(), "tasa": TasaCambio.objects.vigente()}
    return Response(RestauranteCompleto(restaurante, context=contexto).data)


@api_view(["GET"])
def categorias(request):
    """GET /categorias: los tipos de comida, para el filtro (RF-02)."""
    return Response(CategoriaSerializador(Categoria.objects.order_by("id"), many=True).data)


@api_view(["GET"])
def tasa(request):
    """GET /tasa: cuántos bolívares vale hoy un dólar (RF-06)."""
    vigente = TasaCambio.objects.vigente()
    if vigente is None:
        raise NotFound("Todavía no hay una tasa registrada.")
    return Response(TasaSerializador(vigente).data)
