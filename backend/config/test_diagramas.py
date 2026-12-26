"""Compara la base de datos, tabla por tabla, con las Figuras 22 a 24.

Lee las fuentes de docs/diagramas y le pregunta a PostgreSQL qué creó. Si alguien cambia un
modelo y olvida el diagrama, o al revés, esta prueba falla y dice dónde.
"""

import re
from collections import Counter
from pathlib import Path

from django.apps import apps
from django.db import connection
from django.test import TestCase

FUENTES = Path(__file__).resolve().parents[2] / "docs" / "diagramas" / "fuentes"
FIGURAS = [
    "figura-22-er-restaurantes.dot",
    "figura-23-er-resenas.dot",
    "figura-24-er-recetas.dot",
]

# Cómo escribe PostgreSQL los tipos que el diagrama nombra de forma corta.
TIPOS = {
    "serial": "integer que aumenta solo",
    "int": "integer",
    "timestamp": "timestamp with time zone",
    "time": "time without time zone",
    "geography(Point)": "geography(Point,4326)",
}

COLUMNAS = """
    SELECT tabla.relname, columna.attname,
           format_type(columna.atttypid, columna.atttypmod)
               || CASE WHEN columna.attidentity <> '' THEN ' que aumenta solo' ELSE '' END,
           EXISTS (SELECT 1 FROM pg_constraint r WHERE r.conrelid = tabla.oid
                   AND r.contype = 'p' AND columna.attnum = ANY (r.conkey)),
           EXISTS (SELECT 1 FROM pg_constraint r WHERE r.conrelid = tabla.oid
                   AND r.contype = 'f' AND columna.attnum = ANY (r.conkey)),
           EXISTS (SELECT 1 FROM pg_constraint r WHERE r.conrelid = tabla.oid
                   AND r.contype = 'u' AND r.conkey = ARRAY[columna.attnum])
    FROM pg_class tabla JOIN pg_attribute columna ON columna.attrelid = tabla.oid
    WHERE tabla.relname = ANY (%s) AND tabla.relkind = 'r'
      AND columna.attnum > 0 AND NOT columna.attisdropped
"""

# De cada clave foránea: a qué tabla apunta, desde cuál, y si puede quedar vacía.
RELACIONES = """
    SELECT padre.relname, hija.relname, NOT columna.attnotnull
    FROM pg_constraint r
    JOIN pg_class hija ON hija.oid = r.conrelid
    JOIN pg_class padre ON padre.oid = r.confrelid
    JOIN pg_attribute columna ON columna.attrelid = hija.oid AND columna.attnum = r.conkey[1]
    WHERE r.contype = 'f' AND hija.relname = ANY (%s)
"""


def texto(html):
    return re.sub(r"<[^>]+>", "", html)


def columnas_del_diagrama(fuente):
    """Lee cada tabla dibujada: {tabla: {columna: (tipo, es PK, es FK, es única)}}."""
    tablas = {}
    for nombre, dibujo in re.findall(r"^  (\w+) \[label=<(<TABLE.*</TABLE>)>\]$", fuente, re.M):
        if "dashed" in dibujo:  # Borde punteado: el detalle está en otra figura.
            continue
        tablas[nombre] = {}
        for fila in re.findall(r"<TR>(.*?)</TR>", dibujo)[1:]:
            claves, columna, tipo = map(texto, re.findall(r"<TD[^>]*>(.*?)</TD>", fila))
            corto = tipo.removesuffix(" único").replace("varchar", "character varying")
            tablas[nombre][columna] = (
                TIPOS.get(corto, corto),
                "PK" in claves,
                "FK" in claves,
                tipo.endswith("único"),
            )
    return tablas


def relaciones_del_diagrama(fuente):
    """Lee cada línea: (tabla a la que apunta, tabla que la usa, si puede quedar vacía)."""
    lineas = re.findall(
        r"^  (\w+)(?::n)? -> (\w+)(?::n)? \[dir=both, arrowtail=(\w+), arrowhead=(\w+)",
        fuente,
        re.M,
    )
    for desde, hasta, cola, punta in lineas:
        # La pata de gallo («crow») está del lado de la tabla que lleva la clave foránea.
        if cola.startswith("crow"):
            desde, hasta, cola = hasta, desde, punta
        yield desde, hasta, cola == "teeodot"


class DiagramasTest(TestCase):
    @classmethod
    def setUpTestData(cls):
        fuentes = [(FUENTES / figura).read_text(encoding="utf-8") for figura in FIGURAS]
        cls.columnas = {}
        cls.relaciones = Counter()
        for fuente in fuentes:
            cls.columnas |= columnas_del_diagrama(fuente)
            cls.relaciones.update(relaciones_del_diagrama(fuente))

    def consultar(self, sql):
        with connection.cursor() as cursor:
            cursor.execute(sql, [list(self.columnas)])
            return cursor.fetchall()

    def test_las_mismas_22_tablas(self):
        nuestros = ["usuarios", "restaurantes", "resenas", "recetas", "administracion"]
        tablas = {
            modelo._meta.db_table
            for app in nuestros
            for modelo in apps.get_app_config(app).get_models()
        }
        self.assertEqual(len(tablas), 22)
        self.assertEqual(tablas, set(self.columnas))

    def test_las_mismas_columnas(self):
        en_la_base = {tabla: {} for tabla in self.columnas}
        for tabla, columna, *detalle in self.consultar(COLUMNAS):
            en_la_base[tabla][columna] = tuple(detalle)
        for tabla, columnas in self.columnas.items():
            with self.subTest(tabla=tabla):
                self.assertEqual(columnas, en_la_base[tabla])

    def test_las_mismas_relaciones(self):
        self.assertEqual(self.relaciones, Counter(self.consultar(RELACIONES)))
