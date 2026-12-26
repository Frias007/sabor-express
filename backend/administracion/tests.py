from decimal import Decimal
from io import StringIO

from django.core.management import call_command
from django.test import TestCase

from recetas.models import Ingrediente, Receta
from resenas.models import Resena, Visita
from restaurantes.models import EstadoRestaurante, Producto, Restaurante
from usuarios.models import Usuario

LOCALES_REALES = [
    "El Budare",
    "La Cachamita Dorada",
    "La Cascada",
    "Ahumados Restaurant",
    "El Pollo Dorado",
]


class CargarDemoTest(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("cargar_demo", stdout=StringIO())

    def test_cuantos_hay(self):
        self.assertEqual(Restaurante.objects.filter(estado=EstadoRestaurante.ACTIVO).count(), 8)
        self.assertEqual(Restaurante.objects.filter(estado=EstadoRestaurante.PENDIENTE).count(), 1)
        self.assertEqual(Receta.objects.count(), 11)

    def test_los_locales_reales_no_tienen_opiniones_inventadas_ni_dueno(self):
        reales = Restaurante.objects.filter(nombre__in=LOCALES_REALES)
        self.assertEqual(reales.count(), 5)
        self.assertEqual(Producto.objects.filter(restaurante__in=reales).count(), 50)
        for local in reales:
            with self.subTest(local=local.nombre):
                self.assertIsNone(local.dueno)
                self.assertFalse(local.resenas.exists())
                self.assertFalse(local.visitas.exists())
                self.assertFalse(local.reclamos.exists())
                self.assertTrue(local.horarios.exists())
                self.assertEqual(local.fotos.count(), 1)

    def test_cada_resena_verificada_tiene_su_visita(self):
        """RN-02."""
        for resena in Resena.objects.all():
            visita = Visita.objects.filter(
                usuario=resena.usuario, restaurante=resena.restaurante, confirmada=True
            )
            self.assertEqual(resena.visita_verificada, visita.exists(), resena)

    def test_los_basicos_son_sal_agua_y_aceite(self):
        """RN-07."""
        basicos = Ingrediente.objects.filter(es_basico=True).values_list("nombre", flat=True)
        self.assertEqual(set(basicos), {"Sal", "Agua", "Aceite"})

    def test_la_version_de_maria_apunta_a_la_original(self):
        """Figura 14 y RN-05."""
        version = Receta.objects.get(nombre="Tortilla con queso")
        self.assertEqual(version.receta_origen.nombre, "Tortilla de plátano")
        self.assertEqual(version.valoracion, Decimal("4.09"))

    def test_nadie_puede_entrar_con_las_cuentas_de_ejemplo(self):
        for usuario in Usuario.objects.all():
            self.assertFalse(usuario.has_usable_password())

    def test_cargar_dos_veces_no_duplica(self):
        salida = StringIO()
        call_command("cargar_demo", stdout=salida)
        self.assertIn("No se cambió nada", salida.getvalue())
        self.assertEqual(Restaurante.objects.count(), 9)
