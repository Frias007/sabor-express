"""Pruebas del panel del dueño (RF-19 y RF-20)."""

from unittest.mock import patch

from cloudinary.exceptions import BadRequest, Error
from django.core.files.uploadedfile import SimpleUploadedFile

from resenas.models import Resena
from usuarios.models import Rol, Usuario

from .fotos import FOTOS_POR_LOCAL, PESO_MAXIMO
from .models import EstadoReclamo, EstadoRestaurante, Producto, ReclamoRestaurante, Restaurante
from .test_api import ConDemo

LOCAL = {
    "nombre": "Areperas del Llano",
    "descripcion": "Arepas a toda hora.",
    "direccion": "Av. Cuatricentenaria",
    "ubicacion": {"lat": 8.62, "lng": -70.21},
    "telefono": "0273 111 22 33",
    "ofrece_delivery": True,
}


class ConDueno(ConDemo):
    """Ramón es el dueño de la Pizzería La Llanera. María no tiene locales."""

    def setUp(self):
        self.llanera = Restaurante.objects.get(nombre="Pizzería La Llanera")
        self.budare = Restaurante.objects.get(nombre="El Budare")
        self.dueno = self.como(self.llanera.dueno.correo)
        self.maria = self.como("maria@example.com")
        self.pizzas = self.llanera.categorias.first().pk
        self.datos = {**LOCAL, "categorias": [self.pizzas]}

    def enviar(self, metodo, direccion, datos=None, quien=None):
        pedir = getattr(quien or self.dueno, metodo)
        return pedir(f"/restaurantes{direccion}", datos, content_type="application/json")

    def en_el_mio(self, metodo, parte="", datos=None, quien=None):
        return self.enviar(metodo, f"/{self.llanera.pk}{parte}", datos, quien)

    def rol(self, correo="maria@example.com"):
        return Usuario.objects.get(correo=correo).rol


class RegistrarTest(ConDueno):
    """RF-19 y RN-06."""

    def registrar(self, quien=None, **cambios):
        return self.enviar("post", "", {**self.datos, **cambios}, quien or self.maria)

    def test_queda_pendiente_y_no_se_ve(self):
        respuesta = self.registrar()
        self.assertEqual(respuesta.status_code, 201, respuesta.content)
        local = respuesta.json()
        self.assertEqual((local["estado"], local["telefono"]), ("PENDIENTE", "+58 273-1112233"))
        self.assertEqual(local["ubicacion"], LOCAL["ubicacion"])
        self.assertEqual([tipo["id"] for tipo in local["categorias"]], [self.pizzas])
        self.assertNotIn(LOCAL["nombre"], self.nombres())
        for quien in (self.client, self.maria):
            self.assertEqual(quien.get(f"/restaurantes/{local['id']}").status_code, 404)

    def test_quien_registra_pasa_a_dueno_y_lo_ve_en_su_panel(self):
        self.assertEqual(self.maria.get("/restaurantes/mios").status_code, 403)
        id = self.registrar().json()["id"]
        self.assertEqual(self.rol(), Rol.DUENO)
        panel = self.maria.get("/restaurantes/mios").json()
        self.assertEqual([local["id"] for local in panel["locales"]], [id])

    def test_no_puede_aprobarse_solo(self):
        """RNF-06: lo que mande de más no se toma en cuenta."""
        self.assertEqual(self.registrar(estado="ACTIVO", dueno=1).json()["estado"], "PENDIENTE")
        self.assertEqual(
            Restaurante.objects.get(nombre=LOCAL["nombre"]).dueno.nombre, "María Pérez"
        )

    def test_sin_sesion_o_con_la_del_administrador_no_se_puede(self):
        self.assertEqual(self.enviar("post", "", self.datos, self.client).status_code, 401)
        self.assertEqual(self.registrar(self.como("equipo@example.com")).status_code, 403)
        self.assertEqual(self.rol("equipo@example.com"), Rol.ADMINISTRADOR)

    def test_marca_todo_lo_que_falta(self):
        """RNF-08."""
        errores = self.enviar("post", "", {}, self.maria).json()
        self.assertEqual(
            set(errores),
            {"nombre", "descripcion", "direccion", "ubicacion", "telefono", "categorias"},
        )
        self.assertEqual(self.rol(), Rol.USUARIO)

    def test_rechaza_datos_que_no_valen(self):
        """RNF-08."""
        casos = {
            "nombre": [" ", "a" * 121],
            "telefono": ["123", "0273-11122334", None],
            "ubicacion": [
                None,
                "aquí",
                [],
                {"lat": 8},
                {"lat": 91, "lng": 0},
                {"lat": "nan", "lng": 0},
            ],
            "categorias": [[], [0], "pizza", None],
        }
        for dato, valores in casos.items():
            for valor in valores:
                with self.subTest(dato=dato, valor=valor):
                    respuesta = self.registrar(**{dato: valor})
                    self.assertEqual(respuesta.status_code, 400)
                    self.assertEqual(list(respuesta.json()), [dato])

    def test_el_telefono_se_ordena_igual_como_lo_escriban(self):
        for telefono in ("0273-5526335", "273 552 63 35", "+58 273-5526335", "00582735526335"):
            with self.subTest(telefono=telefono):
                self.assertEqual(
                    self.registrar(telefono=telefono).json()["telefono"], "+58 273-5526335"
                )


