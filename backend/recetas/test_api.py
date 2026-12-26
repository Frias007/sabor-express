"""Pruebas de la API de recetas, con las 11 de la demo."""

from decimal import Decimal

from restaurantes.test_api import ConDemo

from .models import Ingrediente, Receta


class ConRecetas(ConDemo):
    def setUp(self):
        self.maria = self.como("maria@example.com")
        self.tortilla = Receta.objects.get(nombre="Tortilla de plátano")

    def lista(self, direccion="/recetas", quien=None, **datos):
        respuesta = (quien or self.client).get(direccion, datos)
        self.assertEqual(respuesta.status_code, 200, respuesta.content)
        return respuesta.json()

    def nombres(self, *lugar, **datos):
        return [receta["nombre"] for receta in self.lista(*lugar, **datos)]

    def detalle(self, receta, quien=None):
        return (quien or self.client).get(f"/recetas/{receta.pk}").json()

    def enviar(self, direccion, quien=None, **datos):
        return (quien or self.maria).post(direccion, datos, content_type="application/json")


class BuscarRecetasTest(ConRecetas):
    """RF-15."""

    def test_por_nombre_sin_importar_acentos_ni_plurales(self):
        self.assertCountEqual(
            self.nombres(q="TORTILLAS"), ["Tortilla de plátano", "Tortilla con queso"]
        )
        self.assertEqual(self.nombres(q="platano tortilla"), ["Tortilla de plátano"])
        self.assertEqual(self.nombres(q="sushi"), [])

    def test_por_categoria(self):
        sopas = next(c for c in self.lista("/recetas/categorias") if c["nombre"] == "Sopas")
        encontradas = self.lista(categoria=sopas["id"])
        self.assertTrue(encontradas)
        for receta in encontradas:
            self.assertIn(sopas, receta["categorias"])
        self.assertEqual(self.nombres(categoria=0), [])

    def test_primero_las_mejor_valoradas(self):
        recetas = self.lista()
        self.assertEqual(len(recetas), 11)
        # Sin opiniones se ordena como 4,0, igual que un restaurante.
        notas = [
            Receta.objects.get(pk=receta["id"]).valoracion.quantize(Decimal("0.1"))
            for receta in recetas
        ]
        self.assertEqual(notas, sorted(notas, reverse=True))

    def test_rechaza_datos_invalidos(self):
        """RNF-08."""
        respuesta = self.client.get("/recetas", {"q": "a" * 101, "categoria": "sopas"})
        self.assertEqual(respuesta.status_code, 400)
        self.assertEqual(respuesta.json().keys(), {"q", "categoria"})

    def test_hace_las_mismas_consultas_con_una_o_con_once(self):
        for datos in ({"q": "pabellón"}, {}):
            with self.assertNumQueries(2):
                self.nombres(**datos)


