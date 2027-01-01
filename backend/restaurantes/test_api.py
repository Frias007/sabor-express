"""Pruebas de las consultas públicas de restaurantes, con los datos de la demo.

El reloj se detiene en el viernes 25 de diciembre de 2026, a las 7:00 p. m. de Barinas.
"""

from datetime import date, datetime, time, timedelta, timezone
from decimal import Decimal
from io import StringIO
from unittest.mock import patch

from django.core.management import call_command
from django.test import Client, SimpleTestCase, TestCase

from resenas.models import EstadoResena, Resena
from usuarios.models import Region, Usuario
from usuarios.sesion import abrir_sesion

from .busqueda import palabras
from .horario import estado_del_horario
from .models import (
    Categoria,
    Dia,
    EstadoRestaurante,
    HorarioRestaurante,
    Producto,
    Restaurante,
    TasaCambio,
)
from .tasa import Buscador
from .tests import crear_restaurante

BARINAS = timezone(timedelta(hours=-4))
VIERNES_7PM = datetime(2026, 12, 25, 19, tzinfo=BARINAS)
LUNES_10AM = datetime(2026, 12, 28, 10, tzinfo=BARINAS)


class ConDemo(TestCase):
    """Con los datos de la demo y sin salir a internet: nadie contesta la tasa del BCV."""

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.fuente = cls.enterClassContext(
            patch("restaurantes.tasa.leer_fuente", side_effect=OSError("sin internet"))
        )
        cls.enterClassContext(patch("restaurantes.tasa.buscador", Buscador()))

    @classmethod
    def setUpTestData(cls):
        call_command("cargar_demo", stdout=StringIO())

    def como(self, correo):
        """El navegador de una persona de la demo, con su sesión ya iniciada."""
        token = abrir_sesion(Usuario.objects.get(correo=correo))
        return Client(headers={"authorization": f"Token {token}"})

    def pedir(self, direccion, ahora=VIERNES_7PM, **datos):
        with patch("restaurantes.vistas.timezone.now", return_value=ahora):
            return self.client.get(direccion, datos)

    def buscar(self, ahora=VIERNES_7PM, **datos):
        respuesta = self.pedir("/restaurantes", ahora, **datos)
        self.assertEqual(respuesta.status_code, 200, respuesta.content)
        return respuesta.json()

    def nombres(self, ahora=VIERNES_7PM, **datos):
        return [local["nombre"] for local in self.buscar(ahora, **datos)]

    def perfil(self, nombre, **datos):
        id = Restaurante.objects.get(nombre=nombre).pk
        return self.pedir(f"/restaurantes/{id}", **datos).json()

    def opinar(self, nombre, estrellas):
        """Una reseña por cada nota de la lista, de personas distintas."""
        region = Region.objects.first()
        local = Restaurante.objects.get(nombre=nombre)
        for numero, nota in enumerate(estrellas):
            usuario = Usuario.objects.create_user(
                f"{local.pk}-{numero}@example.com", nombre="Alguien", region=region
            )
            Resena.objects.create(
                usuario=usuario, restaurante=local, estrellas=nota, comentario="Bien."
            )


class BuscarTest(ConDemo):
    """RF-01."""

    def test_por_tipo_de_comida_nombre_y_plato(self):
        self.assertEqual(
            self.nombres(q="pizza"),
            [
                "Pizzería La Llanera",
                "Pizzas Doña Luna",
                "El Budare",
                "La Cascada",
                "El Pollo Dorado",
            ],
        )
        self.assertEqual(self.nombres(q="cachamita"), ["La Cachamita Dorada"])
        self.assertIn("Ahumados Restaurant", self.nombres(q="comida criolla"))
        plato = self.buscar(q="cachama frita")[0]["plato_encontrado"]
        self.assertEqual(plato["precio_usd"], "15.00")

    def test_no_distingue_acentos_mayusculas_ni_plurales(self):
        self.assertEqual(palabras("¡PIZZAS y Plátanos!"), ["pizza", "y", "platano"])
        self.assertEqual(self.nombres(q="PIZZAS"), self.nombres(q="pizza"))
        self.assertEqual(self.nombres(q="Doña"), ["Pizzas Doña Luna"])
        self.assertEqual(self.nombres(q="dona"), ["Pizzas Doña Luna"])

    def test_no_ofrece_un_plato_que_no_esta_disponible(self):
        self.assertEqual(self.nombres(q="pisillo"), [])

    def test_sin_coincidencias_responde_una_lista_vacia(self):
        self.assertEqual(self.buscar(q="sushi"), [])

    def test_el_pendiente_no_aparece(self):
        """RN-06."""
        self.assertEqual(len(self.nombres()), 8)
        self.assertNotIn("Hamburguesas Por Aprobar", self.nombres())
        self.assertEqual(self.nombres(q="hamburguesas por aprobar"), [])

    def test_hace_las_mismas_consultas_con_uno_o_con_ocho(self):
        with self.assertNumQueries(5):
            self.assertEqual(len(self.nombres(q="cachamita")), 1)
        with self.assertNumQueries(5):
            self.assertEqual(len(self.nombres()), 8)


