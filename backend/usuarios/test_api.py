"""Pruebas de la cuenta, la sesión y los favoritos."""

from unittest.mock import patch

from django.core.cache import cache
from django.test import Client
from rest_framework.authtoken.models import Token

from restaurantes.models import EstadoRestaurante, Restaurante
from restaurantes.test_api import ConDemo

from .intentos import ESPERA, FALLOS_POR_CONEXION, FALLOS_POR_CORREO
from .models import Region, Rol, Usuario

CLAVE = "arepa con queso"


class ConCuenta(ConDemo):
    def setUp(self):
        cache.clear()
        self.barinas = Region.objects.get(estado="Barinas")

    def enviar(self, direccion, conexion=None, **datos):
        cabeceras = {"cf-connecting-ip": conexion} if conexion else {}
        return self.client.post(
            direccion, datos, content_type="application/json", headers=cabeceras
        )

    def registrar(self, **cambios):
        datos = {
            "nombre": "Ana Rojas",
            "correo": "ana@example.com",
            "clave": CLAVE,
            "region_id": self.barinas.pk,
        }
        return self.enviar("/cuentas", **{**datos, **cambios})

    def entrar(self, clave=CLAVE, correo="ana@example.com", conexion=None):
        return self.enviar("/sesion", conexion, correo=correo, clave=clave)

    def con(self, respuesta):
        """El navegador que guardó el token de esa respuesta."""
        return Client(headers={"authorization": f"Token {respuesta.json()['token']}"})


class SaludoTest(ConDemo):
    """RF-25."""

    def test_sin_cuenta_es_el_de_barinas(self):
        saludo = self.client.get("/saludo").json()
        self.assertEqual((saludo["estado"], saludo["saludo"]), ("Barinas", "¡Épale, llanero!"))

    def test_con_la_sesion_es_el_de_su_region(self):
        saludo = self.como("daniela@example.com").get("/saludo").json()
        self.assertEqual((saludo["estado"], saludo["saludo"]), ("Lara", "¡Hola, guaro!"))

    def test_no_se_rompe_si_no_esta_barinas(self):
        Region.objects.filter(estado="Barinas").update(estado="Otro")
        self.assertEqual(self.client.get("/saludo").json()["estado"], "Otro")


class RegistrarseTest(ConCuenta):
    """RF-10."""

    def test_crea_la_cuenta_y_deja_la_sesion_iniciada(self):
        respuesta = self.registrar(correo=" Ana@Example.com ", nombre=" Ana   Rojas ")
        self.assertEqual(respuesta.status_code, 201)
        usuario = respuesta.json()["usuario"]
        self.assertEqual((usuario["nombre"], usuario["correo"]), ("Ana Rojas", "ana@example.com"))
        self.assertEqual(usuario["region"]["saludo"], "¡Épale, llanero!")
        self.assertEqual(self.con(respuesta).get("/sesion").json(), usuario)

    def test_la_clave_no_se_responde_ni_se_guarda_como_texto(self):
        """RNF-06."""
        respuesta = self.registrar()
        ana = Usuario.objects.get(correo="ana@example.com")
        self.assertNotIn(CLAVE, ana.password)
        self.assertNotContains(respuesta, CLAVE, status_code=201)
        self.assertNotContains(respuesta, ana.password, status_code=201)

    def test_nadie_se_registra_como_administrador(self):
        """RNF-06: aunque lo envíe a mano, el rol no se toma en cuenta."""
        self.assertEqual(self.registrar(rol="ADMINISTRADOR").json()["usuario"]["rol"], Rol.USUARIO)

    def test_dice_que_corregir(self):
        """RNF-08."""
        vacio = self.enviar("/cuentas")
        self.assertEqual(vacio.status_code, 400)
        self.assertEqual(
            vacio.json(),
            {
                "nombre": ["Escribe tu nombre."],
                "correo": ["Escribe tu correo."],
                "clave": ["Escribe tu contraseña."],
                "region_id": ["Elige tu estado."],
            },
        )
        malo = self.registrar(correo="ana", clave="corta", region_id=0).json()
        self.assertEqual(malo["correo"], ["Revisa el correo: debe verse como nombre@correo.com."])
        self.assertEqual(malo["clave"], ["La contraseña lleva 8 caracteres o más."])
        self.assertEqual(malo["region_id"], ["Elige tu estado."])

    def test_un_correo_no_se_repite(self):
        respuesta = self.registrar(correo="MARIA@example.com")
        self.assertEqual(respuesta.status_code, 400)
        self.assertEqual(
            respuesta.json(), {"correo": ["Ya hay una cuenta con ese correo. Inicia sesión."]}
        )

    def test_los_estados_para_elegir(self):
        regiones = self.client.get("/regiones").json()
        self.assertEqual(len(regiones), 7)
        self.assertEqual(regiones[0]["estado"], "Barinas")


