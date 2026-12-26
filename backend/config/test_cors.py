"""CORS: qué páginas web pueden usar la API desde el navegador de una persona."""

from django.test import TestCase

NUESTRA = "https://sabor-express-barinas.netlify.app"
VISTA_PREVIA = "https://deploy-preview-6--sabor-express-barinas.netlify.app"


class CorsTest(TestCase):
    def permiso(self, origen, metodo="get", **datos):
        respuesta = getattr(self.client, metodo)("/categorias", headers={"origin": origen, **datos})
        return respuesta.headers.get("Access-Control-Allow-Origin")

    def test_entra_la_app_y_sus_vistas_previas(self):
        for origen in (NUESTRA, VISTA_PREVIA):
            with self.subTest(origen=origen):
                self.assertEqual(self.permiso(origen), origen)

    def test_nadie_mas_entra(self):
        for origen in (
            "https://otra-pagina.com",
            "https://otro-proyecto.netlify.app",
            "http://sabor-express-barinas.netlify.app",
            "https://falsa-sabor-express-barinas.netlify.app",
            "https://deploy-preview-6--otro-proyecto.netlify.app",
            "https://deploy-preview-x--sabor-express-barinas.netlify.app",
            "https://una-rama--sabor-express-barinas.netlify.app",
            f"{NUESTRA}.otra-pagina.com",
            f"{VISTA_PREVIA}.otra-pagina.com",
            "https://sabor-express-barinasXnetlify.app",
            "http://localhost:5173",
            "null",
        ):
            with self.subTest(origen=origen):
                self.assertIsNone(self.permiso(origen))

    def test_la_pregunta_previa_del_navegador(self):
        """Antes de un pedido con datos o con sesión, el navegador pregunta si puede."""
        pregunta = {"access-control-request-method": "POST"}
        self.assertEqual(self.permiso(NUESTRA, "options", **pregunta), NUESTRA)
        self.assertIsNone(self.permiso("https://otra-pagina.com", "options", **pregunta))

    def test_tambien_los_errores_llevan_el_permiso(self):
        """Sin él, React no podría leer qué salió mal."""
        respuesta = self.client.get("/restaurantes/0", headers={"origin": NUESTRA})
        self.assertEqual(respuesta.status_code, 404)
        self.assertEqual(respuesta.headers["Access-Control-Allow-Origin"], NUESTRA)

    def test_no_se_aceptan_cookies_de_otra_pagina(self):
        respuesta = self.client.get("/categorias", headers={"origin": NUESTRA})
        self.assertNotIn("Access-Control-Allow-Credentials", respuesta.headers)
