"""La tasa del día automática (RF-06, ficha 0014). Ninguna prueba sale a internet."""

from datetime import date, datetime, timedelta
from decimal import Decimal
from threading import Barrier, Event, Thread
from unittest.mock import patch

from django.db import IntegrityError, connection, transaction
from django.test import SimpleTestCase, TransactionTestCase
from django.utils import timezone

from usuarios.models import Usuario

from . import tasa
from .models import OrigenTasa, TasaCambio
from .tasa import Buscador, TasaRechazada, revisar
from .test_api import BARINAS, ConDemo

SABADO = datetime(2027, 1, 2, 10, tzinfo=BARINAS)


def del_bcv(**cambios):
    """Lo que contesta DolarApi, tal como contestó el 1 de enero de 2027."""
    return {
        "moneda": "USD",
        "fuente": "oficial",
        "nombre": "Dólar",
        "compra": None,
        "venta": None,
        "promedio": Decimal("950.6469"),
        "fechaActualizacion": "2026-12-30T00:00:00-04:00",
        **cambios,
    }


class RevisarTest(SimpleTestCase):
    """RNF-08: lo que llega de afuera también se revisa."""

    HOY = date(2027, 1, 2)

    def test_redondea_al_centimo(self):
        self.assertEqual(revisar(del_bcv(), self.HOY), Decimal("950.65"))

    def test_rechaza_lo_que_no_sirve(self):
        malas = [
            None,
            [],
            {},
            del_bcv(fuente="paralelo"),
            del_bcv(moneda="EUR"),
            *(del_bcv(promedio=valor) for valor in (None, "950", Decimal(0), Decimal(-1))),
            *(del_bcv(promedio=Decimal(valor)) for valor in ("NaN", "1e9", "1e40")),
            # Dejó de ponerse al día, todavía no rige o no es una fecha.
            *(
                del_bcv(fechaActualizacion=fecha)
                for fecha in (
                    "2026-12-22T00:00:00-04:00",
                    "2027-01-03T00:00:00-04:00",
                    "ayer",
                    None,
                )
            ),
        ]
        for datos in malas:
            with self.subTest(datos=datos), self.assertRaises(TasaRechazada):
                revisar(datos, self.HOY)

    def test_el_dia_es_el_de_venezuela(self):
        """Las 2 a. m. del 3 en Londres todavía son las 10 p. m. del 2 en Barinas."""
        datos = del_bcv(fechaActualizacion="2027-01-03T02:00:00.000Z")
        self.assertEqual(revisar(datos, self.HOY), Decimal("950.65"))


