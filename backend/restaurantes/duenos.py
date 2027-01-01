"""El panel del dueño: registrar, reclamar y actualizar su local (RF-19 y RF-20, Figura 4).

Cada cambio aparta primero la fila del local. Así, si el administrador lo está revisando o
el dueño toca dos veces, los cambios van uno detrás del otro.
"""

from contextlib import suppress

from django.db import transaction
from django.db.models import F
from django.utils import timezone
from rest_framework.decorators import api_view, parser_classes, permission_classes
from rest_framework.exceptions import NotFound, PermissionDenied
from rest_framework.parsers import JSONParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from config.errores import Conflicto, Rechazado, una_sola_vez
from config.pedidos import leer
from usuarios.permisos import exigir_dueno, exigir_futuro_dueno, hacer_dueno

from .fotos import FOTOS_POR_LOCAL, PESO_MAXIMO, borrar_foto, subir_foto
from .models import (
    EstadoReclamo,
    EstadoRestaurante,
    FotoRestaurante,
    HorarioRestaurante,
    Producto,
    ReclamoRestaurante,
    Restaurante,
    RestauranteCategoria,
    TasaCambio,
)
from .serializadores import (
    FotoSerializador,
    MiReclamoSerializador,
    PedidoDeFoto,
    PedidoDeHorario,
    PedidoDeLocal,
    PedidoDeLocalAprobado,
    PedidoDeOrden,
    PedidoDePlato,
    PedidoDeReclamo,
    PlatoConBolivaresSerializador,
    RestauranteDelPanel,
    RestauranteSinDueno,
)
from .tasa import tasa_vigente

# Mientras no se publique, el dueño puede corregir el nombre. Después ya está aprobado.
CON_NOMBRE_APROBADO = [EstadoRestaurante.ACTIVO, EstadoRestaurante.SUSPENDIDO]


def mi_local(request, id):
    """Aparta el local, si es de quien lo pide (RNF-06). Se usa dentro de una transacción."""
    exigir_dueno(request.user)
    local = Restaurante.objects.select_for_update().filter(pk=id).first()
    es_mio = local is not None and local.dueno_id == request.user.pk
    if not es_mio and (local is None or local.estado != EstadoRestaurante.ACTIVO):
        # Un local que no se ve tampoco se le confirma a quien no es su dueño (RN-06).
        raise NotFound("No conseguimos este local.")
    if not es_mio:
        raise PermissionDenied("Este local no es tuyo.")
    return local


def en_el_panel(locales):
    contexto = {"ahora": timezone.now(), "tasa": TasaCambio.objects.vigente()}
    return RestauranteDelPanel(locales, many=True, context=contexto).data


def ver_en_el_panel(local, status=200):
    return Response(
        en_el_panel(Restaurante.objects.con_resumen().filter(pk=local.pk))[0], status=status
    )


# --- Registrar o reclamar (RF-19) ---


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def mios(request):
    """GET /restaurantes/mios: sus locales, en cualquier estado, y los que reclamó."""
    exigir_dueno(request.user)
    tasa_vigente()  # Si falta la de hoy, la busca antes de calcular los precios en bolívares.
    locales = Restaurante.objects.con_resumen().filter(dueno=request.user).order_by("id")
    # De cada local, solo el último reclamo: si insistió, ya no importa el rechazo anterior.
    reclamos = (
        ReclamoRestaurante.objects.filter(usuario=request.user)
        .select_related("restaurante")
        .order_by("restaurante_id", "-id")
        .distinct("restaurante_id")
    )
    sin_aprobar = [uno for uno in reclamos if uno.estado != EstadoReclamo.APROBADO]
    return Response(
        {
            "locales": en_el_panel(locales),
            "reclamos": MiReclamoSerializador(sin_aprobar, many=True).data,
        }
    )


@api_view(["GET"])
def sin_dueno(request):
    """GET /restaurantes/sin-dueno: los publicados que alguien puede reclamar."""
    libres = Restaurante.objects.visibles().filter(dueno=None).order_by("nombre")
    return Response(RestauranteSinDueno(libres, many=True).data)


def guardar_categorias(local, categorias):
    RestauranteCategoria.objects.filter(restaurante=local).delete()
    RestauranteCategoria.objects.bulk_create(
        RestauranteCategoria(restaurante=local, categoria=categoria) for categoria in categorias
    )


@transaction.atomic
def registrar(request):
    """POST /restaurantes: queda Pendiente, sin verse, hasta que lo aprueben (RN-06)."""
    exigir_futuro_dueno(request.user)
    datos = leer(PedidoDeLocal, request)
    categorias = datos.pop("categorias")
    local = Restaurante.objects.create(dueno=request.user, **datos)
    guardar_categorias(local, categorias)
    hacer_dueno(request.user)
    return ver_en_el_panel(local, status=201)


@api_view(["POST"])
@transaction.atomic
def reclamar(request, id):
    """POST /restaurantes/3/reclamos: «este local es mío».

    El local sigue a la vista y no cambia nada hasta que el administrador apruebe. Si se
    escondiera, cualquiera podría tumbar el de otro.
    """
    exigir_futuro_dueno(request.user)
    local = Restaurante.objects.visibles().select_for_update().filter(pk=id).first()
    if local is None:
        raise NotFound("No conseguimos este local.")
    if local.dueno_id is not None:
        raise Conflicto("Ese local ya tiene dueño.")
    datos = leer(PedidoDeReclamo, request)
    with una_sola_vez("Ya reclamaste este local. Lo estamos revisando."):
        reclamo = ReclamoRestaurante.objects.create(
            restaurante=local, usuario=request.user, **datos
        )
    hacer_dueno(request.user)
    return Response(MiReclamoSerializador(reclamo).data, status=201)


