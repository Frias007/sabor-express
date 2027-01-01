"""Pruebas del panel del administrador (RF-22 a RF-24)."""

import re

from django.utils import timezone

from recetas.models import CategoriaReceta, Receta
from resenas.models import EstadoResena, Reporte, Resena
from restaurantes.models import (
    Categoria,
    EstadoReclamo,
    EstadoRestaurante,
    ReclamoRestaurante,
    Restaurante,
    TasaCambio,
)
from restaurantes.test_api import ConDemo
from usuarios.models import Region, Rol, Usuario

from .urls import urlpatterns


class ConAdministrador(ConDemo):
    def setUp(self):
        self.admin = self.como("equipo@example.com")

    def enviar(self, metodo, direccion, quien=None, **datos):
        pedir = getattr(quien or self.admin, metodo)
        return pedir(f"/administracion/{direccion}", datos, content_type="application/json")

    def ver(self, direccion):
        return self.admin.get(f"/administracion/{direccion}").json()


class PermisosTest(ConAdministrador):
    """RNF-06."""

    def test_en_ninguna_direccion_entra_otro_rol(self):
        otros = {
            self.client: 401,
            self.como("maria@example.com"): 403,
            self.como("ramon@example.com"): 403,
        }
        # Se recorren todas las que existen: si se agrega una sin protegerla, falla aquí.
        for ruta in urlpatterns:
            direccion = re.sub(r"<int:\w+>", "1", str(ruta.pattern)).replace(
                "<str:lista>", "recetas"
            )
            for metodo in ("get", "post", "put", "delete"):
                for quien, codigo in otros.items():
                    with self.subTest(direccion=direccion, metodo=metodo, codigo=codigo):
                        respuesta = self.enviar(metodo, direccion, quien)
                        self.assertEqual(respuesta.status_code, codigo)


class AprobarTest(ConAdministrador):
    """RF-22, RN-06 y Figura 15."""

    def setUp(self):
        super().setUp()
        self.nuevo = Restaurante.objects.get(estado=EstadoRestaurante.PENDIENTE)

    def pasar(self, estado, local=None):
        return self.enviar("put", f"restaurantes/{(local or self.nuevo).pk}/estado", estado=estado)

    def test_ve_todos_con_su_dueno_y_los_reclamos_pendientes(self):
        datos = self.ver("restaurantes")
        self.assertEqual(len(datos["restaurantes"]), 9)
        pendiente = next(uno for uno in datos["restaurantes"] if uno["id"] == self.nuevo.pk)
        self.assertEqual(pendiente["dueno"], self.nuevo.dueno.nombre)
        self.assertEqual(
            len(datos["reclamos"]), ReclamoRestaurante.objects.filter(estado="PENDIENTE").count()
        )

    def test_al_aprobarlo_se_ve_y_al_suspenderlo_no(self):
        self.assertNotIn(self.nuevo.nombre, self.nombres())
        self.assertEqual(self.pasar("ACTIVO").json()["estado"], "ACTIVO")
        self.assertIn(self.nuevo.nombre, self.nombres())
        self.pasar("SUSPENDIDO")
        self.assertNotIn(self.nuevo.nombre, self.nombres())
        self.assertEqual(self.pasar("ACTIVO").status_code, 200)

    def test_solo_permite_los_pasos_de_la_figura_15(self):
        permitidos = {
            ("PENDIENTE", "ACTIVO"),
            ("PENDIENTE", "RECHAZADO"),
            ("ACTIVO", "SUSPENDIDO"),
            ("SUSPENDIDO", "ACTIVO"),
        }
        for desde in EstadoRestaurante.values:
            for hasta in ("ACTIVO", "RECHAZADO", "SUSPENDIDO"):
                with self.subTest(desde=desde, hasta=hasta):
                    Restaurante.objects.filter(pk=self.nuevo.pk).update(estado=desde)
                    codigo = 200 if (desde, hasta) in permitidos else 409
                    self.assertEqual(self.pasar(hasta).status_code, codigo)

    def test_rechaza_un_estado_que_no_existe(self):
        self.assertEqual(self.pasar("PENDIENTE").status_code, 400)
        self.assertEqual(self.pasar("ELIMINADO").status_code, 400)
        self.assertEqual(
            self.enviar("put", "restaurantes/0/estado", estado="ACTIVO").status_code, 404
        )