class SesionTest(ConCuenta):
    """RF-10 y ficha 0005."""

    def setUp(self):
        super().setUp()
        self.registro = self.registrar()

    def test_entra_con_su_correo_y_su_clave(self):
        respuesta = self.entrar(correo="ANA@example.com")
        self.assertEqual(respuesta.status_code, 200)
        self.assertEqual(self.con(respuesta).get("/sesion").json()["nombre"], "Ana Rojas")

    def test_no_dice_si_fallo_el_correo_o_la_clave(self):
        mala_clave = self.entrar("otra clave")
        no_existe = self.entrar(correo="nadie@example.com")
        de_ejemplo = self.entrar(correo="maria@example.com")  # Sin contraseña: no entra nadie.
        for respuesta in (mala_clave, no_existe, de_ejemplo):
            self.assertEqual(respuesta.status_code, 400)
            self.assertEqual(
                respuesta.json(), {"detail": "El correo o la contraseña no coinciden."}
            )

    def test_al_cerrar_sesion_el_token_se_borra(self):
        ana = self.con(self.registro)
        self.assertEqual(ana.delete("/sesion").status_code, 204)
        self.assertFalse(Token.objects.filter(user__correo="ana@example.com").exists())
        # Quien haya copiado el token viejo se queda afuera.
        respuesta = ana.get("/sesion")
        self.assertEqual(respuesta.status_code, 401)
        self.assertEqual(
            respuesta.json(), {"detail": "Tu sesión se cerró. Inicia sesión otra vez."}
        )

    def test_al_entrar_de_nuevo_el_token_es_otro(self):
        self.con(self.registro).delete("/sesion")
        self.assertNotEqual(self.entrar().json()["token"], self.registro.json()["token"])

    def test_con_un_token_viejo_tambien_se_puede_entrar(self):
        self.con(self.registro).delete("/sesion")
        viejo = {"authorization": f"Token {self.registro.json()['token']}"}
        respuesta = self.client.post(
            "/sesion",
            {"correo": "ana@example.com", "clave": CLAVE},
            content_type="application/json",
            headers=viejo,
        )
        self.assertEqual(respuesta.status_code, 200)

    def test_sin_sesion_no_hay_cuenta_que_mostrar(self):
        for pedir in (self.client.get, self.client.delete):
            respuesta = pedir("/sesion")
            self.assertEqual(respuesta.status_code, 401)
            self.assertEqual(respuesta.json(), {"detail": "Inicia sesión para continuar."})


