from io import StringIO
from unittest.mock import patch

from django.core.management import call_command
from django.db import OperationalError
from django.test import TestCase


class SaludTest(TestCase):
    def test_con_la_base_conectada(self):
        call_command("cargar_demo", stdout=StringIO())
        respuesta = self.client.get("/salud")
        self.assertEqual(respuesta.status_code, 200)
        datos = respuesta.json()
        self.assertEqual(datos["base_de_datos"], "conectada")
        # Son 9 en la demo, pero el pendiente de aprobar no se cuenta (RN-06).
        self.assertEqual(datos["restaurantes_activos"], 8)
        self.assertTrue(datos["postgis"])

    def test_dice_si_la_clave_de_las_fotos_tiene_la_forma_correcta(self):
        """Se puede revisar desde el teléfono, sin mostrar la clave."""
        casos = {
            "cloudinary://123:abc-D_e@sabor": True,
            "": False,
            "CLOUDINARY_URL=cloudinary://123:abc@sabor": False,
            "cloudinary://<your_api_key>:<your_api_secret>@sabor": False,
        }
        for clave, sirve in casos.items():
            with self.subTest(clave=clave), patch.dict("os.environ", CLOUDINARY_URL=clave):
                respuesta = self.client.get("/salud")
                self.assertEqual(respuesta.json()["fotos"] == "clave lista", sirve)
                self.assertNotContains(respuesta, "abc")

    def test_sin_conexion_avisa_y_no_muestra_el_detalle(self):
        falla = OperationalError("no se pudo conectar a servidor-secreto")
        with (
            patch("config.vistas.connection.cursor", side_effect=falla),
            self.assertLogs("config.vistas", "ERROR"),
        ):
            respuesta = self.client.get("/salud")
        self.assertEqual(respuesta.status_code, 503)
        self.assertEqual(respuesta.json()["base_de_datos"], "sin conexión")
        self.assertNotContains(respuesta, "servidor-secreto", status_code=503)

    def test_solo_se_puede_consultar(self):
        self.assertEqual(self.client.post("/salud").status_code, 405)