class ReclamarTest(ConDueno):
    """RF-19: el local ya está publicado y nadie lo ha reclamado."""

    def reclamar(self, quien=None, id=None, mensaje="Soy la encargada."):
        direccion = f"/{id or self.budare.pk}/reclamos"
        return self.enviar("post", direccion, {"mensaje": mensaje}, quien or self.maria)

    def test_queda_pendiente_y_el_local_sigue_igual(self):
        self.assertEqual(self.reclamar().json()["estado"], "PENDIENTE")
        self.budare.refresh_from_db()
        self.assertIsNone(self.budare.dueno)
        self.assertIn("El Budare", self.nombres())
        self.assertEqual(self.rol(), Rol.DUENO)

    def test_mientras_se_revisa_no_puede_editarlo(self):
        self.reclamar()
        respuesta = self.enviar("put", f"/{self.budare.pk}", self.datos, self.maria)
        self.assertEqual(respuesta.status_code, 403)
        self.assertEqual(respuesta.json(), {"detail": "Este local no es tuyo."})

    def test_no_se_repite_ni_se_reclama_uno_con_dueno(self):
        self.reclamar()
        self.assertEqual(self.reclamar().status_code, 409)
        self.assertEqual(self.reclamar(id=self.llanera.pk).status_code, 409)
        self.assertEqual(self.reclamar(id=99999).status_code, 404)
        self.assertEqual(self.reclamar(self.como("equipo@example.com")).status_code, 403)
        self.assertEqual(self.reclamar(self.client).status_code, 401)

    def test_pide_un_mensaje(self):
        self.assertIn("mensaje", self.reclamar(mensaje=" ").json())
        self.assertEqual(self.rol(), Rol.USUARIO)

    def test_el_panel_muestra_solo_el_ultimo_reclamo_de_cada_local(self):
        self.reclamar()
        admin = Usuario.objects.get(rol=Rol.ADMINISTRADOR)
        ReclamoRestaurante.objects.filter(usuario__correo="maria@example.com").update(
            estado=EstadoReclamo.RECHAZADO, revisado_por=admin
        )

        def en_el_panel():
            return [
                uno["estado"] for uno in self.maria.get("/restaurantes/mios").json()["reclamos"]
            ]

        self.assertEqual(en_el_panel(), ["RECHAZADO"])
        self.reclamar()
        self.assertEqual(en_el_panel(), ["PENDIENTE"])

    def test_la_lista_para_reclamar_trae_solo_los_publicados_sin_dueno(self):
        libres = [local["nombre"] for local in self.client.get("/restaurantes/sin-dueno").json()]
        esperados = Restaurante.objects.filter(estado="ACTIVO", dueno=None)
        self.assertEqual(set(libres), {local.nombre for local in esperados})
        self.assertIn("El Budare", libres)
        self.assertNotIn("Pizzería La Llanera", libres)