class ReclamosTest(ConAdministrador):
    """RF-19 y RF-22."""

    def setUp(self):
        super().setUp()
        ReclamoRestaurante.objects.all().delete()
        self.budare = Restaurante.objects.get(nombre="El Budare")
        self.de_maria, self.de_rafael = (
            ReclamoRestaurante.objects.create(
                restaurante=self.budare,
                usuario=Usuario.objects.get(correo=correo),
                mensaje="Es mío.",
            )
            for correo in ("maria@example.com", "rafael@example.com")
        )

    def decidir(self, reclamo, estado):
        return self.enviar("put", f"reclamos/{reclamo.pk}/estado", estado=estado)

    def estado(self, reclamo):
        reclamo.refresh_from_db()
        return reclamo.estado

    def test_al_aprobarlo_cambia_el_dueno_y_los_demas_se_rechazan(self):
        self.assertEqual(self.decidir(self.de_maria, "APROBADO").json()["estado"], "APROBADO")
        self.budare.refresh_from_db()
        self.assertEqual(self.budare.dueno, self.de_maria.usuario)
        self.assertEqual(Usuario.objects.get(pk=self.budare.dueno_id).rol, Rol.DUENO)
        self.assertEqual(self.estado(self.de_rafael), EstadoReclamo.RECHAZADO)
        self.assertEqual(self.de_rafael.revisado_por.nombre, "Equipo Sabor Express")
        self.assertEqual(self.ver("restaurantes")["reclamos"], [])
        self.assertEqual(self.decidir(self.de_rafael, "APROBADO").status_code, 409)

    def test_al_rechazarlo_el_local_sigue_sin_dueno(self):
        self.decidir(self.de_maria, "RECHAZADO")
        self.budare.refresh_from_db()
        self.assertIsNone(self.budare.dueno)
        self.assertEqual(self.estado(self.de_rafael), EstadoReclamo.PENDIENTE)

    def test_no_le_quita_el_local_a_otro_dueno(self):
        rosa = Usuario.objects.get(correo="rosa@example.com")
        Restaurante.objects.filter(pk=self.budare.pk).update(dueno=rosa)
        self.assertEqual(self.decidir(self.de_maria, "APROBADO").status_code, 409)
        self.assertEqual(self.estado(self.de_maria), EstadoReclamo.PENDIENTE)

    def test_uno_que_no_existe(self):
        self.assertEqual(
            self.enviar("put", "reclamos/0/estado", estado="APROBADO").status_code, 404
        )


class ModerarTest(ConAdministrador):
    """RF-23, RN-04 y Figura 16."""

    def setUp(self):
        super().setUp()
        self.budare = Restaurante.objects.get(nombre="El Budare")
        self.resena = Resena.objects.create(
            usuario=Usuario.objects.get(correo="rafael@example.com"),
            restaurante=self.budare,
            estrellas=1,
            comentario="Malo.",
            estado=EstadoResena.REPORTADA,
        )
        self.reporte = Reporte.objects.create(
            resena=self.resena,
            usuario=Usuario.objects.get(correo="maria@example.com"),
            motivo="Es falsa",
        )

    def pasar(self, estado):
        return self.enviar("put", f"resenas/{self.resena.pk}/estado", estado=estado)

    def total(self):
        return self.perfil("El Budare")["total_resenas"]

    def en_la_lista(self):
        return next((r for r in self.ver("resenas") if r["id"] == self.resena.pk), None)

    def test_la_lista_dice_de_que_local_es_y_por_que(self):
        fila = self.en_la_lista()
        self.assertEqual((fila["local"], fila["estado"]), ("El Budare", "REPORTADA"))
        self.assertEqual(fila["reportes"][0]["motivo"], "Es falsa")
        self.assertEqual(fila["reportes"][0]["persona"], "María Pérez")

    def test_ocultarla_la_saca_de_la_nota(self):
        """RN-04."""
        self.pasar("EN_REVISION")
        self.assertEqual(self.total(), 1)
        self.assertEqual(self.pasar("OCULTA").json()["estado"], "OCULTA")
        self.assertEqual(self.total(), 0)
        self.reporte.refresh_from_db()
        self.assertTrue(self.reporte.atendido)
        self.assertIsNone(self.en_la_lista())

    def test_si_el_reporte_no_procede_vuelve_a_publicada(self):
        self.pasar("EN_REVISION")
        self.pasar("PUBLICADA")
        self.assertEqual(self.total(), 1)
        self.assertIsNone(self.en_la_lista())

    def test_solo_permite_los_pasos_de_la_figura_16(self):
        permitidos = {
            ("REPORTADA", "EN_REVISION"),
            ("EN_REVISION", "PUBLICADA"),
            ("EN_REVISION", "OCULTA"),
        }
        for desde in EstadoResena.values:
            for hasta in ("EN_REVISION", "PUBLICADA", "OCULTA"):
                with self.subTest(desde=desde, hasta=hasta):
                    Resena.objects.filter(pk=self.resena.pk).update(estado=desde)
                    codigo = 200 if (desde, hasta) in permitidos else 409
                    self.assertEqual(self.pasar(hasta).status_code, codigo)


