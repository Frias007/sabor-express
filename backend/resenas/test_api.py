from datetime import timedelta

from django.utils import timezone

from resenas.models import EstadoResena, Reporte, Resena, Visita
from restaurantes.models import EstadoRestaurante, Restaurante
from restaurantes.test_api import ConDemo
from usuarios.models import Usuario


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


class ConMaria(ConDemo):
    """María tiene la sesión iniciada. En la demo no ha opinado ni visitado El Budare."""

    def setUp(self):
        self.maria = self.como("maria@example.com")
        self.budare = Restaurante.objects.get(nombre="El Budare")

    def enviar(self, direccion, quien=None, **datos):
        return (quien or self.maria).post(direccion, datos, content_type="application/json")

    def visitar(self, quien=None):
        return self.enviar("/visitas", quien, restaurante_id=self.budare.pk)

    def opinar(self, quien=None, estrellas=5, comentario="¡Buenísimo!", **datos):
        direccion = f"/restaurantes/{self.budare.pk}/resenas"
        return self.enviar(direccion, quien, estrellas=estrellas, comentario=comentario, **datos)

    def perfil_para(self, quien):
        return quien.get(f"/restaurantes/{self.budare.pk}").json()


class ConfirmarVisitaTest(ConMaria):
    """RF-11."""

    def test_sin_sesion_no_se_puede(self):
        """RN-01."""
        respuesta = self.visitar(self.client)
        self.assertEqual(respuesta.status_code, 401)
        self.assertEqual(respuesta.json(), {"detail": "Inicia sesión para continuar."})
        self.assertFalse(self.budare.visitas.exists())

    def test_queda_confirmada_y_a_nombre_de_quien_la_hizo(self):
        respuesta = self.visitar()
        self.assertEqual(respuesta.status_code, 201)
        visita = self.budare.visitas.get()
        self.assertEqual((visita.usuario.nombre, visita.confirmada), ("María Pérez", True))
        self.assertEqual(
            self.perfil_para(self.maria)["mi_ultima_visita"], respuesta.json()["fecha"]
        )

    def test_dos_veces_el_mismo_dia_es_una_sola_visita(self):
        primera, segunda = self.visitar(), self.visitar()
        self.assertEqual((primera.status_code, segunda.status_code), (201, 200))
        self.assertEqual(primera.json(), segunda.json())

    def test_otro_dia_es_otra_visita(self):
        self.visitar()
        Visita.objects.filter(restaurante=self.budare).update(
            fecha=timezone.now() - timedelta(days=1)
        )
        self.assertEqual(self.visitar().status_code, 201)
        self.assertEqual(self.budare.visitas.count(), 2)

    def test_el_local_debe_existir_y_estar_activo(self):
        """RN-06."""
        self.assertEqual(self.enviar("/visitas").status_code, 400)
        self.assertEqual(self.enviar("/visitas", restaurante_id=0).status_code, 404)
        Restaurante.objects.update(estado=EstadoRestaurante.SUSPENDIDO)
        self.assertEqual(self.visitar().status_code, 404)


