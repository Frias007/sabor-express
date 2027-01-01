from datetime import UTC, date, datetime, time
from decimal import Decimal

from django.contrib.gis.db.models.functions import Distance
from django.contrib.gis.geos import Point
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.db.models import ProtectedError
from django.test import SimpleTestCase, TestCase
from django.utils import timezone

from usuarios.models import Favorito, Region, Usuario

from .models import (
    Categoria,
    Dia,
    EstadoReclamo,
    EstadoRestaurante,
    HorarioRestaurante,
    Producto,
    ReclamoRestaurante,
    Restaurante,
    TasaCambio,
)


def crear_restaurante(**datos):
    return Restaurante.objects.create(
        **{
            "nombre": "Pizzería La Llanera",
            "descripcion": "Pizzas a la leña.",
            "direccion": "Av. 23 de Enero",
            "ubicacion": Point(-70.2203, 8.6129, srid=4326),
            "telefono": "+58 273-0000015",
            **datos,
        }
    )


class HorarioTest(SimpleTestCase):
    """El 21 de diciembre de 2026 es lunes."""

    def abierto(self, turno, dia, hora):
        momento = datetime.combine(date(2026, 12, dia), time.fromisoformat(hora))
        return turno.incluye(timezone.make_aware(momento))

    def turno(self, dia, abre, cierra):
        return HorarioRestaurante(
            dia=dia, abre=time.fromisoformat(abre), cierra=time.fromisoformat(cierra)
        )

    def test_turno_de_un_solo_dia(self):
        lunes = self.turno(Dia.LUNES, "11:00", "15:00")
        self.assertFalse(self.abierto(lunes, 21, "10:59"))
        self.assertTrue(self.abierto(lunes, 21, "11:00"))
        self.assertTrue(self.abierto(lunes, 21, "14:59"))
        self.assertFalse(self.abierto(lunes, 21, "15:00"))
        self.assertFalse(self.abierto(lunes, 22, "12:00"))

    def test_cierra_despues_de_medianoche(self):
        viernes = self.turno(Dia.VIERNES, "18:00", "02:00")
        self.assertTrue(self.abierto(viernes, 25, "23:59"))
        self.assertTrue(self.abierto(viernes, 26, "01:59"))
        self.assertFalse(self.abierto(viernes, 26, "02:00"))
        # La madrugada del viernes pertenece al turno del jueves, no a este.
        self.assertFalse(self.abierto(viernes, 25, "01:00"))

    def test_del_domingo_al_lunes(self):
        domingo = self.turno(Dia.DOMINGO, "20:00", "01:00")
        self.assertTrue(self.abierto(domingo, 27, "20:00"))
        self.assertTrue(self.abierto(domingo, 28, "00:30"))
        self.assertFalse(self.abierto(domingo, 28, "01:00"))

    def test_las_24_horas(self):
        martes = self.turno(Dia.MARTES, "00:00", "00:00")
        self.assertTrue(self.abierto(martes, 22, "00:00"))
        self.assertTrue(self.abierto(martes, 22, "23:59"))
        self.assertFalse(self.abierto(martes, 23, "00:00"))

    def test_vale_la_hora_de_barinas(self):
        """Aunque el servidor esté en otra zona: las 23:30 UTC son las 19:30 en Barinas."""
        lunes = self.turno(Dia.LUNES, "19:00", "20:00")
        self.assertTrue(lunes.incluye(datetime(2026, 12, 21, 23, 30, tzinfo=UTC)))


class ReglasDeRestaurantesTest(TestCase):
    @classmethod
    def setUpTestData(cls):
        region = Region.objects.create(estado="Barinas", saludo="¡Épale, llanero!")
        cls.luna = Usuario.objects.create_user("luna@example.com", nombre="Luna", region=region)
        cls.jefa = Usuario.objects.create_superuser(
            "jefa@example.com", nombre="Jefa", region=region
        )
        cls.local = crear_restaurante()

    def rechaza(self, accion):
        """La base misma dice que no, aunque alguien se salte las revisiones de Django."""
        with self.assertRaises(IntegrityError), transaction.atomic():
            accion()

    def test_nace_pendiente_y_sin_dueno(self):
        """RN-06."""
        self.assertEqual(self.local.estado, EstadoRestaurante.PENDIENTE)
        self.assertIsNone(self.local.dueno)

    def test_el_estado_debe_existir(self):
        self.rechaza(lambda: crear_restaurante(estado="CERRADO"))

    def test_el_precio_no_puede_ser_negativo(self):
        """RNF-08."""
        plato = Producto(restaurante=self.local, nombre="Pizza", precio_usd=Decimal("-0.01"))
        with self.assertRaisesMessage(ValidationError, "El precio no puede ser negativo."):
            plato.full_clean()
        self.rechaza(plato.save)

    def test_la_tasa_es_positiva_y_una_por_dia(self):
        def registrar(valor):
            return TasaCambio.objects.create(
                fecha=date(2026, 12, 26),
                valor_bs=valor,
                origen="MANUAL",
                registrada_por=self.jefa,
            )

        self.rechaza(lambda: registrar(0))
        registrar(500)
        self.rechaza(lambda: registrar(510))

    def test_el_dia_va_de_lunes_a_domingo(self):
        self.rechaza(lambda: self.local.horarios.create(dia=7, abre=time(8), cierra=time(12)))

    def test_dos_fotos_no_comparten_el_orden(self):
        self.local.fotos.create(url="https://example.com/1.jpg", orden=1)
        self.rechaza(lambda: self.local.fotos.create(url="https://example.com/2.jpg", orden=1))

    def test_reclamar_no_cambia_el_dueno_y_no_se_repite(self):
        """RF-19: quien reclama no recibe permiso hasta que el administrador apruebe."""

        def reclamar():
            return ReclamoRestaurante.objects.create(
                restaurante=self.local, usuario=self.luna, mensaje="Es mío."
            )

        reclamo = reclamar()
        self.local.refresh_from_db()
        self.assertEqual(reclamo.estado, EstadoReclamo.PENDIENTE)
        self.assertIsNone(self.local.dueno)
        self.rechaza(reclamar)

        reclamo.estado = EstadoReclamo.RECHAZADO
        self.rechaza(reclamo.save)  # Falta decir quién lo revisó.
        reclamo.revisado_por = self.jefa
        reclamo.save()
        reclamar()  # Rechazado el primero, puede volver a pedirlo.

    def test_una_categoria_en_uso_no_se_borra(self):
        pizzas = Categoria.objects.create(nombre="Pizzas")
        self.local.categorias.add(pizzas)
        self.assertEqual(list(pizzas.restaurantes.all()), [self.local])
        with self.assertRaises(ProtectedError):
            pizzas.delete()

    def test_favorito_no_se_repite(self):
        """RF-14: la clave es la pareja persona y restaurante."""
        Favorito.objects.create(usuario=self.luna, restaurante=self.local)
        self.assertEqual(list(self.luna.favoritos.all()), [self.local])
        self.rechaza(lambda: Favorito.objects.create(usuario=self.luna, restaurante=self.local))

    def test_la_base_mide_la_distancia_en_metros(self):
        """RF-08: de la Plaza Bolívar de Barinas a la Av. 23 de Enero hay menos de 3 km."""
        plaza = Point(-70.2075, 8.6226, srid=4326)
        local = Restaurante.objects.annotate(distancia=Distance("ubicacion", plaza)).get()
        self.assertAlmostEqual(local.distancia.km, 1.77, delta=0.01)