class PorIngredientesTest(ConRecetas):
    """RF-16, RN-07 y Figura 17."""

    def con(self, *nombres):
        ids = Ingrediente.objects.filter(nombre__in=nombres).values_list("pk", flat=True)
        self.assertEqual(len(ids), len(nombres))
        return self.lista("/recetas/por-ingredientes", tengo=",".join(map(str, ids)))

    def test_dice_cual_se_puede_preparar_y_que_falta(self):
        """El ejemplo del cartel: plátano y huevo. A la tortilla con queso le falta el queso."""
        faltan = {
            receta["nombre"]: [uno["nombre"] for uno in receta["faltan"]]
            for receta in self.con("Plátano", "Huevo")
        }
        self.assertEqual(faltan["Tortilla de plátano"], [])
        self.assertEqual(faltan["Tortilla con queso"], ["Queso blanco"])

    def test_primero_las_completas_y_nunca_mas_de_dos_faltantes(self):
        cuantos = [len(receta["faltan"]) for receta in self.con("Plátano", "Huevo")]
        self.assertEqual(cuantos, sorted(cuantos))
        self.assertEqual(cuantos[0], 0)
        self.assertLessEqual(max(cuantos), 2)

    def test_el_limite_es_dos(self):
        necesarios = list(
            Ingrediente.objects.filter(
                recetaingrediente__receta__nombre="Pabellón criollo", es_basico=False
            ).values_list("nombre", flat=True)
        )
        con_dos = [receta["nombre"] for receta in self.con(*necesarios[2:])]
        con_tres = [receta["nombre"] for receta in self.con(*necesarios[3:])]
        self.assertIn("Pabellón criollo", con_dos)
        self.assertNotIn("Pabellón criollo", con_tres)

    def test_la_sal_el_agua_y_el_aceite_no_cuentan(self):
        """RN-07: ni como faltantes ni para subir de puesto."""
        for receta in self.con("Plátano"):
            self.assertFalse(any(uno["es_basico"] for uno in receta["faltan"]))
        self.assertEqual(self.con("Plátano"), self.con("Plátano", "Sal", "Agua", "Aceite"))

    def test_si_empatan_va_antes_la_que_usa_mas_de_lo_marcado(self):
        todos = Ingrediente.objects.filter(es_basico=False).values_list("nombre", flat=True)
        usados = [
            Receta.objects.get(pk=receta["id"]).ingredientes.filter(ingrediente__es_basico=False)
            for receta in self.con(*todos)
        ]
        cuantos = [filas.count() for filas in usados]
        self.assertEqual(len(cuantos), 11)
        self.assertEqual(cuantos, sorted(cuantos, reverse=True))

    def test_sin_marcar_nada_no_falla(self):
        direccion = "/recetas/por-ingredientes"
        self.assertEqual(self.lista(direccion), self.lista(direccion, tengo=""))
        for malo in ("huevo", "4,", "-1", "4;7"):
            with self.subTest(tengo=malo):
                self.assertEqual(self.client.get(direccion, {"tengo": malo}).status_code, 400)

    def test_la_lista_para_marcar_va_en_orden_alfabetico(self):
        nombres = [uno["nombre"] for uno in self.lista("/ingredientes")]
        self.assertEqual(nombres[:5], ["Aceite", "Agua", "Aguacate", "Ají dulce", "Ajo"])

    def test_hace_tres_consultas_sin_importar_cuantas_sean(self):
        with self.assertNumQueries(3):
            self.lista("/recetas/por-ingredientes", tengo="1")


class DetalleTest(ConRecetas):
    def test_trae_lo_que_muestra_la_pantalla(self):
        """Figura 9: ingredientes, porciones y preparación."""
        receta = self.detalle(self.tortilla)
        self.assertEqual(receta["porciones"], self.tortilla.porciones)
        self.assertEqual(receta["preparacion"], self.tortilla.preparacion)
        self.assertEqual(
            receta["ingredientes"][0].keys(), {"id", "nombre", "es_basico", "cantidad", "unidad"}
        )
        basicos = [uno["es_basico"] for uno in receta["ingredientes"]]
        self.assertEqual(basicos, sorted(basicos))
        self.assertEqual(
            [version["nombre"] for version in receta["versiones"]], ["Tortilla con queso"]
        )
        self.assertIsNone(receta["origen"])

    def test_la_version_dice_de_cual_viene(self):
        version = self.detalle(Receta.objects.get(nombre="Tortilla con queso"), self.maria)
        self.assertEqual(version["origen"]["nombre"], "Tortilla de plátano")
        self.assertTrue(version["es_mia"])
        self.assertFalse(self.detalle(self.tortilla)["es_mia"])

    def test_no_muestra_el_correo_de_nadie(self):
        for receta in Receta.objects.all():
            self.assertNotContains(self.client.get(f"/recetas/{receta.pk}"), "@")

    def test_si_no_existe_responde_404(self):
        respuesta = self.client.get("/recetas/0")
        self.assertEqual(respuesta.status_code, 404)
        self.assertEqual(respuesta.json(), {"detail": "No conseguimos esta receta."})