class DejarResenaTest(ConMaria):
    """RF-12."""

    def test_sin_sesion_no_se_puede(self):
        self.assertEqual(self.opinar(self.client).status_code, 401)

    def test_se_publica_y_cuenta_enseguida(self):
        """Figura 8: publicar la reseña y recalcular la valoración."""
        respuesta = self.opinar(comentario="  ¡Buenísimo   todo!\nVolveré. ")
        self.assertEqual(respuesta.status_code, 201)
        self.assertEqual(respuesta.json()["estado"], "PUBLICADA")
        local = self.perfil_para(self.client)
        self.assertEqual((local["valoracion"], local["total_resenas"]), (4.09, 1))
        publicada = self.client.get(f"/restaurantes/{self.budare.pk}/resenas").json()[0]
        self.assertEqual(publicada["autor"], "María Pérez")
        self.assertEqual(publicada["comentario"], "¡Buenísimo todo!\nVolveré.")

    def test_el_dueno_no_resena_su_propio_local(self):
        """Ficha 0006. En otro local opina como cualquiera."""
        ramon = Usuario.objects.get(correo="ramon@example.com")
        suyo = ramon.restaurantes.filter(estado=EstadoRestaurante.ACTIVO).first()
        antes = suyo.resenas.count()
        dueno = self.como(ramon.correo)
        respuesta = self.enviar(
            f"/restaurantes/{suyo.pk}/resenas", dueno, estrellas=5, comentario="¡El mejor!"
        )
        self.assertEqual(respuesta.status_code, 403)
        self.assertEqual(respuesta.json(), {"detail": "No puedes reseñar tu propio local."})
        self.assertEqual(suyo.resenas.count(), antes)
        self.assertEqual(self.opinar(dueno).status_code, 201)
        self.assertTrue(dueno.get(f"/restaurantes/{suyo.pk}").json()["es_mio"])
        self.assertFalse(self.perfil_para(dueno)["es_mio"])

    def test_si_despues_pasa_a_ser_el_dueno_su_resena_deja_de_contar(self):
        """Ficha 0006: nadie se pone cinco estrellas y luego reclama el local."""
        self.opinar()
        self.opinar(self.como("rafael@example.com"), estrellas=3)
        self.budare.dueno = Usuario.objects.get(correo="maria@example.com")
        self.budare.save()
        local = self.perfil_para(self.client)
        self.assertEqual((local["total_resenas"], local["conteo_estrellas"]["3"]), (1, 1))
        resenas = self.client.get(f"/restaurantes/{self.budare.pk}/resenas").json()
        self.assertEqual([resena["autor"] for resena in resenas], ["Rafael O."])

    def test_sin_visita_no_lleva_el_sello_aunque_lo_pida(self):
        """RN-02: lo decide Django, no lo que envíe la app."""
        self.assertFalse(self.opinar(visita_verificada=True).json()["visita_verificada"])

    def test_con_una_visita_confirmada_lleva_el_sello(self):
        """RN-02."""
        self.visitar()
        self.assertTrue(self.opinar().json()["visita_verificada"])

    def test_la_visita_de_otra_persona_o_a_otro_local_no_sirve(self):
        """RN-02."""
        self.visitar(self.como("rafael@example.com"))
        otro = Restaurante.objects.get(nombre="La Cascada")
        self.enviar("/visitas", restaurante_id=otro.pk)
        self.assertFalse(self.opinar().json()["visita_verificada"])

    def test_rechaza_estrellas_y_comentarios_invalidos(self):
        """RNF-08."""
        for estrellas in (0, 6, 4.5, "cinco", None, True):
            with self.subTest(estrellas=estrellas):
                respuesta = self.opinar(estrellas=estrellas)
                self.assertEqual(respuesta.status_code, 400)
                self.assertEqual(respuesta.json(), {"estrellas": ["Elige de 1 a 5 estrellas."]})
        self.assertEqual(
            self.opinar(comentario="  ").json(), {"comentario": ["Cuéntanos cómo te fue."]}
        )
        self.assertEqual(self.opinar(comentario="a" * 1001).status_code, 400)
        self.assertFalse(self.budare.resenas.exists())

    def test_una_sola_por_persona_y_local(self):
        self.opinar()
        respuesta = self.opinar(estrellas=1)
        self.assertEqual(respuesta.status_code, 409)
        self.assertEqual(respuesta.json(), {"detail": "Ya dejaste tu reseña de este local."})
        self.assertEqual(self.budare.resenas.get().estrellas, 5)

    def test_el_perfil_dice_cual_es_la_mia(self):
        self.assertIsNone(self.perfil_para(self.maria)["mi_resena"])
        self.opinar()
        self.budare.resenas.update(estado=EstadoResena.OCULTA)
        self.assertEqual(self.perfil_para(self.maria)["mi_resena"]["estado"], "OCULTA")
        for otro in (self.client, self.como("rafael@example.com")):
            self.assertIsNone(self.perfil_para(otro)["mi_resena"])

    def test_la_api_no_permite_borrar_resenas(self):
        """RN-03: tampoco al dueño del local."""
        resena = Resena.objects.filter(restaurante__dueno__isnull=False).first()
        dueno = self.como(resena.restaurante.dueno.correo)
        direccion = f"/restaurantes/{resena.restaurante_id}/resenas"
        self.assertEqual(dueno.delete(direccion).status_code, 405)
        self.assertEqual(dueno.delete(f"/resenas/{resena.pk}").status_code, 404)
        self.assertTrue(Resena.objects.filter(pk=resena.pk).exists())