class FiltrarTest(ConDemo):
    """RF-02."""

    def test_abierto_ahora(self):
        self.assertCountEqual(
            self.nombres(LUNES_10AM, abierto=1),
            ["El Budare", "La Cachamita Dorada", "La Cascada"],
        )
        self.assertEqual(len(self.nombres(LUNES_10AM, abierto=0)), 8)

    def test_categoria(self):
        pollo = Categoria.objects.get(nombre="Pollo").pk
        self.assertCountEqual(self.nombres(categoria=pollo), ["El Budare", "El Pollo Dorado"])

    def test_los_tipos_de_comida_de_recetas(self):
        desayunos = Categoria.objects.get(nombre="Desayunos").pk
        self.assertCountEqual(
            self.nombres(categoria=desayunos), ["El Budare", "La Cachamita Dorada"]
        )

    def test_distancia(self):
        cerca = self.buscar(distancia=2)
        self.assertCountEqual(
            [local["nombre"] for local in cerca],
            ["El Budare", "La Cascada", "El Fogón de la Abuela"],
        )
        self.assertTrue(all(local["distancia_km"] <= 2 for local in cerca))

    def test_delivery(self):
        con_delivery = self.buscar(delivery=1)
        self.assertEqual(len(con_delivery), 4)
        self.assertTrue(all(local["ofrece_delivery"] for local in con_delivery))

    def test_cada_restaurante_cae_en_un_solo_rango_de_precio(self):
        self.assertCountEqual(self.nombres(precio="10-a-15"), ["El Budare", "La Cachamita Dorada"])
        por_rango = [
            nombre
            for rango in ("hasta-10", "10-a-15", "mas-de-15")
            for nombre in self.nombres(precio=rango)
        ]
        self.assertCountEqual(por_rango, self.nombres())

    def test_los_filtros_se_suman(self):
        self.assertEqual(
            self.nombres(q="pizza", delivery=1, distancia=1, precio="10-a-15"), ["El Budare"]
        )

    def test_rechaza_datos_invalidos_y_dice_cual(self):
        """RNF-08."""
        invalidos = {
            "categoria": "pizzas",
            "abierto": "quizás",
            "distancia": "-1",
            "precio": "barato",
            "orden": "alfabetico",
            "lat": "91",
            "lng": "nan",
            "q": "a" * 101,
        }
        respuesta = self.pedir("/restaurantes", **invalidos)
        self.assertEqual(respuesta.status_code, 400)
        self.assertEqual(respuesta.json().keys(), invalidos.keys())


class OrdenarTest(ConDemo):
    """RF-03 y RF-04."""

    def test_una_resena_de_5_no_supera_a_cien_de_4_7(self):
        Resena.objects.all().delete()
        self.opinar("El Budare", [5])
        self.opinar("El Pollo Dorado", [5] * 70 + [4] * 30)
        primero, segundo = self.buscar()[:2]
        self.assertEqual((primero["nombre"], primero["valoracion"]), ("El Pollo Dorado", 4.64))
        self.assertEqual((segundo["nombre"], segundo["valoracion"]), ("El Budare", 4.09))

    def test_si_la_nota_empata_va_primero_el_mas_cercano(self):
        """La Llanera (4,14) y Doña Luna (4,09) se ven en pantalla con la misma nota: 4,1."""
        self.assertEqual(self.nombres(q="pizza")[0], "Pizzería La Llanera")
        junto_a_luna = {"lat": 8.6118, "lng": -70.2424}
        self.assertEqual(self.nombres(q="pizza", **junto_a_luna)[0], "Pizzas Doña Luna")

    def test_por_cercania(self):
        distancias = [local["distancia_km"] for local in self.buscar(orden="cercania")]
        self.assertEqual(distancias, sorted(distancias))

    def test_el_top_deja_fuera_a_los_que_no_tienen_resenas(self):
        top = self.pedir("/restaurantes/top").json()
        self.assertEqual(
            [local["nombre"] for local in top],
            ["Pizzería La Llanera", "Pizzas Doña Luna", "El Fogón de la Abuela"],
        )
        self.assertEqual(len(self.pedir("/restaurantes/top", cantidad=2).json()), 2)
        self.assertEqual(self.pedir("/restaurantes/top", cantidad=0).status_code, 400)