class PublicarTest(ConRecetas):
    """RF-17 y RF-18."""

    def publicar(self, quien=None, **cambios):
        datos = {
            "nombre": "Perico con aguacate",
            "porciones": 2,
            "categorias": [self.tortilla.categorias.first().pk],
            "ingredientes": [
                {"nombre": "Huevos", "cantidad": "4", "unidad": "unidades"},
                {"nombre": "Onoto en polvo", "cantidad": "0.5", "unidad": "cucharaditas"},
            ],
            "preparacion": "  Bate los huevos. \n\n Sírvelos   con aguacate.\n",
        }
        return self.enviar("/recetas", quien, **{**datos, **cambios})

    def test_sin_sesion_no_se_puede(self):
        self.assertEqual(self.publicar(self.client).status_code, 401)

    def test_publicar_una_receta(self):
        respuesta = self.publicar(es_tipica=True, valoracion=5)
        self.assertEqual(respuesta.status_code, 201)
        receta = respuesta.json()
        self.assertEqual((receta["autor"], receta["es_mia"]), ("María Pérez", True))
        self.assertEqual(receta["preparacion"], "Bate los huevos.\nSírvelos con aguacate.")
        # «Típica» la marca el administrador, y la nota la pone la gente.
        self.assertEqual((receta["es_tipica"], receta["valoracion"]), (False, None))
        self.assertIn("Perico con aguacate", self.nombres(q="perico"))
        self.assertEqual(self.nombres("/recetas/mias", self.maria)[0], "Perico con aguacate")

    def test_reusa_el_ingrediente_y_agrega_el_que_falta(self):
        antes = Ingrediente.objects.count()
        ingredientes = {uno["nombre"]: uno for uno in self.publicar().json()["ingredientes"]}
        self.assertEqual(ingredientes.keys(), {"Huevo", "Onoto en polvo"})
        self.assertEqual(ingredientes["Onoto en polvo"]["cantidad"], "0.50")
        self.assertEqual(Ingrediente.objects.count(), antes + 1)

    def test_dice_que_corregir(self):
        """RNF-08."""
        self.assertEqual(
            self.enviar("/recetas").json(),
            {
                "nombre": ["Ponle un nombre a tu receta."],
                "porciones": ["Escribe un número entre 1 y 100."],
                "categorias": ["Elige al menos una categoría."],
                "ingredientes": ["Agrega al menos un ingrediente."],
                "preparacion": ["Cuenta cómo se prepara."],
            },
        )
        for dato, valor in {"porciones": 0, "categorias": [0], "ingredientes": []}.items():
            with self.subTest(dato=dato):
                self.assertEqual(self.publicar(**{dato: valor}).json().keys(), {dato})

    def test_revisa_cada_ingrediente(self):
        """RNF-08."""
        huevo = {"nombre": "Huevo", "cantidad": "4", "unidad": "unidades"}
        casos = [
            (
                [{**huevo, "nombre": "..."}],
                "Hay un ingrediente sin nombre o con un nombre muy largo.",
            ),
            ([{**huevo, "cantidad": "0"}], "Revisa la cantidad de «Huevo»."),
            ([{**huevo, "cantidad": "NaN"}], "Revisa la cantidad de «Huevo»."),
            ([{**huevo, "unidad": "puñados"}], "Elige la unidad de «Huevo»."),
            ([huevo, {**huevo, "nombre": "huevos"}], "«huevos» está repetido."),
        ]
        for ingredientes, aviso in casos:
            with self.subTest(aviso=aviso):
                respuesta = self.publicar(ingredientes=ingredientes)
                self.assertEqual(respuesta.status_code, 400)
                self.assertEqual(respuesta.json(), {"ingredientes": [aviso]})
        self.assertEqual(Receta.objects.count(), 11)

    def test_crear_mi_version_no_cambia_la_original(self):
        """RF-18 y RN-05."""
        antes = self.detalle(self.tortilla)
        version = self.publicar(receta_origen_id=self.tortilla.pk).json()
        self.assertEqual(version["origen"]["nombre"], "Tortilla de plátano")
        self.enviar(f"/recetas/{version['id']}/valoraciones", estrellas=1)

        despues = self.detalle(self.tortilla)
        self.assertEqual(despues.pop("versiones")[-1]["id"], version["id"])
        antes.pop("versiones")
        self.assertEqual(antes, despues)

    def test_la_original_debe_existir(self):
        self.assertEqual(
            self.publicar(receta_origen_id=0).json(),
            {"receta_origen_id": ["La receta original ya no está."]},
        )