class TasaAutomaticaTest(ConDemo):
    def setUp(self):
        self.enterContext(patch.object(tasa, "buscador", Buscador()))
        self.fuente.reset_mock()
        self.fuente.side_effect = None
        self.fuente.return_value = del_bcv()

    def ver_tasa(self, ahora=SABADO):
        return self.pedir("/tasa", ahora).json()

    def test_la_primera_visita_del_dia_la_trae_y_la_guarda(self):
        esperada = {"fecha": "2027-01-02", "valor_bs": "950.65", "origen": "BCV"}
        self.assertEqual(self.ver_tasa(), esperada)
        self.assertEqual(self.ver_tasa(), esperada)
        self.assertEqual(self.fuente.call_count, 1)
        guardada = TasaCambio.objects.vigente()
        self.assertEqual((guardada.fecha, guardada.registrada_por), (date(2027, 1, 2), None))

        self.ver_tasa(SABADO + timedelta(days=1))
        self.assertEqual(self.fuente.call_count, 2)

    def test_el_menu_ya_sale_con_la_tasa_nueva(self):
        local = self.buscar(ahora=SABADO, q="La Llanera")[0]
        self.assertEqual(self.fuente.call_count, 0)  # La lista no lleva bolívares.
        platos = self.pedir(f"/restaurantes/{local['id']}", SABADO).json()["productos"]
        margarita = next(plato for plato in platos if plato["nombre"] == "Pizza margarita")
        self.assertEqual(margarita["precio_bs"], "7605.20")  # $8 × 950,65

    def test_los_paneles_tambien_la_traen(self):
        hoy = f"{timezone.localdate()}T00:00:00-04:00"
        self.fuente.return_value = del_bcv(fechaActualizacion=hoy)
        for quien, direccion in (
            ("ramon@example.com", "/restaurantes/mios"),
            ("equipo@example.com", "/administracion/tasas"),
        ):
            with self.subTest(direccion=direccion):
                TasaCambio.objects.filter(origen=OrigenTasa.BCV).delete()
                self.assertEqual(self.como(quien).get(direccion).status_code, 200)
                self.assertEqual(TasaCambio.objects.vigente().origen, OrigenTasa.BCV)

    def test_si_la_fuente_falla_sirve_la_ultima_con_su_fecha(self):
        ultima = {"fecha": "2026-12-25", "valor_bs": "500.00", "origen": "MANUAL"}
        self.fuente.side_effect = OSError("sin internet")
        with self.assertLogs("restaurantes.tasa", "WARNING"):
            self.assertEqual(self.ver_tasa(), ultima)
        # No insiste en cada visita: espera un rato.
        self.ver_tasa()
        self.assertEqual(self.fuente.call_count, 1)
        # Pasado ese rato, vuelve a preguntar.
        self.fuente.side_effect = None
        with patch("restaurantes.tasa.monotonic", return_value=tasa.buscador.no_antes_de + 1):
            self.assertEqual(self.ver_tasa()["origen"], "BCV")

    def test_la_manual_reemplaza_a_la_automatica_de_ese_dia(self):
        """RF-24: y la automática no la vuelve a pisar."""
        admin = self.como("equipo@example.com")
        self.fuente.return_value = del_bcv(
            fechaActualizacion=f"{timezone.localdate()}T00:00:00-04:00"
        )
        self.assertEqual(self.client.get("/tasa").json()["origen"], "BCV")
        automatica = admin.get("/administracion/tasas").json()[0]
        self.assertEqual((automatica["origen"], automatica["persona"]), ("BCV", None))

        datos = {"valor_bs": "960"}
        respuesta = admin.post("/administracion/tasas", datos, content_type="application/json")
        self.assertEqual(respuesta.status_code, 200)
        self.assertEqual(respuesta.json()["persona"], "Equipo Sabor Express")
        vigente = self.client.get("/tasa").json()
        self.assertEqual((vigente["valor_bs"], vigente["origen"]), ("960.00", "MANUAL"))
        self.assertEqual(self.fuente.call_count, 1)

    def test_la_base_exige_que_el_origen_cuadre(self):
        """RNF-08: una manual sin persona, o una automática con ella, no entran."""
        persona = Usuario.objects.get(correo="equipo@example.com")
        for origen, quien in (("MANUAL", None), ("BCV", persona), ("OTRO", persona)):
            with self.subTest(origen), self.assertRaises(IntegrityError), transaction.atomic():
                TasaCambio.objects.create(
                    fecha=date(2027, 1, 9), valor_bs=900, origen=origen, registrada_por=quien
                )


class SinEsperarTest(SimpleTestCase):
    def test_si_la_fuente_tarda_la_persona_sigue_y_la_respuesta_no_se_pierde(self):
        contesta = Event()
        buscador = Buscador()
        hoy = date(2027, 1, 2)

        def lenta():
            contesta.wait(10)
            return del_bcv()

        with patch.object(tasa, "leer_fuente", side_effect=lenta) as fuente:
            with patch.object(tasa, "ESPERA", 0.05):
                self.assertIsNone(buscador.buscar(hoy))
            self.assertIsNone(buscador.buscar(hoy))  # La siguiente ya no espera nada.
            contesta.set()
            buscador.pregunta.result(10)
            self.assertEqual(buscador.buscar(hoy), Decimal("950.65"))
            self.assertEqual(fuente.call_count, 1)


class VisitasJuntasTest(TransactionTestCase):
    def test_varias_a_la_vez_dejan_una_sola_tasa(self):
        juntas = Barrier(4)
        vistas = []

        def visita():
            try:
                juntas.wait(10)
                vistas.append(tasa.tasa_vigente())
            finally:
                connection.close()

        hoy = f"{timezone.localdate()}T00:00:00-04:00"
        with (
            patch.object(tasa, "buscador", Buscador()),
            patch.object(tasa, "leer_fuente", side_effect=lambda: del_bcv(fechaActualizacion=hoy)),
        ):
            visitas = [Thread(target=visita) for _ in range(4)]
            for hilo in visitas:
                hilo.start()
            for hilo in visitas:
                hilo.join(20)
        self.assertEqual(len({una.pk for una in vistas}), 1)
        self.assertEqual(len(vistas), 4)
        self.assertEqual(TasaCambio.objects.count(), 1)