class LimiteDeIntentosTest(ConCuenta):
    """Pedido de Jhonny: frenar a quien pruebe contraseñas al azar."""

    def setUp(self):
        super().setUp()
        self.registrar()

    def fallar(self, veces, **datos):
        with patch("usuarios.vistas.authenticate", return_value=None):  # Sin esperar el hash.
            return [self.entrar("mala", **datos).status_code for _ in range(veces)]

    def test_al_sexto_intento_no_entra_ni_con_la_clave_correcta(self):
        self.assertEqual(self.fallar(FALLOS_POR_CORREO), [400] * FALLOS_POR_CORREO)
        respuesta = self.entrar()
        self.assertEqual(respuesta.status_code, 429)
        self.assertEqual(
            respuesta.json(),
            {"detail": "Demasiados intentos. Espera 15 minutos y vuelve a probar."},
        )

    def test_a_los_15_minutos_puede_volver_a_probar(self):
        with patch("django.core.cache.backends.locmem.time.time") as reloj:
            reloj.return_value = 1_000_000
            with patch("django.core.cache.backends.base.time.time", reloj):
                self.fallar(FALLOS_POR_CORREO + 1)
                reloj.return_value += ESPERA - 1
                self.assertEqual(self.entrar().status_code, 429)
                reloj.return_value += 1
                self.assertEqual(self.entrar().status_code, 200)

    def test_al_acertar_la_cuenta_vuelve_a_cero(self):
        self.fallar(FALLOS_POR_CORREO - 1)
        self.assertEqual(self.entrar().status_code, 200)
        self.assertEqual(self.fallar(FALLOS_POR_CORREO), [400] * FALLOS_POR_CORREO)

    def test_cambiar_las_mayusculas_o_la_conexion_no_ayuda(self):
        for numero in range(FALLOS_POR_CORREO):
            self.fallar(1, correo="Ana@Example.com ", conexion=f"203.0.113.{numero}")
        self.assertEqual(self.entrar(conexion="203.0.113.99").status_code, 429)

    def test_a_las_demas_personas_no_les_afecta(self):
        self.registrar(correo="luis@example.com")
        self.fallar(FALLOS_POR_CORREO + 1)
        self.assertEqual(self.entrar(correo="luis@example.com").status_code, 200)

    def test_una_conexion_no_puede_probar_con_muchos_correos(self):
        misma = {"conexion": "203.0.113.7"}
        for numero in range(FALLOS_POR_CONEXION):
            self.fallar(1, correo=f"persona{numero}@example.com", **misma)
        self.assertEqual(self.entrar(**misma).status_code, 429)
        self.assertEqual(self.entrar(conexion="203.0.113.8").status_code, 200)

    def test_en_un_salon_pueden_entrar_muchas_personas_por_la_misma_conexion(self):
        ana = Usuario.objects.get(correo="ana@example.com")
        with patch("usuarios.vistas.authenticate", return_value=ana):
            for _ in range(FALLOS_POR_CONEXION + 5):
                self.assertEqual(self.entrar(conexion="203.0.113.7").status_code, 200)

    def test_quien_ya_tenia_la_sesion_abierta_la_conserva(self):
        ana = self.con(self.entrar())
        self.fallar(FALLOS_POR_CORREO + 1)
        self.assertEqual(ana.get("/sesion").status_code, 200)


class FavoritosTest(ConDemo):
    """RF-14."""

    def setUp(self):
        self.maria = self.como("maria@example.com")
        self.budare = Restaurante.objects.get(nombre="El Budare")

    def nombres(self):
        return [local["nombre"] for local in self.maria.get("/favoritos").json()]

    def test_sin_sesion_no_hay_favoritos(self):
        self.assertEqual(self.client.get("/favoritos").status_code, 401)
        self.assertEqual(self.client.put(f"/favoritos/{self.budare.pk}").status_code, 401)
        self.assertFalse(self.pedir(f"/restaurantes/{self.budare.pk}").json()["es_favorito"])

    def test_guardar_y_quitar(self):
        self.assertEqual(self.nombres(), ["El Fogón de la Abuela"])
        direccion = f"/favoritos/{self.budare.pk}"
        for _ in range(2):  # Repetirlo no cambia nada.
            self.assertEqual(self.maria.put(direccion).status_code, 204)
        self.assertCountEqual(self.nombres(), ["El Fogón de la Abuela", "El Budare"])
        self.assertTrue(self.maria.get(f"/restaurantes/{self.budare.pk}").json()["es_favorito"])
        for _ in range(2):
            self.assertEqual(self.maria.delete(direccion).status_code, 204)
        self.assertEqual(self.nombres(), ["El Fogón de la Abuela"])

    def test_cada_quien_ve_los_suyos(self):
        self.maria.put(f"/favoritos/{self.budare.pk}")
        self.assertEqual(self.como("rosa@example.com").get("/favoritos").json(), [])

    def test_trae_la_misma_tarjeta_de_la_busqueda(self):
        """Con sus estrellas y la distancia bien contadas."""
        guardado = self.maria.get("/favoritos").json()[0]
        buscado = self.buscar(q=guardado["nombre"])[0]
        for dato in ("valoracion", "total_resenas", "distancia_km", "precio_promedio"):
            self.assertEqual(guardado[dato], buscado[dato])

    def test_solo_se_guardan_y_se_ven_los_activos(self):
        """RN-06."""
        self.assertEqual(self.maria.put("/favoritos/0").status_code, 404)
        Restaurante.objects.update(estado=EstadoRestaurante.SUSPENDIDO)
        self.assertEqual(self.nombres(), [])
        self.assertEqual(self.maria.put(f"/favoritos/{self.budare.pk}").status_code, 404)