class ActualizarTest(ConDueno):
    """RF-20."""

    def test_cambia_los_datos_pero_no_el_nombre_aprobado(self):
        local = self.en_el_mio("put", datos=self.datos).json()
        self.assertEqual(local["nombre"], "Pizzería La Llanera")
        self.assertEqual((local["direccion"], local["estado"]), (LOCAL["direccion"], "ACTIVO"))
        self.assertEqual(self.perfil("Pizzería La Llanera")["direccion"], LOCAL["direccion"])

    def test_al_corregir_uno_rechazado_vuelve_a_pendiente(self):
        """Figura 15."""
        Restaurante.objects.filter(pk=self.llanera.pk).update(estado=EstadoRestaurante.RECHAZADO)
        local = self.en_el_mio("put", datos=self.datos).json()
        self.assertEqual((local["nombre"], local["estado"]), (LOCAL["nombre"], "PENDIENTE"))

    def test_uno_suspendido_sigue_suspendido(self):
        Restaurante.objects.filter(pk=self.llanera.pk).update(estado=EstadoRestaurante.SUSPENDIDO)
        self.assertEqual(self.en_el_mio("put", datos=self.datos).json()["estado"], "SUSPENDIDO")

    def test_nadie_toca_el_local_de_otro(self):
        """RNF-06: todas las direcciones que cambian un local."""
        plato = self.llanera.productos.first()
        foto = self.llanera.fotos.create(url="https://example.com/a.jpg", orden=9)
        cambios = [
            ("put", ""),
            ("put", "/horario"),
            ("post", "/productos"),
            ("put", f"/productos/{plato.pk}"),
            ("delete", f"/productos/{plato.pk}"),
            ("post", "/fotos"),
            ("put", "/fotos"),
            ("delete", f"/fotos/{foto.pk}"),
        ]
        otros = {
            self.client: 401,
            self.maria: 403,
            self.como("rosa@example.com"): 403,
            self.como("equipo@example.com"): 403,
        }
        for metodo, parte in cambios:
            for quien, codigo in otros.items():
                with self.subTest(metodo=metodo, parte=parte, codigo=codigo):
                    respuesta = self.en_el_mio(metodo, parte, {}, quien)
                    self.assertEqual(respuesta.status_code, codigo)
        self.assertTrue(Producto.objects.filter(pk=plato.pk).exists())
        self.assertTrue(self.llanera.fotos.filter(pk=foto.pk).exists())

    def test_uno_que_no_se_ve_no_se_le_confirma_a_otro(self):
        """RN-06."""
        Restaurante.objects.filter(pk=self.llanera.pk).update(estado=EstadoRestaurante.PENDIENTE)
        rosa = self.como("rosa@example.com")
        self.assertEqual(self.en_el_mio("put", datos=self.datos, quien=rosa).status_code, 404)


class HorarioDelDuenoTest(ConDueno):
    def guardar(self, *turnos):
        horarios = [dict(zip(("dia", "abre", "cierra"), turno, strict=True)) for turno in turnos]
        return self.en_el_mio("put", "/horario", {"horarios": horarios})

    def test_reemplaza_la_semana_y_acepta_cerrar_de_madrugada(self):
        respuesta = self.guardar((4, "18:00", "02:00"), (5, "02:00", "03:00"))
        self.assertEqual(respuesta.status_code, 200, respuesta.content)
        turnos = [(t["dia"], t["abre"], t["cierra"]) for t in respuesta.json()["horarios"]]
        self.assertEqual(turnos, [(4, "18:00", "02:00"), (5, "02:00", "03:00")])

    def test_rechaza_turnos_que_se_cruzan(self):
        """RNF-08: también cuando el domingo sigue en la madrugada del lunes."""
        antes = self.llanera.horarios.count()
        cruzados = [
            [(4, "18:00", "02:00"), (5, "01:00", "03:00")],
            [(6, "20:00", "03:00"), (0, "02:00", "05:00")],
            [(1, "08:00", "12:00"), (1, "08:00", "12:00")],
            [(1, "08:00", "08:00"), (1, "20:00", "22:00")],
        ]
        for turnos in cruzados:
            with self.subTest(turnos=turnos):
                self.assertIn("se cruzan", self.guardar(*turnos).json()["horarios"][0])
        self.assertEqual(self.llanera.horarios.count(), antes)

    def test_rechaza_horas_y_dias_que_no_existen(self):
        for turno in ((4, "18:00", ""), (4, "25:00", "02:00"), (7, "08:00", "12:00")):
            with self.subTest(turno=turno):
                self.assertEqual(self.guardar(turno).status_code, 400)
        self.assertEqual(self.en_el_mio("put", "/horario", {}).status_code, 400)

    def test_puede_quedar_sin_horario(self):
        self.assertTrue(self.guardar().json()["horario_ahora"]["sin_horario"])


