"""La tasa del día (RF-06): la busca sola una vez al día, sin que nadie la escriba.

El BCV no tiene una API pública, así que se le pregunta a DolarApi, un servicio gratis y sin
clave que repite la tasa oficial. Como Render se duerme, no hay un reloj que la busque de
madrugada: la trae la primera visita del día que necesita precios (ficha 0014).
"""

import json
import logging
from concurrent.futures import ThreadPoolExecutor, wait
from datetime import datetime, timedelta
from decimal import ROUND_HALF_UP, Decimal
from threading import Lock
from time import monotonic
from urllib.request import Request, urlopen

from django.utils import timezone

from .models import CENTIMOS, OrigenTasa, TasaCambio

registro = logging.getLogger(__name__)

FUENTE = "https://ve.dolarapi.com/v1/dolares/oficial"

ESPERA = 2  # Segundos que puede esperar la persona. Después, sigue con la última tasa.
LIMITE = 10  # Segundos que se le dan a la fuente antes de dejarla.
PAUSA = 15 * 60  # Si falló, los segundos que se dejan pasar antes de preguntar otra vez.
VIGENCIA = timedelta(days=10)  # Cubre los feriados bancarios más largos, como Semana Santa.


class TasaRechazada(Exception):
    """La fuente contestó, pero con algo que no se puede usar."""


def leer_fuente():
    """Le pregunta a DolarApi y devuelve lo que contestó, todavía sin revisar."""
    # Con el nombre que Python pone por defecto en «User-Agent», la fuente responde 403.
    pedido = Request(
        FUENTE, headers={"Accept": "application/json", "User-Agent": "tasa-del-dia/1.0"}
    )
    with urlopen(pedido, timeout=LIMITE) as respuesta:
        # «Decimal» guarda el número tal cual. Con «float», 0,1 + 0,2 no da 0,3.
        return json.loads(respuesta.read(10_000), parse_float=Decimal, parse_int=Decimal)


def revisar(datos, hoy):
    """El valor en bolívares, al céntimo. Lo de afuera se revisa igual que lo de una persona."""
    try:
        es_la_oficial = (datos["moneda"], datos["fuente"]) == ("USD", "oficial")
        valor = datos["promedio"].quantize(CENTIMOS, ROUND_HALF_UP)
        desde = timezone.localdate(datetime.fromisoformat(datos["fechaActualizacion"]))
    except (ArithmeticError, AttributeError, KeyError, TypeError, ValueError) as error:
        raise TasaRechazada(f"no se entiende la respuesta ({error!r})") from error
    if not es_la_oficial:
        raise TasaRechazada("no es la del dólar oficial")
    if not (valor.is_finite() and 0 < valor < 10**8):
        raise TasaRechazada(f"el valor no es posible: {valor}")
    # Sábados, domingos y feriados no hay tasa nueva: rige la última. Una de hace semanas
    # quiere decir que la fuente dejó de ponerse al día, y una de mañana todavía no rige.
    if not hoy - VIGENCIA <= desde <= hoy:
        raise TasaRechazada(f"la fecha no sirve para hoy: {desde}")
    return valor


class Buscador:
    """Pregunta sin dejar esperando a nadie.

    La pregunta la hace un ayudante aparte (un «hilo»). La persona lo espera dos segundos como
    mucho; si tarda más, él sigue y la respuesta sirve para la visita siguiente. Si llegan
    varias visitas juntas, todas esperan la misma respuesta.

    Lo que recuerda vive en la memoria del servidor, que tiene un solo proceso (arrancar.sh).
    """

    def __init__(self):
        self.ayudante = ThreadPoolExecutor(max_workers=1, thread_name_prefix="tasa")
        self.candado = Lock()
        self.pregunta = None
        self.esperar_hasta = 0
        self.no_antes_de = 0

    def buscar(self, hoy):
        """La tasa oficial para hoy, o None si no se consiguió a tiempo."""
        with self.candado:
            if self.pregunta is None:
                if monotonic() < self.no_antes_de:
                    return None
                self.pregunta = self.ayudante.submit(leer_fuente)
                self.esperar_hasta = monotonic() + ESPERA
            pregunta, esperar_hasta = self.pregunta, self.esperar_hasta

        wait([pregunta], timeout=max(0, esperar_hasta - monotonic()))
        if not pregunta.done():
            return None
        try:
            valor = revisar(pregunta.result(), hoy)
            fallo = None
        # Sin internet, caída o con una respuesta rara: nada de eso debe dañar el menú.
        except Exception as error:
            valor, fallo = None, error
        with self.candado:
            if self.pregunta is pregunta:
                self.pregunta = None
                if fallo:
                    self.no_antes_de = monotonic() + PAUSA
                    registro.warning("No se consiguió la tasa del BCV: %s", fallo)
        return valor


buscador = Buscador()


def tasa_vigente():
    """La tasa con la que se calculan los precios, o None si nunca ha habido una.

    Si la de hoy ya está guardada, sea automática o manual, no se pregunta nada. Si no se
    consigue, sirve la última: la pantalla muestra su fecha.
    """
    hoy = timezone.localdate()
    ultima = TasaCambio.objects.vigente()
    if ultima and ultima.fecha >= hoy:
        return ultima
    valor = buscador.buscar(hoy)
    if valor is None:
        return ultima
    # Si mientras tanto el administrador registró la suya, se queda la de él.
    tasa, _ = TasaCambio.objects.get_or_create(
        fecha=hoy, defaults={"valor_bs": valor, "origen": OrigenTasa.BCV}
    )
    return tasa
