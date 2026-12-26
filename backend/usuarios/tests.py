from django.contrib.auth import authenticate
from django.db import IntegrityError, transaction
from django.test import TestCase

from .models import Region, Rol, Usuario


class UsuarioTest(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.barinas = Region.objects.create(estado="Barinas", saludo="¡Épale, llanero!")
        cls.maria = Usuario.objects.create_user(
            "Maria@Example.com", "una-clave-larga", nombre="María Pérez", region=cls.barinas
        )

    def test_la_clave_se_guarda_como_hash(self):
        """RNF-06: ni el administrador de la base puede leer la contraseña."""
        self.assertNotIn("una-clave-larga", self.maria.password)
        self.assertTrue(self.maria.check_password("una-clave-larga"))

    def test_entra_con_su_correo_sin_importar_las_mayusculas(self):
        self.assertEqual(self.maria.correo, "maria@example.com")
        for correo in ["maria@example.com", "MARIA@example.com"]:
            self.assertEqual(authenticate(username=correo, password="una-clave-larga"), self.maria)
        self.assertIsNone(authenticate(username="maria@example.com", password="otra"))

    def test_un_correo_no_se_repite(self):
        with self.assertRaises(IntegrityError), transaction.atomic():
            Usuario.objects.create_user("maria@example.com", nombre="Otra", region=self.barinas)

    def test_la_cuenta_nueva_es_de_usuario(self):
        self.assertEqual(self.maria.rol, Rol.USUARIO)

    def test_el_rol_debe_existir(self):
        with self.assertRaises(IntegrityError), transaction.atomic():
            Usuario.objects.filter(pk=self.maria.pk).update(rol="JEFE")

    def test_createsuperuser_crea_un_administrador(self):
        jefa = Usuario.objects.create_superuser(
            "jefa@example.com", "una-clave-larga", nombre="Jefa", region=self.barinas.pk
        )
        self.assertEqual(jefa.rol, Rol.ADMINISTRADOR)
        self.assertEqual(jefa.region, self.barinas)