class MenuTest(ConDueno):
    def test_agregar_cambiar_y_quitar_un_plato(self):
        nuevo = self.en_el_mio("post", "/productos", {"nombre": "Calzone", "precio_usd": "7.5"})
        self.assertEqual(nuevo.status_code, 201, nuevo.content)
        plato = nuevo.json()
        self.assertEqual((plato["precio_usd"], plato["disponible"]), ("7.50", True))
        self.assertTrue(plato["precio_bs"])

        direccion = f"/productos/{plato['id']}"
        cambio = {"nombre": "Calzone", "precio_usd": "9", "disponible": False}
        self.assertEqual(self.en_el_mio("put", direccion, cambio).json()["precio_usd"], "9.00")
        for _ in range(2):  # Repetirlo no cambia nada.
            self.assertEqual(self.en_el_mio("delete", direccion).status_code, 204)
        self.assertFalse(Producto.objects.filter(pk=plato["id"]).exists())

    def test_rechaza_precios_que_no_valen(self):
        """RNF-08."""
        for precio in ("-1", "0", "", "gratis", "7.555", None, "123456789", "nan"):
            with self.subTest(precio=precio):
                datos = {"nombre": "Pizza", "precio_usd": precio}
                respuesta = self.en_el_mio("post", "/productos", datos)
                self.assertEqual(respuesta.status_code, 400)
                self.assertIn("mayor que cero", respuesta.json()["precio_usd"][0])

    def test_no_cambia_un_plato_de_otro_menu(self):
        """RNF-06."""
        ajeno = self.budare.productos.first()
        datos = {"nombre": "X", "precio_usd": "1"}
        direccion = f"/productos/{ajeno.pk}"
        self.assertEqual(self.en_el_mio("put", direccion, datos).status_code, 404)
        self.en_el_mio("delete", direccion)
        ajeno.refresh_from_db()
        self.assertNotEqual(ajeno.nombre, "X")


CLAVE = "cloudinary://123:abc@sabor"
DE_LA_APP = "https://res.cloudinary.com/sabor/image/upload/v1/sabor-express/local-1/{}.jpg"


