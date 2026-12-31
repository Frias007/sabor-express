"""Las visitas, las reseñas, los reportes y las respuestas (RF-07, RF-11 a RF-13 y RF-21)."""

from django.db import transaction
from django.utils import timezone
from rest_framework.decorators import api_view
from rest_framework.exceptions import NotFound, PermissionDenied
from rest_framework.response import Response

from config.errores import una_sola_vez
from config.pedidos import leer
from restaurantes.models import EstadoRestaurante, Restaurante
from restaurantes.vistas import el_restaurante
from usuarios.permisos import exigir_dueno

from .models import EstadoResena, Reporte, Resena, Respuesta, Visita
from .serializadores import (
    MiResenaSerializador,
    PedidoDeReporte,
    PedidoDeResena,
    PedidoDeRespuesta,
    PedidoDeVisita,
    ReporteSerializador,
    ResenaSerializador,
    RespuestaSerializador,
    VisitaSerializador,
)


@api_view(["POST"])
def visitas(request):
    """POST /visitas: la persona confirma que llegó al local (RF-11, RN-01, Figura 18).

    En la versión 1 lo dice ella misma: el GPS no lo comprueba.
    """
    id = leer(PedidoDeVisita, request)["restaurante_id"]
    restaurante = el_restaurante(Restaurante.objects, id)
    suyas = Visita.objects.filter(usuario=request.user, restaurante=restaurante, confirmada=True)
    # Confirmar otra vez el mismo día no crea otra visita: responde la que ya está.
    if de_hoy := suyas.filter(fecha__date=timezone.localdate()).first():
        return Response(VisitaSerializador(de_hoy).data)
    visita = Visita.objects.create(usuario=request.user, restaurante=restaurante, confirmada=True)
    return Response(VisitaSerializador(visita).data, status=201)


@api_view(["GET", "POST"])
def resenas_del_restaurante(request, id):
    """/restaurantes/15/resenas: ver las reseñas (RF-07) o dejar la propia (RF-12)."""
    if request.method == "POST":
        return dejar_resena(request, el_restaurante(Restaurante.objects, id))
    # El dueño ve las de su local aunque esté suspendido, para poder responderlas.
    return ver_resenas(request, el_restaurante(Restaurante.objects, id, dueno=request.user))


def ver_resenas(request, restaurante):
    """De la más nueva a la más vieja, sin las ocultas."""
    resenas = restaurante.resenas.visibles().select_related("usuario", "respuesta")
    mis_reportes = set()
    if request.user.is_authenticated:
        mis_reportes.update(
            Reporte.objects.filter(
                usuario=request.user, resena__restaurante=restaurante, atendido=False
            ).values_list("resena_id", flat=True)
        )
    contexto = {"usuario": request.user, "mis_reportes": mis_reportes}
    return Response(
        ResenaSerializador(resenas.order_by("-fecha", "-id"), many=True, context=contexto).data
    )


def dejar_resena(request, restaurante):
    """Se publica enseguida y ya cuenta para la nota, que se calcula al consultar (Figura 8)."""
    if restaurante.dueno_id == request.user.pk:  # Ficha 0006.
        raise PermissionDenied("No puedes reseñar tu propio local.")
    datos = leer(PedidoDeResena, request)
    # RN-02: el sello lo decide Django mirando las visitas, no lo que diga la app.
    verificada = Visita.objects.filter(
        usuario=request.user, restaurante=restaurante, confirmada=True
    ).exists()
    with una_sola_vez("Ya dejaste tu reseña de este local."):
        resena = Resena.objects.create(
            usuario=request.user, restaurante=restaurante, visita_verificada=verificada, **datos
        )
    return Response(MiResenaSerializador(resena).data, status=201)


@api_view(["POST"])
def reportar(request, id):
    """POST /resenas/8/reportes: avisar que es falsa u ofensiva (RF-13)."""
    datos = leer(PedidoDeReporte, request)
    with transaction.atomic():
        # Se aparta la fila mientras tanto, por si el administrador la está revisando.
        resena = (
            Resena.objects.visibles()
            .select_for_update(of=("self",))
            .filter(pk=id, restaurante__estado=EstadoRestaurante.ACTIVO)
            .first()
        )
        if resena is None:
            raise NotFound("Esa reseña ya no está publicada.")
        if resena.usuario_id == request.user.pk:
            raise PermissionDenied("No puedes reportar tu propia reseña.")
        with una_sola_vez("Ya reportaste esta reseña. La estamos revisando."):
            reporte = Reporte.objects.create(resena=resena, usuario=request.user, **datos)
        # Figura 16: Publicada pasa a Reportada. Si ya está En revisión, se queda así.
        if resena.estado == EstadoResena.PUBLICADA:
            resena.estado = EstadoResena.REPORTADA
            resena.save(update_fields=["estado"])
    return Response(ReporteSerializador(reporte).data, status=201)


@api_view(["POST"])
def responder(request, id):
    """POST /resenas/8/respuesta: contesta el dueño, una sola vez (RF-21).

    La reseña sigue publicada, y no hay ninguna dirección para borrarla (RN-03).
    """
    exigir_dueno(request.user)
    resena = Resena.objects.visibles().select_related("restaurante").filter(pk=id).first()
    if resena is None:
        raise NotFound("Esa reseña ya no está publicada.")
    if resena.restaurante.dueno_id != request.user.pk:
        raise PermissionDenied("Este local no es tuyo.")
    datos = leer(PedidoDeRespuesta, request)
    with una_sola_vez("Ya respondiste esta reseña."):
        respuesta = Respuesta.objects.create(resena=resena, **datos)
    return Response(RespuestaSerializador(respuesta).data, status=201)