class PerfilTest(ConDemo):
    def test_muestra_lo_que_pide_la_ers(self):
        """RF-05."""
        local = self.perfil("Pizzería La Llanera")
        self.assertEqual(local["direccion"], "Av. 23 de Enero")
        self.assertTrue(local["descripcion"])
        self.assertTrue(local["telefono"])
        self.assertEqual([foto["orden"] for foto in local["fotos"]], [1, 2, 3])
        self.assertEqual(
            {k: local["horarios"][0][k] for k in ("dia", "abre", "cierra")},
            {"dia": 0, "abre": "16:00", "cierra": "23:00"},
        )
        self.assertTrue(local["horario_ahora"]["abierto"])
        self.assertEqual(
            local["horario_ahora"]["cambio"], {"hora": "01:00", "dia": 5, "en_dias": 1}
        )

    def test_el_menu_trae_los_dos_precios(self):
        """RF-06: la pizza margarita cuesta $8 y la tasa de la demo es de Bs 500."""
        platos = {
            plato["nombre"]: plato for plato in self.perfil("Pizzería La Llanera")["productos"]
        }
        self.assertEqual(platos["Pizza margarita"]["precio_usd"], "8.00")
        self.assertEqual(platos["Pizza margarita"]["precio_bs"], "4000.00")
        self.assertFalse(platos["Pizza cuatro quesos"]["disponible"])

    def test_la_tasa_vigente_es_la_ultima(self):
        self.assertEqual(
            self.client.get("/tasa").json(),
            {"fecha": "2026-12-25", "valor_bs": "500.00", "origen": "MANUAL"},
        )

    def test_sin_tasa_el_menu_se_ve_igual_en_dolares(self):
        TasaCambio.objects.all().delete()
        self.assertEqual(self.client.get("/tasa").status_code, 404)
        plato = self.perfil("El Budare")["productos"][0]
        self.assertEqual((plato["precio_usd"], plato["precio_bs"]), ("4.50", None))

    def test_la_distancia_es_la_de_la_figura_18(self):
        """RF-08: 2,4 km desde el centro. Junto al local, cero."""
        self.assertAlmostEqual(self.perfil("Pizzería La Llanera")["distancia_km"], 2.4, 1)
        aqui = {"lat": 8.6129, "lng": -70.2203}
        self.assertEqual(self.perfil("Pizzería La Llanera", **aqui)["distancia_km"], 0)

    def test_trae_el_punto_para_abrir_la_ruta(self):
        """RF-09: con estas coordenadas, la app abre Google Maps (Figura 18)."""
        self.assertEqual(
            self.perfil("Pizzería La Llanera")["ubicacion"], {"lat": 8.6129, "lng": -70.2203}
        )

    def test_latitud_y_longitud_van_juntas(self):
        self.assertEqual(self.pedir("/restaurantes/1", lat=8.6).status_code, 400)

    def test_la_resena_oculta_no_cuenta(self):
        """RN-04: La Llanera tiene cinco reseñas y una está oculta."""
        local = self.perfil("Pizzería La Llanera")
        self.assertEqual(local["conteo_estrellas"], {"1": 0, "2": 0, "3": 0, "4": 2, "5": 2})
        self.assertEqual((local["total_resenas"], local["valoracion"]), (4, 4.14))

        Resena.objects.filter(estado=EstadoResena.OCULTA).update(estado=EstadoResena.EN_REVISION)
        self.assertEqual(self.perfil("Pizzería La Llanera")["total_resenas"], 5)

    def test_sin_resenas_no_se_inventa_una_nota(self):
        local = self.perfil("El Budare")
        self.assertEqual((local["total_resenas"], local["valoracion"]), (0, None))

    def test_solo_se_ven_los_activos(self):
        """RN-06: ni con el enlace directo."""
        local = Restaurante.objects.get(nombre="El Budare")
        for estado in EstadoRestaurante:
            Restaurante.objects.filter(pk=local.pk).update(estado=estado)
            esperado = 200 if estado == EstadoRestaurante.ACTIVO else 404
            for direccion in ("", "/resenas"):
                with self.subTest(estado=estado, direccion=direccion):
                    respuesta = self.pedir(f"/restaurantes/{local.pk}{direccion}")
                    self.assertEqual(respuesta.status_code, esperado)

    def test_si_no_existe_responde_404_en_espanol(self):
        respuesta = self.pedir("/restaurantes/99999999999999999999")
        self.assertEqual(respuesta.status_code, 404)
        self.assertEqual(respuesta.json(), {"detail": "No conseguimos este local."})

    def test_un_local_recien_aprobado_puede_estar_vacio(self):
        nuevo = crear_restaurante(nombre="Recién Aprobado", estado=EstadoRestaurante.ACTIVO)
        local = self.perfil(nuevo.nombre)
        self.assertIsNone(local["precio_promedio"])
        self.assertTrue(local["horario_ahora"]["sin_horario"])
        self.assertEqual((local["fotos"], local["productos"]), ([], []))
        self.assertNotIn(nuevo.nombre, self.nombres(precio="hasta-10"))
        self.assertNotIn(nuevo.nombre, self.nombres(abierto=1))

    def test_las_categorias_para_el_filtro(self):
        self.assertEqual(
            {fila["nombre"]: fila["locales"] for fila in self.client.get("/categorias").json()},
            {
                "Pizzas": 5,
                "Comida criolla": 4,
                "Parrilla y carnes": 4,
                "Pollo": 2,
                "Pescados y mariscos": 3,
                "Desayunos": 2,
                "Platos fuertes": 6,
                "Sopas": 3,
                "Para picar": 2,
                "Dulces": 1,
            },
        )

    def test_un_local_que_no_se_ve_no_cuenta_en_su_categoria(self):
        """RN-06."""
        Restaurante.objects.filter(nombre="El Budare").update(estado="SUSPENDIDO")
        locales = {
            fila["nombre"]: fila["locales"] for fila in self.client.get("/categorias").json()
        }
        self.assertEqual((locales["Desayunos"], locales["Pollo"]), (1, 1))

    def test_son_consultas_no_se_puede_escribir(self):
        maria = self.como("maria@example.com")
        for direccion in ("/top", "/1"):
            with self.subTest(direccion=direccion):
                self.assertEqual(self.client.post(f"/restaurantes{direccion}").status_code, 401)
                self.assertEqual(maria.post(f"/restaurantes{direccion}").status_code, 405)