class FotosTest(ConDueno):
    """Cloudinary no se llama de verdad: se comprueba qué se le pide."""

    def setUp(self):
        super().setUp()
        self.llanera.fotos.all().delete()
        for reemplazo in (
            patch.dict("os.environ", CLOUDINARY_URL=CLAVE),
            patch("cloudinary.uploader.destroy"),
        ):
            self.addCleanup(reemplazo.stop)
            self.destroy = reemplazo.start()
        subir = patch("cloudinary.uploader.upload", side_effect=self.guardar_de_mentira)
        self.addCleanup(subir.stop)
        self.upload = subir.start()

    def guardar_de_mentira(self, archivo, public_id, **opciones):
        return {"secure_url": f"https://res.cloudinary.com/sabor/image/upload/v1/{public_id}.jpg"}

    def subir(self, contenido=b"\xff\xd8\xff\xe0 una foto", quien=None):
        foto = SimpleUploadedFile("foto.jpg", contenido, "image/jpeg")
        return (quien or self.dueno).post(f"/restaurantes/{self.llanera.pk}/fotos", {"foto": foto})

    def urls(self):
        return [foto["url"] for foto in self.perfil("Pizzería La Llanera")["fotos"]]

    def con_fotos(self, cuantas):
        return [
            self.llanera.fotos.create(url=DE_LA_APP.format(numero), orden=numero).pk
            for numero in range(1, cuantas + 1)
        ]

    def test_la_foto_va_a_cloudinary_y_aqui_queda_el_enlace(self):
        self.subir()
        respuesta = self.subir()
        self.assertEqual(respuesta.status_code, 201, respuesta.content)
        self.assertEqual([foto["orden"] for foto in respuesta.json()], [1, 2])
        self.assertEqual(len(self.urls()), 2)
        self.assertIn(f"sabor-express/local-{self.llanera.pk}/", self.urls()[0])

    def test_ordenar_cambia_la_principal(self):
        a, b, c = self.con_fotos(3)
        respuesta = self.en_el_mio("put", "/fotos", {"fotos": [c, a, b]})
        self.assertEqual(
            [(foto["id"], foto["orden"]) for foto in respuesta.json()], [(c, 1), (a, 2), (b, 3)]
        )
        for incompleto in ([a, b], [a, b, b], [a, b, c, 0]):
            self.assertEqual(
                self.en_el_mio("put", "/fotos", {"fotos": incompleto}).status_code, 409
            )

    def test_quitar_la_borra_tambien_de_cloudinary(self):
        a, b, c = self.con_fotos(3)
        quedan = self.en_el_mio("delete", f"/fotos/{a}").json()
        self.assertEqual([(foto["id"], foto["orden"]) for foto in quedan], [(b, 1), (c, 2)])
        self.assertEqual(self.destroy.call_args.args, ("sabor-express/local-1/1",))
        self.en_el_mio("delete", f"/fotos/{a}")
        self.assertEqual(self.destroy.call_count, 1)

    def test_una_foto_de_la_demo_no_se_borra_de_cloudinary(self):
        foto = self.llanera.fotos.create(
            url="https://res.cloudinary.com/sabor/image/upload/v1/el-budare-1.jpg", orden=1
        )
        self.en_el_mio("delete", f"/fotos/{foto.pk}")
        self.assertEqual(self.urls(), [])
        self.destroy.assert_not_called()

    def test_si_cloudinary_no_borra_igual_sale_del_local(self):
        (a,) = self.con_fotos(1)
        self.destroy.side_effect = Error("caído")
        with self.assertLogs("restaurantes.fotos", "WARNING"):
            self.assertEqual(self.en_el_mio("delete", f"/fotos/{a}").json(), [])

    def test_rechaza_lo_que_no_es_una_foto_o_pesa_mucho(self):
        """RNF-08: mira el contenido, no el nombre del archivo."""
        for contenido in (b"<script>", b"", b"\xff\xd8\xff" + b"0" * PESO_MAXIMO):
            self.assertEqual(self.subir(contenido).status_code, 400)
        self.assertEqual(self.en_el_mio("post", "/fotos", {}).status_code, 400)
        self.upload.assert_not_called()

    def test_hay_un_maximo_por_local(self):
        self.con_fotos(FOTOS_POR_LOCAL)
        self.assertEqual(self.subir().status_code, 409)
        self.upload.assert_not_called()

    def test_si_se_llena_mientras_sube_no_deja_la_foto_suelta(self):
        self.con_fotos(FOTOS_POR_LOCAL - 1)

        def otra_llega_primero(archivo, public_id, **opciones):
            self.llanera.fotos.create(url=DE_LA_APP.format("otra"), orden=FOTOS_POR_LOCAL)
            return self.guardar_de_mentira(archivo, public_id)

        self.upload.side_effect = otra_llega_primero
        self.assertEqual(self.subir().status_code, 409)
        self.assertEqual(self.destroy.call_count, 1)

    def test_si_falla_cloudinary_lo_dice_sin_detalles(self):
        for falla, codigo in ((Error("firma"), 503), (BadRequest("no es imagen"), 400)):
            self.upload.side_effect = falla
            with self.subTest(codigo=codigo), self.assertLogs("restaurantes.fotos", "WARNING"):
                respuesta = self.subir()
                self.assertEqual(respuesta.status_code, codigo)
                self.assertNotContains(respuesta, str(falla), status_code=codigo)
        self.assertEqual(self.urls(), [])

    def test_sin_la_clave_avisa_y_lo_demas_funciona(self):
        with (
            patch.dict("os.environ", CLOUDINARY_URL=""),
            self.assertLogs("restaurantes.fotos", "ERROR"),
        ):
            self.assertEqual(self.subir().status_code, 503)
        self.upload.assert_not_called()

    def test_nadie_sube_fotos_al_local_de_otro(self):
        """RNF-06."""
        self.assertEqual(self.subir(quien=self.client).status_code, 401)
        self.assertEqual(self.subir(quien=self.maria).status_code, 403)
        self.upload.assert_not_called()


class ElDuenoNoBorraResenasTest(ConDueno):
    def test_ninguna_direccion_del_panel_las_borra(self):
        """RN-03."""
        antes = Resena.objects.filter(restaurante=self.llanera).count()
        self.assertEqual(self.en_el_mio("delete").status_code, 405)
        self.assertEqual(self.en_el_mio("delete", "/resenas").status_code, 405)
        self.assertEqual(Resena.objects.filter(restaurante=self.llanera).count(), antes)