class ContenidoTest(ConAdministrador):
    """RF-24."""

    def test_registra_la_tasa_de_hoy_y_si_se_repite_la_corrige(self):
        TasaCambio.objects.filter(fecha=timezone.localdate()).delete()
        antes = TasaCambio.objects.count()
        self.assertEqual(self.enviar("post", "tasas", valor_bs="510").status_code, 201)
        self.assertEqual(self.enviar("post", "tasas", valor_bs="512.35").status_code, 200)
        self.assertEqual(TasaCambio.objects.count(), antes + 1)
        self.assertEqual(self.client.get("/tasa").json()["valor_bs"], "512.35")
        ultima = self.ver("tasas")[0]
        self.assertEqual((ultima["persona"], ultima["origen"]), ("Equipo Sabor Express", "MANUAL"))

    def test_rechaza_una_tasa_que_no_vale(self):
        """RNF-08."""
        for valor in ("0", "-5", "", "mucho", None):
            self.assertEqual(self.enviar("post", "tasas", valor_bs=valor).status_code, 400)

    def test_agrega_cambia_y_quita_categorias_en_las_dos_listas(self):
        for lista, modelo in (("restaurantes", Categoria), ("recetas", CategoriaReceta)):
            with self.subTest(lista=lista):
                creada = self.enviar("post", f"categorias/{lista}", nombre=" Heladerías ").json()
                self.assertEqual((creada["nombre"], creada["usos"]), ("Heladerías", 0))
                direccion = f"categorias/{lista}/{creada['id']}"
                self.assertEqual(
                    self.enviar("put", direccion, nombre="Helados").json()["nombre"], "Helados"
                )
                self.assertEqual(self.ver("categorias")[lista][-1]["nombre"], "Helados")
                self.assertEqual(self.enviar("delete", direccion).status_code, 204)
                self.assertFalse(modelo.objects.filter(pk=creada["id"]).exists())

    def test_no_repite_categorias_ni_quita_una_en_uso(self):
        pizzas = Categoria.objects.get(nombre="Pizzas")
        for nombre in ("pizza", "PIZZAS", "...", ""):
            respuesta = self.enviar("post", "categorias/restaurantes", nombre=nombre)
            self.assertEqual(respuesta.status_code, 400)
        direccion = f"categorias/restaurantes/{pizzas.pk}"
        # Corregir su propio nombre no es repetirlo.
        self.assertEqual(self.enviar("put", direccion, nombre="Pizza").status_code, 200)
        self.assertEqual(self.enviar("delete", direccion).status_code, 409)
        usos = next(
            c["usos"] for c in self.ver("categorias")["restaurantes"] if c["id"] == pizzas.pk
        )
        self.assertEqual(usos, pizzas.restaurantes.count())

    def test_una_lista_o_una_categoria_que_no_existe(self):
        self.assertEqual(self.enviar("post", "categorias/bebidas", nombre="X").status_code, 404)
        self.assertEqual(self.enviar("put", "categorias/recetas/0", nombre="X").status_code, 404)

    def test_marca_y_desmarca_una_receta_tipica(self):
        receta = Receta.objects.filter(es_tipica=False).first()
        for es_tipica in (True, False):
            self.enviar("put", f"recetas/{receta.pk}", es_tipica=es_tipica)
            detalle = self.client.get(f"/recetas/{receta.pk}").json()
            self.assertEqual(detalle["es_tipica"], es_tipica)
        self.assertEqual(self.enviar("put", f"recetas/{receta.pk}").status_code, 400)
        self.assertEqual(len(self.ver("recetas")), 11)

    def test_cambia_un_saludo_y_agrega_un_estado(self):
        """RF-24 y RF-25."""
        barinas = Region.objects.get(estado="Barinas")
        datos = {"estado": "Barinas", "saludo": "¡Epa, llanero!"}
        self.enviar("put", f"regiones/{barinas.pk}", **datos)
        self.assertEqual(self.client.get("/saludo").json()["saludo"], "¡Epa, llanero!")
        nueva = {"estado": "Portuguesa", "saludo": "¡Épale, llanero!"}
        self.assertEqual(self.enviar("post", "regiones", **nueva).status_code, 201)
        self.assertEqual(len(self.client.get("/regiones").json()), 8)
        repetida = self.enviar("post", "regiones", estado="zulia", saludo="Hola")
        self.assertEqual(repetida.json(), {"estado": ["Ese estado ya está en la lista."]})
