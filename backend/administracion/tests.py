from decimal import Decimal
from importlib import import_module
from io import StringIO

from django.apps import apps
from django.core.management import call_command
from django.test import TestCase

from recetas.models import Ingrediente, Receta
from resenas.models import Resena, Visita
from restaurantes.models import (
    Categoria,
    EstadoRestaurante,
    Producto,
    Restaurante,
    RestauranteCategoria,
)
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


class PonerAlDiaLasCategoriasTest(TestCase):
    """La base publicada ya tiene datos: sus categorías nuevas llegan con una migración."""

    NUEVAS = ("Desayunos", "Platos fuertes", "Sopas", "Para picar", "Dulces")

    def migrar(self):
        import_module("restaurantes.migrations.0002_categorias_como_en_recetas").agregar(apps, None)

    def tipos(self):
        filas = RestauranteCategoria.objects.values_list("restaurante__nombre", "categoria__nombre")
        return sorted(filas)

    def test_deja_la_base_igual_que_la_demo_y_repetirla_no_duplica(self):
        call_command("cargar_demo", stdout=StringIO())
        demo = self.tipos()
        RestauranteCategoria.objects.filter(categoria__nombre__in=self.NUEVAS).delete()
        Categoria.objects.filter(nombre__in=self.NUEVAS).delete()
        Producto.objects.filter(nombre="Quesillo").delete()
        for vez in ("primera", "segunda"):
            with self.subTest(vez=vez):
                self.migrar()
                self.assertEqual(self.tipos(), demo)
                self.assertEqual(Categoria.objects.count(), 10)
                postre = Producto.objects.get(nombre="Quesillo")
                self.assertEqual(postre.restaurante.nombre, "El Fogón de la Abuela")

    def test_no_dice_que_un_local_vende_lo_que_ya_no_esta_en_su_menu(self):
        call_command("cargar_demo", stdout=StringIO())
        budare = Restaurante.objects.get(nombre="El Budare")
        RestauranteCategoria.objects.filter(restaurante=budare).delete()
        budare.productos.filter(nombre__startswith="Desayuno").delete()
        self.migrar()
        self.assertEqual([tipo.nombre for tipo in budare.categorias.all()], ["Platos fuertes"])

    def test_en_una_base_vacia_no_hace_nada(self):
        self.migrar()
        self.assertFalse(Categoria.objects.exists())
