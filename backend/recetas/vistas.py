"""Las recetas para cocinar en casa (RF-15 a RF-18)."""

from django.db import transaction
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import NotFound
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from config.errores import una_sola_vez
from config.pedidos import leer
from restaurantes.busqueda import palabras

from .busqueda import buscar_por_ingredientes, buscar_recetas, orden_por_valoracion
from .models import CategoriaReceta, Ingrediente, Receta, RecetaGuardada, ValoracionReceta
from .publicar import publicar_receta
from .serializadores import (
    CategoriaRecetaSerializador,
    IngredienteSerializador,
    OpinionSerializador,
    PedidoDeReceta,
    PedidoDeRecetas,
    PedidoDeValoracion,
    PedidoPorIngredientes,
    RecetaCompleta,
    RecetaPosible,
    RecetaResumida,
)


def la_receta(consulta, id):
    receta = consulta.filter(pk=id).first()
    if receta is None:
        raise NotFound("No conseguimos esta receta.")
    return receta


def en_tarjetas(request, recetas, Tarjeta=RecetaResumida):
    return Response(Tarjeta(recetas, many=True, context={"usuario": request.user}).data)


def en_detalle(request, id, status=200):
    consulta = Receta.objects.con_resumen(request.user).con_ingredientes()
    receta = la_receta(consulta.select_related("autor", "receta_origen__autor"), id)
    return Response(RecetaCompleta(receta, context={"usuario": request.user}).data, status=status)


@api_view(["GET", "POST"])
def recetas(request):
    """/recetas: buscar (RF-15), o publicar una nueva o una versión (RF-17 y RF-18)."""
    if request.method == "POST":
        nueva = publicar_receta(request.user, **leer(PedidoDeReceta, request))
        return en_detalle(request, nueva.pk, status=201)
    return en_tarjetas(request, buscar_recetas(request.user, **leer(PedidoDeRecetas, request)))


@api_view(["GET"])
def por_ingredientes(request):
    """GET /recetas/por-ingredientes?tengo=4,7: qué se puede cocinar (RF-16, Figura 17)."""
    tengo = leer(PedidoPorIngredientes, request)["tengo"]
    return en_tarjetas(request, buscar_por_ingredientes(request.user, tengo), RecetaPosible)


@api_view(["GET"])
def detalle(request, id):
    """GET /recetas/4: ingredientes, preparación y opiniones."""
    return en_detalle(request, id)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def mias(request):
    """GET /recetas/mias: las que publicó la persona (RF-17)."""
    suyas = Receta.objects.con_resumen(request.user).filter(autor=request.user)
    return en_tarjetas(request, suyas.order_by("-id"))


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def guardadas(request):
    """GET /recetas/guardadas: las que guardó para después (RF-17)."""
    suyas = Receta.objects.con_resumen(request.user).filter(guardada=True)
    return en_tarjetas(request, sorted(suyas, key=orden_por_valoracion))


@api_view(["PUT", "DELETE"])
def guardada(request, id):
    """PUT /recetas/guardadas/4 la guarda y DELETE la quita. Repetirlo no cambia nada."""
    if request.method == "PUT":
        RecetaGuardada.objects.get_or_create(
            usuario=request.user, receta=la_receta(Receta.objects, id)
        )
    else:
        RecetaGuardada.objects.filter(usuario=request.user, receta=id).delete()
    return Response(status=204)


@api_view(["POST"])
def valoraciones(request, id):
    """POST /recetas/4/valoraciones: estrellas y, si quiere, un comentario (RF-17)."""
    datos = leer(PedidoDeValoracion, request)
    with transaction.atomic():
        # Se aparta la receta: si dos personas valoran a la vez, la nota suma las dos.
        receta = la_receta(Receta.objects.select_for_update(), id)
        with una_sola_vez("Ya valoraste esta receta."):
            opinion = ValoracionReceta.objects.create(usuario=request.user, receta=receta, **datos)
        receta.recalcular_valoracion()
    return Response(OpinionSerializador(opinion).data, status=201)


@api_view(["GET"])
def categorias(request):
    """GET /recetas/categorias: para el filtro y para publicar."""
    todas = CategoriaReceta.objects.order_by("id")
    return Response(CategoriaRecetaSerializador(todas, many=True).data)


@api_view(["GET"])
def ingredientes(request):
    """GET /ingredientes: la lista para marcar lo que hay en casa (RF-16)."""
    # Se ordena aquí para que «Ají» quede junto a «Ajo», sin importar los acentos.
    todos = sorted(Ingrediente.objects.all(), key=lambda uno: (palabras(uno.nombre), uno.pk))
    return Response(IngredienteSerializador(todos, many=True).data)