class PrecioEnBolivaresTest(SimpleTestCase):
    def test_redondea_al_centimo(self):
        def en_bs(precio, tasa):
            return Producto(precio_usd=Decimal(precio)).precio_bs(Decimal(tasa))

        self.assertEqual(en_bs("4.50", "512.35"), Decimal("2305.58"))  # Son 2305,575.
        self.assertEqual(en_bs("0", "512.35"), 0)


class EstadoDelHorarioTest(SimpleTestCase):
    """Cuándo cambia (Figura 15). El 21 de diciembre de 2026 es lunes."""

    def estado(self, turnos, dia, hora):
        filas = [
            HorarioRestaurante(
                dia=cual, abre=time.fromisoformat(abre), cierra=time.fromisoformat(cierra)
            )
            for cual, abre, cierra in turnos
        ]
        momento = datetime.combine(date(2026, 12, dia), time.fromisoformat(hora), BARINAS)
        return estado_del_horario(filas, momento)

    def cambio(self, *datos):
        estado = self.estado(*datos)
        cambio = estado["cambio"]
        return estado["abierto"], cambio["hora"], cambio["dia"], cambio["en_dias"]

    def test_dice_cuando_cierra_y_cuando_abre(self):
        viernes = [(Dia.VIERNES, "11:00", "15:00")]
        self.assertEqual(self.cambio(viernes, 25, "12:00"), (True, "15:00", 4, 0))
        self.assertEqual(self.cambio(viernes, 24, "20:00"), (False, "11:00", 4, 1))
        # Recién cerró: el próximo turno es el del viernes siguiente.
        self.assertEqual(self.cambio(viernes, 25, "15:00"), (False, "11:00", 4, 7))

    def test_cierra_de_madrugada_y_del_domingo_al_lunes(self):
        domingo = [(Dia.DOMINGO, "18:00", "02:00")]
        self.assertEqual(self.cambio(domingo, 27, "23:00"), (True, "02:00", 0, 1))
        self.assertEqual(self.cambio(domingo, 28, "01:00"), (True, "02:00", 0, 0))

    def test_con_dos_turnos_dice_el_siguiente(self):
        viernes = [(Dia.VIERNES, "11:00", "15:00"), (Dia.VIERNES, "18:00", "21:00")]
        self.assertEqual(self.cambio(viernes, 25, "16:00"), (False, "18:00", 4, 0))

    def test_dos_turnos_pegados_son_uno_solo(self):
        viernes = [(Dia.VIERNES, "11:00", "15:00"), (Dia.VIERNES, "15:00", "21:00")]
        self.assertEqual(self.cambio(viernes, 25, "12:00"), (True, "21:00", 4, 0))

    def test_las_24_horas_todos_los_dias_no_cambia(self):
        estado = self.estado([(dia, "00:00", "00:00") for dia in Dia], 22, "03:30")
        self.assertTrue(estado["abierto"] and estado["siempre"])
        self.assertIsNone(estado["cambio"])

    def test_las_24_horas_un_solo_dia_si_cierra(self):
        sabado = [(Dia.SABADO, "00:00", "00:00")]
        self.assertEqual(self.cambio(sabado, 26, "10:00"), (True, "00:00", 6, 1))

    def test_sin_filas_no_hay_horario(self):
        estado = self.estado([], 25, "12:00")
        self.assertFalse(estado["abierto"])
        self.assertTrue(estado["sin_horario"])