class GuardarYValorarTest(ConRecetas):
    """RF-17."""

    def valorar(self, quien=None, **datos):
        return self.enviar(f"/recetas/{self.nueva.pk}/valoraciones", quien, **datos)

    def setUp(self):
        super().setUp()
        self.nueva = Receta.objects.create(
            nombre="Nueva", preparacion="Paso.", porciones=1, autor=self.tortilla.autor
        )

    def test_guardar_y_quitar(self):
        self.assertEqual(self.nombres("/recetas/guardadas", self.maria), ["Pabellón criollo"])
        direccion = f"/recetas/guardadas/{self.nueva.pk}"
        for _ in range(2):  # Repetirlo no cambia nada.
            self.assertEqual(self.maria.put(direccion).status_code, 204)
        self.assertTrue(self.detalle(self.nueva, self.maria)["guardada"])
        self.assertFalse(self.detalle(self.nueva)["guardada"])
        self.assertEqual(len(self.nombres("/recetas/guardadas", self.maria)), 2)
        for _ in range(2):
            self.assertEqual(self.maria.delete(direccion).status_code, 204)
        self.assertEqual(self.nombres("/recetas/guardadas", self.maria), ["Pabellón criollo"])
        self.assertEqual(self.maria.put("/recetas/guardadas/0").status_code, 404)

    def test_valorar_cambia_la_nota(self):
        self.assertIsNone(self.detalle(self.nueva)["valoracion"])
        respuesta = self.valorar(estrellas=5, comentario=" ¡Divina! ")
        self.assertEqual(respuesta.status_code, 201)
        self.assertEqual(respuesta.json()["comentario"], "¡Divina!")
        self.valorar(self.como("rafael@example.com"), estrellas=1)

        receta = self.detalle(self.nueva, self.maria)
        # Diez opiniones prestadas de 4, una de 5 y una de 1: 46 / 12.
        self.assertEqual((receta["valoracion"], receta["total_valoraciones"]), (3.83, 2))
        self.assertEqual([una["estrellas"] for una in receta["opiniones"]], [1, 5])
        self.assertTrue(receta["ya_la_valore"])
        self.assertFalse(self.detalle(self.nueva)["ya_la_valore"])

    def test_una_sola_valoracion_por_persona(self):
        self.valorar(estrellas=5)
        respuesta = self.valorar(estrellas=1)
        self.assertEqual(respuesta.status_code, 409)
        self.assertEqual(self.detalle(self.nueva)["valoracion"], 4.09)

    def test_rechaza_lo_que_no_vale(self):
        """RNF-08."""
        for estrellas in (0, 6, None):
            self.assertEqual(self.valorar(estrellas=estrellas).status_code, 400)
        self.assertEqual(self.valorar(estrellas=5, comentario="a" * 1001).status_code, 400)
        self.assertEqual(self.enviar("/recetas/0/valoraciones", estrellas=5).status_code, 404)

    def test_sin_sesion_nada_de_esto_se_puede(self):
        for direccion in ("/recetas/mias", "/recetas/guardadas"):
            self.assertEqual(self.client.get(direccion).status_code, 401)
        self.assertEqual(self.client.put(f"/recetas/guardadas/{self.nueva.pk}").status_code, 401)
        self.assertEqual(self.valorar(self.client, estrellas=5).status_code, 401)
