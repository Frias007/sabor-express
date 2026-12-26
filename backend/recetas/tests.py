from django.db import IntegrityError, transaction
from django.test import TestCase

from usuarios.models import Region, Usuario

from .models import Ingrediente, Receta, RecetaIngrediente, Unidad, ValoracionReceta


class ReglasDeRecetasTest(TestCase):
    @classmethod
    def setUpTestData(cls):
        region = Region.objects.create(estado="Barinas", saludo="¡Épale, llanero!")
        cls.maria = Usuario.objects.create_user("maria@example.com", nombre="María", region=region)
        cls.tortilla = Receta.objects.create(
            nombre="Tortilla de plátano", preparacion="Fríe y bate.", porciones=2, autor=cls.maria
        )
        cls.platano = Ingrediente.objects.create(nombre="Plátano")

    def rechaza(self, accion):
        with self.assertRaises(IntegrityError), transaction.atomic():
            accion()

    def test_las_estrellas_van_de_1_a_5_y_una_por_persona(self):
        """RNF-08."""

        def valorar(estrellas):
            return ValoracionReceta.objects.create(
                receta=self.tortilla, usuario=self.maria, estrellas=estrellas
            )

        self.rechaza(lambda: valorar(0))
        self.rechaza(lambda: valorar(6))
        valorar(5)
        self.rechaza(lambda: valorar(4))

    def test_un_ingrediente_va_una_vez_y_con_cantidad(self):
        def agregar(cantidad):
            return RecetaIngrediente.objects.create(
                receta=self.tortilla,
                ingrediente=self.platano,
                cantidad=cantidad,
                unidad=Unidad.UNIDADES,
            )

        self.rechaza(lambda: agregar(0))
        agregar(2)
        self.rechaza(lambda: agregar(3))

    def test_el_nombre_del_ingrediente_no_se_repite(self):
        self.rechaza(lambda: Ingrediente.objects.create(nombre="Plátano"))

    def test_la_version_recuerda_su_origen_y_sobrevive_sin_el(self):
        """RF-18: la versión es una copia aparte."""
        version = Receta.objects.create(
            nombre="Tortilla con queso",
            preparacion="Con queso.",
            porciones=2,
            autor=self.maria,
            receta_origen=self.tortilla,
        )
        self.assertEqual(list(self.tortilla.versiones.all()), [version])
        self.tortilla.delete()
        version.refresh_from_db()
        self.assertIsNone(version.receta_origen)
