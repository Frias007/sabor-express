"""Gestionar el contenido: tasa del día, categorías, recetas típicas y saludos (RF-24, Figura 5)."""

from django.db.models import Count, ProtectedError
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import NotFound
from rest_framework.response import Response

from config.errores import Conflicto
from config.pedidos import leer
from recetas.models import CategoriaReceta, Receta
from restaurantes.busqueda import palabras
from restaurantes.models import Categoria, OrigenTasa, TasaCambio
from restaurantes.tasa import tasa_vigente
from usuarios.models import Region
from usuarios.permisos import EsAdministrador
from usuarios.serializadores import RegionSerializador

from .serializadores import (
    CategoriaConUso,
    PedidoDeCategoria,
    PedidoDeRegion,
    PedidoDeTasa,
    PedidoDeTipica,
    RecetaParaMarcar,
    TasaRegistrada,
)

# --- Tasa del día (la necesita RF-06) ---


@api_view(["GET", "POST"])
@permission_classes([EsAdministrador])
def tasas(request):
    """/administracion/tasas: el historial, o registrar la de hoy a mano.

    Una por día: la manual reemplaza a la automática, y repetirla la corrige.
    """
    if request.method == "GET":
        tasa_vigente()  # Si falta la de hoy, la busca antes de mostrar la lista.
        todas = TasaCambio.objects.select_related("registrada_por").order_by("-fecha")
        return Response(TasaRegistrada(todas, many=True).data)
    datos = leer(PedidoDeTasa, request)
    tasa, nueva = TasaCambio.objects.update_or_create(
        fecha=timezone.localdate(),
        defaults={**datos, "origen": OrigenTasa.MANUAL, "registrada_por": request.user},
    )
    return Response(TasaRegistrada(tasa).data, status=201 if nueva else 200)


# --- Categorías ---

LISTAS = {"restaurantes": Categoria, "recetas": CategoriaReceta}


def con_uso(lista):
    # El nombre de la lista es también el de la relación que dice quién usa cada categoría.
    return LISTAS[lista].objects.annotate(usos=Count(lista)).order_by("id")


def la_lista(nombre):
    if nombre not in LISTAS:
        raise NotFound("Esa lista de categorías no existe.")
    return LISTAS[nombre]


def la_fila(modelo, id, si_falta):
    fila = modelo.objects.filter(pk=id).first()
    if fila is None:
        raise NotFound(si_falta)
    return fila


@api_view(["GET"])
@permission_classes([EsAdministrador])
def categorias(request):
    """GET /administracion/categorias: las dos listas, con cuántos usan cada una."""
    return Response({lista: CategoriaConUso(con_uso(lista), many=True).data for lista in LISTAS})


def ver_categoria(lista, id, status=200):
    return Response(CategoriaConUso(con_uso(lista).get(pk=id)).data, status=status)


@api_view(["POST"])
@permission_classes([EsAdministrador])
def nueva_categoria(request, lista):
    """POST /administracion/categorias/recetas: agregar una. La otra lista es «restaurantes»."""
    modelo = la_lista(lista)
    creada = modelo.objects.create(**leer(PedidoDeCategoria, request, otras=modelo.objects.all()))
    return ver_categoria(lista, creada.pk, status=201)


@api_view(["PUT", "DELETE"])
@permission_classes([EsAdministrador])
def categoria(request, lista, id):
    """/administracion/categorias/recetas/4: cambiarle el nombre o quitarla, si nadie la usa."""
    modelo = la_lista(lista)
    if request.method == "DELETE":
        try:
            modelo.objects.filter(pk=id).delete()
        except ProtectedError:
            raise Conflicto("Esa categoría está en uso.") from None
        return Response(status=204)
    fila = la_fila(modelo, id, "Esa categoría ya no está.")
    datos = leer(PedidoDeCategoria, request, otras=modelo.objects.exclude(pk=id))
    fila.nombre = datos["nombre"]
    fila.save(update_fields=["nombre"])
    return ver_categoria(lista, id)


# --- Recetas típicas ---


@api_view(["GET"])
@permission_classes([EsAdministrador])
def recetas(request):
    """GET /administracion/recetas: todas, para marcar las típicas."""
    todas = Receta.objects.select_related("autor")
    en_orden = sorted(todas, key=lambda receta: (palabras(receta.nombre), receta.pk))
    return Response(RecetaParaMarcar(en_orden, many=True).data)


@api_view(["PUT"])
@permission_classes([EsAdministrador])
def receta(request, id):
    """PUT /administracion/recetas/7: decir si es típica. Lo demás es de su autor."""
    fila = la_fila(Receta, id, "No conseguimos esta receta.")
    fila.es_tipica = leer(PedidoDeTipica, request)["es_tipica"]
    fila.save(update_fields=["es_tipica"])
    return Response(RecetaParaMarcar(fila).data)


# --- Saludos regionales (los usa RF-25) ---


@api_view(["POST"])
@permission_classes([EsAdministrador])
def nueva_region(request):
    """POST /administracion/regiones: sumar un estado con su saludo."""
    creada = Region.objects.create(**leer(PedidoDeRegion, request, otras=Region.objects.all()))
    return Response(RegionSerializador(creada).data, status=201)


@api_view(["PUT"])
@permission_classes([EsAdministrador])
def region(request, id):
    """PUT /administracion/regiones/1: cambiar el estado o su saludo."""
    fila = la_fila(Region, id, "Ese estado ya no está.")
    datos = leer(PedidoDeRegion, request, otras=Region.objects.exclude(pk=id))
    fila.estado, fila.saludo = datos["estado"], datos["saludo"]
    fila.save()
    return Response(RegionSerializador(fila).data)