class ReportarTest(ConMaria):
    """RF-13 y Figura 16."""

    def setUp(self):
        super().setUp()
        self.opinar(self.como("rafael@example.com"))
        self.resena = self.budare.resenas.get()

    def reportar(self, quien=None, motivo="falsa", **datos):
        return self.enviar(f"/resenas/{self.resena.pk}/reportes", quien, motivo=motivo, **datos)

    def estado(self):
        self.resena.refresh_from_db()
        return self.resena.estado

    def test_sin_sesion_no_se_puede(self):
        self.assertEqual(self.reportar(self.client).status_code, 401)

    def test_pasa_a_reportada_y_sigue_a_la_vista(self):
        respuesta = self.reportar(detalle=" Nunca  vino. ")
        self.assertEqual(respuesta.status_code, 201)
        self.assertEqual(respuesta.json()["motivo"], "Es falsa: Nunca vino.")
        self.assertEqual(self.estado(), EstadoResena.REPORTADA)
        self.assertEqual(self.perfil_para(self.client)["total_resenas"], 1)

    def test_si_ya_esta_en_revision_se_queda_asi(self):
        self.budare.resenas.update(estado=EstadoResena.EN_REVISION)
        self.assertEqual(self.reportar(motivo="ofensiva").json()["motivo"], "Es ofensiva")
        self.assertEqual(self.estado(), EstadoResena.EN_REVISION)

    def test_no_se_repite_mientras_se_revisa(self):
        self.reportar()
        self.assertEqual(self.reportar().status_code, 409)
        self.assertEqual(self.reportar(self.como("carmenelena@example.com")).status_code, 201)
        self.assertEqual(Reporte.objects.filter(resena=self.resena).count(), 2)

    def test_nadie_reporta_su_propia_resena(self):
        self.assertEqual(self.reportar(self.como("rafael@example.com")).status_code, 403)
        self.assertEqual(self.estado(), EstadoResena.PUBLICADA)

    def test_una_oculta_o_que_no_existe_no_se_reporta(self):
        self.budare.resenas.update(estado=EstadoResena.OCULTA)
        self.assertEqual(self.reportar().status_code, 404)
        self.assertEqual(self.enviar("/resenas/0/reportes", motivo="falsa").status_code, 404)

    def test_el_motivo_es_uno_de_los_dos(self):
        """RNF-08."""
        self.assertEqual(self.reportar(motivo="fea").json(), {"motivo": ["Elige un motivo."]})
        self.assertEqual(self.reportar(detalle="a" * 181).status_code, 400)

    def test_la_lista_dice_cual_es_mia_y_cual_ya_reporte(self):
        self.reportar()
        self.opinar()

        def marcas(quien):
            lista = quien.get(f"/restaurantes/{self.budare.pk}/resenas").json()
            return [(resena["es_mia"], resena["ya_la_reporte"]) for resena in lista]

        self.assertEqual(marcas(self.maria), [(True, False), (False, True)])
        self.assertEqual(marcas(self.client), [(False, False), (False, False)])


class ResponderTest(ConMaria):
    """RF-21 y RN-03."""

    def setUp(self):
        super().setUp()
        self.ramon = Usuario.objects.get(correo="ramon@example.com")
        self.budare.dueno = self.ramon
        self.budare.save()
        self.dueno = self.como(self.ramon.correo)
        self.opinar()
        self.resena = self.budare.resenas.get()

    def responder(self, quien=None, texto="¡Gracias,  María!"):
        return self.enviar(f"/resenas/{self.resena.pk}/respuesta", quien or self.dueno, texto=texto)

    def test_la_respuesta_se_ve_y_la_resena_sigue_publicada(self):
        self.assertEqual(self.responder().status_code, 201)
        publicada = self.client.get(f"/restaurantes/{self.budare.pk}/resenas").json()[0]
        self.assertEqual(publicada["respuesta"]["texto"], "¡Gracias, María!")
        self.resena.refresh_from_db()
        self.assertEqual(self.resena.estado, EstadoResena.PUBLICADA)

    def test_una_sola_por_resena(self):
        self.responder()
        respuesta = self.responder(texto="Otra")
        self.assertEqual(respuesta.status_code, 409)
        self.assertEqual(respuesta.json(), {"detail": "Ya respondiste esta reseña."})

    def test_solo_el_dueno_de_ese_local(self):
        """RNF-06."""
        self.assertEqual(self.responder(self.client).status_code, 401)
        for correo in ("maria@example.com", "equipo@example.com", "rosa@example.com"):
            with self.subTest(correo=correo):
                self.assertEqual(self.responder(self.como(correo)).status_code, 403)
        self.assertFalse(hasattr(self.budare.resenas.get(), "respuesta"))

    def test_vacia_o_a_una_oculta_no_se_puede(self):
        self.assertEqual(self.responder(texto=" ").json(), {"texto": ["Escribe tu respuesta."]})
        self.budare.resenas.update(estado=EstadoResena.OCULTA)
        self.assertEqual(self.responder().status_code, 404)

    def test_con_el_local_suspendido_solo_el_dueno_ve_sus_resenas(self):
        Restaurante.objects.filter(pk=self.budare.pk).update(estado=EstadoRestaurante.SUSPENDIDO)
        direccion = f"/restaurantes/{self.budare.pk}/resenas"
        self.assertEqual(len(self.dueno.get(direccion).json()), 1)
        self.assertEqual(self.maria.get(direccion).status_code, 404)
        self.assertEqual(self.client.get(direccion).status_code, 404)
