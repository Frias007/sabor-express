"""Aprobar restaurantes y moderar comentarios (RF-22 y RF-23, Figura 5).

Cada decisión aparta la fila antes de mirarla. Si dos administradores deciden a la vez, el
segundo recibe 409 y no borra lo que hizo el primero.
"""

from django.db import transaction
from django.db.models import Prefetch
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import NotFound
from rest_framework.response import Response

from config.errores import Conflicto
from config.pedidos import leer
from resenas.models import EstadoResena, Reporte, Resena
from restaurantes.busqueda import palabras
from restaurantes.models import (
    Categoria,
    EstadoReclamo,
    EstadoRestaurante,
    ReclamoRestaurante,
    Restaurante,
)
from usuarios.permisos import EsAdministrador, hacer_dueno

from .serializadores import (
    PedidoParaReclamo,
    PedidoParaResena,
    PedidoParaRestaurante,
    ReclamoPorRevisar,
    ResenaReportada,
    RestaurantePorRevisar,
)

# Las flechas de la Figura 15 que decide el administrador: de qué estado a cuáles.
PASOS_DEL_RESTAURANTE = {
    EstadoRestaurante.PENDIENTE: [EstadoRestaurante.ACTIVO, EstadoRestaurante.RECHAZADO],
    EstadoRestaurante.ACTIVO: [EstadoRestaurante.SUSPENDIDO],
    EstadoRestaurante.SUSPENDIDO: [EstadoRestaurante.ACTIVO],
}

# Las de la Figura 16. Primero se revisa y después se decide. Oculta es el final.
PASOS_DE_LA_RESENA = {
    EstadoResena.REPORTADA: [EstadoResena.EN_REVISION],
    EstadoResena.EN_REVISION: [EstadoResena.PUBLICADA, EstadoResena.OCULTA],
}


def apartar(consulta, id, si_falta):
    fila = consulta.select_for_update().filter(pk=id).first()
    if fila is None:
        raise NotFound(si_falta)
    return fila


def pasar_a(fila, estado, pasos):
    """Cambia el estado, solo si hay una flecha entre los dos."""
    if estado not in pasos.get(fila.estado, []):
        raise Conflicto(f"Ya está en «{fila.get_estado_display()}»: ese cambio no es posible.")
    fila.estado = estado
    fila.save(update_fields=["estado"])


# --- Restaurantes y reclamos (RF-22) ---


@api_view(["GET"])
@permission_classes([EsAdministrador])
def restaurantes(request):
    """GET /administracion/restaurantes: todos, en cualquier estado, y los reclamos por revisar."""
    todos = Restaurante.objects.select_related("dueno").prefetch_related(
        Prefetch("categorias", Categoria.objects.order_by("id"))
    )
    reclamos = (
        ReclamoRestaurante.objects.filter(estado=EstadoReclamo.PENDIENTE)
        .select_related("restaurante", "usuario")
        .order_by("fecha", "id")
    )
    en_orden = sorted(todos, key=lambda local: (palabras(local.nombre), local.pk))
    return Response(
        {
            "restaurantes": RestaurantePorRevisar(en_orden, many=True).data,
            "reclamos": ReclamoPorRevisar(reclamos, many=True).data,
        }
    )


@api_view(["PUT"])
@permission_classes([EsAdministrador])
@transaction.atomic
def estado_del_restaurante(request, id):
    """PUT …/restaurantes/30/estado: aprobarlo, rechazarlo, suspenderlo o reactivarlo."""
    estado = leer(PedidoParaRestaurante, request)["estado"]
    local = apartar(Restaurante.objects, id, "No conseguimos este local.")
    pasar_a(local, estado, PASOS_DEL_RESTAURANTE)
    return Response(RestaurantePorRevisar(local).data)


@api_view(["PUT"])
@permission_classes([EsAdministrador])
@transaction.atomic
def estado_del_reclamo(request, id):
    """PUT …/reclamos/2/estado: aprobarlo o rechazarlo. Al aprobarlo, el local cambia de dueño."""
    estado = leer(PedidoParaReclamo, request)["estado"]
    # Primero se aparta el local: así dos reclamos del mismo local se deciden uno por uno.
    apartar(Restaurante.objects, del_reclamo(id), "Ese reclamo no existe.")
    reclamo = ReclamoRestaurante.objects.select_related("restaurante", "usuario").get(pk=id)
    if reclamo.estado != EstadoReclamo.PENDIENTE:
        raise Conflicto("Ese reclamo ya fue revisado.")
    decidir(reclamo, estado, request.user)
    if estado == EstadoReclamo.APROBADO:
        entregar_local(reclamo, request.user)
    return Response(ReclamoPorRevisar(reclamo).data)


def del_reclamo(id):
    return ReclamoRestaurante.objects.filter(pk=id).values_list("restaurante", flat=True).first()


def decidir(reclamo, estado, administrador):
    reclamo.estado = estado
    reclamo.revisado_por = administrador
    reclamo.save(update_fields=["estado", "revisado_por"])


def entregar_local(reclamo, administrador):
    local = reclamo.restaurante
    if local.dueno_id is not None:
        raise Conflicto("Ese local ya tiene dueño.")
    local.dueno = reclamo.usuario
    local.save(update_fields=["dueno"])
    hacer_dueno(reclamo.usuario)
    # Un local tiene un solo dueño: los demás reclamos que esperaban quedan rechazados.
    local.reclamos.filter(estado=EstadoReclamo.PENDIENTE).update(
        estado=EstadoReclamo.RECHAZADO, revisado_por=administrador
    )


# --- Reseñas reportadas (RF-23, Figura 16) ---


def con_reportes():
    por_atender = Reporte.objects.filter(atendido=False).select_related("usuario")
    return Resena.objects.select_related("usuario", "restaurante", "respuesta").prefetch_related(
        Prefetch("reportes", por_atender.order_by("fecha", "id"), to_attr="por_atender")
    )


@api_view(["GET"])
@permission_classes([EsAdministrador])
def resenas(request):
    """GET /administracion/resenas: las reportadas y las que están en revisión."""
    pendientes = con_reportes().filter(estado__in=PASOS_DE_LA_RESENA).order_by("fecha", "id")
    return Response(ResenaReportada(pendientes, many=True).data)


@api_view(["PUT"])
@permission_classes([EsAdministrador])
@transaction.atomic
def estado_de_la_resena(request, id):
    """PUT …/resenas/8/estado: empezar a revisarla, dejarla publicada u ocultarla.

    Una oculta deja de contar para la nota enseguida, porque se calcula al consultar (RN-04).
    """
    estado = leer(PedidoParaResena, request)["estado"]
    resena = apartar(Resena.objects, id, "No conseguimos esa reseña.")
    pasar_a(resena, estado, PASOS_DE_LA_RESENA)
    if estado != EstadoResena.EN_REVISION:
        resena.reportes.filter(atendido=False).update(atendido=True)
    return Response(ResenaReportada(con_reportes().get(pk=id)).data)
