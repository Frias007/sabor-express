from restaurantes.models import Restaurante
from restaurantes.test_api import ConDemo


class VerResenasTest(ConDemo):
    """RF-07."""

    def resenas(self, nombre):
        id = Restaurante.objects.get(nombre=nombre).pk
        return self.client.get(f"/restaurantes/{id}/resenas")

    def test_van_de_la_mas_nueva_a_la_mas_vieja_sin_la_oculta(self):
        """RN-04: La Llanera tiene cinco reseñas y una está oculta."""
        resenas = self.resenas("Pizzería La Llanera").json()
        self.assertEqual(len(resenas), 4)
        fechas = [resena["fecha"] for resena in resenas]
        self.assertEqual(fechas, sorted(fechas, reverse=True))

    def test_trae_el_autor_el_sello_y_la_respuesta(self):
        primera, segunda = self.resenas("Pizzería La Llanera").json()[:2]
        self.assertEqual((primera["autor"], primera["estrellas"]), ("José Gregorio M.", 5))
        self.assertTrue(primera["visita_verificada"])
        self.assertIn("¡Gracias, José Gregorio!", primera["respuesta"]["texto"])
        self.assertIsNone(segunda["respuesta"])

    def test_no_muestra_el_correo_de_nadie(self):
        self.assertNotContains(self.resenas("Pizzería La Llanera"), "@")

    def test_un_local_sin_resenas_responde_una_lista_vacia(self):
        self.assertEqual(self.resenas("El Budare").json(), [])

    def test_hace_dos_consultas_sin_importar_cuantas_sean(self):
        with self.assertNumQueries(3):  # La primera es la de esta prueba, para buscar el id.
            self.resenas("Pizzería La Llanera")
