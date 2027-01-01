"""Las consultas públicas de restaurantes (RF-01 a RF-06, RF-08 y RF-09).

Cada función recibe el pedido, lo revisa, llama a la lógica y responde en JSON. Ninguna
consulta pide cuenta: son las del Visitante (Figura 2). Lo que cambia el dueño está en
«duenos.py».
"""

from django.db.models import Count, Q
from django.utils import timezone
from rest_framework.decorators import api_view
from rest_framework.exceptions import NotFound
from rest_framework.response import Response

from config.pedidos import leer
from ubicacion.punto import PedidoConPunto

from .busqueda import buscar_restaurantes, top_de_lugares
from .duenos import actualizar, registrar
from .models import Categoria, EstadoRestaurante, Restaurante
from .serializadores import (
    CategoriaConLocales,
    PedidoDeBusqueda,
    PedidoDelTop,
    RestauranteCompleto,
    RestauranteEncontrado,
    RestauranteResumido,
    TasaSerializador,
)
from .tasa import tasa_vigente


def el_restaurante(consulta, id, dueno=None):
    """Lo busca entre los que se ven. Uno Pendiente no aparece ni con el enlace (RN-06).

    Con «dueno», esa persona también consigue los suyos, estén como estén.
    """
    se_ve = Q(estado=EstadoRestaurante.ACTIVO)
    if dueno and dueno.is_authenticated:
        se_ve |= Q(dueno=dueno)
    restaurante = consulta.filter(se_ve, pk=id).first()
    if restaurante is None:
        raise NotFound("No conseguimos este local.")
    return restaurante


@api_view(["GET", "POST"])
def restaurantes(request):
    """/restaurantes: buscar (RF-01 a RF-03) o registrar uno nuevo (RF-19)."""
    return registrar(request) if request.method == "POST" else buscar(request)


@api_view(["GET", "PUT"])
def restaurante(request, id):
    """/restaurantes/15: ver el perfil (RF-05) o actualizar los datos del local (RF-20)."""
    return actualizar(request, id) if request.method == "PUT" else perfil(request, id)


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


def perfil(request, id):
    """GET /restaurantes/15: perfil, menú y distancia (RF-05, RF-06 y RF-08, Figura 18)."""
    punto = leer(PedidoConPunto, request)["punto"]
    restaurante = el_restaurante(Restaurante.objects.con_resumen(punto), id)
    contexto = {
        "ahora": timezone.now(),
        "tasa": tasa_vigente(),
        "usuario": request.user,
    }
    return Response(RestauranteCompleto(restaurante, context=contexto).data)


@api_view(["GET"])
def categorias(request):
    """GET /categorias: los tipos de comida y cuántos locales tiene cada uno (RF-02)."""
    # Los que esperan aprobación o están suspendidos no cuentan (RN-06).
    visibles = Count("restaurantes", filter=Q(restaurantes__estado=EstadoRestaurante.ACTIVO))
    todas = Categoria.objects.annotate(locales=visibles).order_by("id")
    return Response(CategoriaConLocales(todas, many=True).data)


@api_view(["GET"])
def tasa(request):
    """GET /tasa: cuántos bolívares vale hoy un dólar y de dónde salió la tasa (RF-06)."""
    vigente = tasa_vigente()
    if vigente is None:
        raise NotFound("Todavía no hay una tasa registrada.")
    return Response(TasaSerializador(vigente).data)
