from decimal import Decimal

from django.db import IntegrityError, transaction
from django.test import SimpleTestCase, TestCase

from restaurantes.tests import crear_restaurante
from usuarios.models import Region, Usuario

from .models import EstadoResena, Reporte, Resena, Respuesta
from .valoracion import promedio_bayesiano


class PromedioBayesianoTest(SimpleTestCase):
    def test_una_resena_de_5_no_supera_a_cien_de_4_7(self):
        una = promedio_bayesiano(5, 1)
        cien = promedio_bayesiano(470, 100)
        self.assertEqual((una, cien), (Decimal("4.09"), Decimal("4.64")))

    def test_sin_opiniones_queda_en_el_punto_de_partida(self):
        self.assertEqual(promedio_bayesiano(0, 0), 4)


class ReglasDeResenasTest(TestCase):
    @classmethod
    def setUpTestData(cls):
        region = Region.objects.create(estado="Barinas", saludo="¡Épale, llanero!")
        cls.maria = Usuario.objects.create_user("maria@example.com", nombre="María", region=region)
        cls.local = crear_restaurante()

    def opinar(self, estrellas=5, **datos):
        return Resena.objects.create(
            usuario=self.maria,
            restaurante=self.local,
            estrellas=estrellas,
            comentario="¡Buenísima!",
            **datos,
        )

    def rechaza(self, accion):
        with self.assertRaises(IntegrityError), transaction.atomic():
            accion()

    def test_las_estrellas_van_de_1_a_5(self):
        """RNF-08."""
        self.rechaza(lambda: self.opinar(0))
        self.rechaza(lambda: self.opinar(6))
        self.assertEqual(self.opinar(1).estrellas, 1)

    def test_sale_publicada_y_sin_verificar(self):
        """Figura 16 y RN-02."""
        resena = self.opinar()
        self.assertEqual(resena.estado, EstadoResena.PUBLICADA)
        self.assertFalse(resena.visita_verificada)

    def test_una_resena_por_persona_y_local(self):
        self.opinar()
        self.rechaza(self.opinar)

    def test_una_sola_respuesta_por_resena(self):
        """RF-21."""
        resena = self.opinar()
        Respuesta.objects.create(resena=resena, texto="¡Gracias!")
        self.rechaza(lambda: Respuesta.objects.create(resena=resena, texto="¡Vuelvan!"))

    def test_no_se_reporta_dos_veces_lo_mismo_mientras_se_revisa(self):
        def reportar():
            return Reporte.objects.create(
                resena=resena, usuario=self.maria, motivo="Es falsa", atendido=False
            )

        resena = self.opinar()
        reporte = reportar()
        self.rechaza(reportar)
        reporte.atendido = True
        reporte.save()
        reportar()