# --- Actualizar (RF-20) ---


@transaction.atomic
def actualizar(request, id):
    """PUT /restaurantes/15: los datos del local. El nombre ya aprobado no cambia."""
    local = mi_local(request, id)
    aprobado = local.estado in CON_NOMBRE_APROBADO
    datos = leer(PedidoDeLocalAprobado if aprobado else PedidoDeLocal, request)
    guardar_categorias(local, datos.pop("categorias"))
    for dato, valor in datos.items():
        setattr(local, dato, valor)
    # Figura 15: si lo rechazaron, al corregirlo vuelve a la lista del administrador.
    if local.estado == EstadoRestaurante.RECHAZADO:
        local.estado = EstadoRestaurante.PENDIENTE
    local.save()
    return ver_en_el_panel(local)


@api_view(["PUT"])
@transaction.atomic
def horario(request, id):
    """PUT /restaurantes/15/horario: la semana completa. Reemplaza la anterior."""
    local = mi_local(request, id)
    turnos = leer(PedidoDeHorario, request)["horarios"]
    local.horarios.all().delete()
    HorarioRestaurante.objects.bulk_create(
        HorarioRestaurante(restaurante=local, **turno) for turno in turnos
    )
    return ver_en_el_panel(local)


def ver_plato(plato, status=200):
    contexto = {"tasa": TasaCambio.objects.vigente()}
    return Response(PlatoConBolivaresSerializador(plato, context=contexto).data, status=status)


@api_view(["POST"])
@transaction.atomic
def platos(request, id):
    """POST /restaurantes/15/productos: agregar un plato al menú."""
    local = mi_local(request, id)
    return ver_plato(local.productos.create(**leer(PedidoDePlato, request)), status=201)


@api_view(["PUT", "DELETE"])
@transaction.atomic
def plato(request, id, plato_id):
    """/restaurantes/15/productos/90: cambiar un plato o quitarlo del menú."""
    del_menu = mi_local(request, id).productos.filter(pk=plato_id)
    if request.method == "DELETE":
        del_menu.delete()
        return Response(status=204)
    plato = del_menu.first()
    if plato is None:
        raise NotFound("Ese plato no está en tu menú.")
    datos = leer(PedidoDePlato, request)
    Producto.objects.filter(pk=plato.pk).update(**datos)
    plato.refresh_from_db()
    return ver_plato(plato)


# --- Fotos (RF-20) ---


@api_view(["POST", "PUT"])
@parser_classes([MultiPartParser, JSONParser])
def fotos(request, id):
    """/restaurantes/15/fotos: agregar una (POST) o cambiar el orden (PUT)."""
    return agregar_foto(request, id) if request.method == "POST" else ordenar_fotos(request, id)


def ver_fotos(local, status=200):
    return Response(FotoSerializador(local.fotos.all(), many=True).data, status=status)


def exigir_espacio(local):
    if local.fotos.count() >= FOTOS_POR_LOCAL:
        raise Conflicto(f"Ya tienes {FOTOS_POR_LOCAL} fotos. Quita una para agregar otra.")


def agregar_foto(request, id):
    # Se mira cuánto pesa el pedido antes de recibirlo, para no llenar el servidor.
    if int(request.META.get("CONTENT_LENGTH") or 0) > PESO_MAXIMO + 10_000:
        raise Rechazado("Esa foto pesa mucho. Usa una de 5 MB o menos.")
    with transaction.atomic():
        exigir_espacio(mi_local(request, id))
    archivo = leer(PedidoDeFoto, request)["foto"]
    # Subir tarda. Mientras tanto no se aparta el local, para no hacer esperar a nadie.
    url = subir_foto(id, archivo)
    try:
        with transaction.atomic():
            local = mi_local(request, id)
            exigir_espacio(local)
            local.fotos.create(url=url, orden=local.fotos.count() + 1)
    except Exception:
        borrar_foto(url)  # No llegó a quedar en el local: tampoco se deja en Cloudinary.
        raise
    return ver_fotos(local, status=201)


def numerar(local, fotos):
    """Las numera desde el 1. Primero se apartan, porque dos no pueden tener el mismo número."""
    local.fotos.update(orden=F("orden") + 1000)
    for orden, foto in enumerate(fotos, start=1):
        FotoRestaurante.objects.filter(pk=foto).update(orden=orden)


@transaction.atomic
def ordenar_fotos(request, id):
    """Recibe los id de todas, en el orden que quiere el dueño. La primera es la principal."""
    local = mi_local(request, id)
    nuevo_orden = leer(PedidoDeOrden, request)["fotos"]
    if sorted(nuevo_orden) != sorted(local.fotos.values_list("pk", flat=True)):
        raise Conflicto("Tus fotos cambiaron. Revisa la lista y ordénalas otra vez.")
    numerar(local, nuevo_orden)
    return ver_fotos(local)


@api_view(["DELETE"])
def foto(request, id, foto_id):
    """DELETE /restaurantes/15/fotos/4: la quita del local y de Cloudinary."""
    url = None
    with transaction.atomic():
        local = mi_local(request, id)
        with suppress(FotoRestaurante.DoesNotExist):  # Repetirlo no cambia nada.
            quitada = local.fotos.get(pk=foto_id)
            url = quitada.url
            quitada.delete()
            numerar(local, list(local.fotos.values_list("pk", flat=True)))
    if url:
        borrar_foto(url)
    return ver_fotos(local)
