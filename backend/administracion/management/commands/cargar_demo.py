"""Llena una base vacía con los datos de la demo: «python manage.py cargar_demo».

Los datos están en administracion/demo/. Todo se guarda junto o no se guarda nada: si una
fila rompe una regla, la base queda como estaba.
"""

import json
from datetime import datetime, time
from pathlib import Path

from django.contrib.gis.geos import Point
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from recetas.models import (
    CategoriaReceta,
    Ingrediente,
    Receta,
    RecetaCategoria,
    RecetaGuardada,
    RecetaIngrediente,
    ValoracionReceta,
)
from resenas.models import Reporte, Resena, Respuesta, Visita
from resenas.valoracion import promedio_bayesiano
from restaurantes.models import (
    Categoria,
    FotoRestaurante,
    HorarioRestaurante,
    OrigenTasa,
    Producto,
    ReclamoRestaurante,
    Restaurante,
    RestauranteCategoria,
    TasaCambio,
)
from usuarios.models import Favorito, Region, Usuario

CARPETA = Path(__file__).resolve().parents[2] / "demo"


def leer(nombre):
    return json.loads((CARPETA / f"{nombre}.json").read_text(encoding="utf-8"))


def guardar(modelo, **datos):
    """Revisa la fila con las reglas del modelo y la guarda (RNF-08)."""
    fila = modelo(**datos)
    fila.full_clean()
    fila.save()
    return fila


def mediodia(fecha):
    """Los datos de ejemplo traen el día, pero no la hora: se usa el mediodía de Barinas."""
    return timezone.make_aware(datetime.combine(datetime.fromisoformat(fecha), time(12)))


class Command(BaseCommand):
    help = "Carga los datos de la demo en una base vacía."

    @transaction.atomic
    def handle(self, **opciones):
        if Region.objects.exists() or Restaurante.objects.exists():
            self.stdout.write("La base ya tiene datos. No se cambió nada.")
            return

        self.regiones = {fila["estado"]: guardar(Region, **fila) for fila in leer("regiones")}
        self.usuarios = {fila["correo"]: self.crear_usuario(fila) for fila in leer("usuarios")}
        for fila in leer("tasas"):
            fila["registrada_por"] = self.usuarios[fila["registrada_por"]]
            guardar(TasaCambio, origen=OrigenTasa.MANUAL, **fila)

        categorias = leer("categorias")
        self.categorias = {
            nombre: guardar(Categoria, nombre=nombre) for nombre in categorias["restaurantes"]
        }
        self.categorias_receta = {
            nombre: guardar(CategoriaReceta, nombre=nombre) for nombre in categorias["recetas"]
        }
        self.restaurantes = {
            fila["nombre"]: self.crear_restaurante(fila) for fila in leer("restaurantes")
        }
        self.crear_recetas(**leer("recetas"))
        self.crear_guardados()

        self.stdout.write(
            self.style.SUCCESS(
                f"Listo: {len(self.restaurantes)} restaurantes, {len(self.recetas)} recetas "
                f"y {len(self.usuarios)} cuentas de ejemplo."
            )
        )

    def crear_usuario(self, fila):
        # Sin contraseña: nadie puede entrar con estas cuentas, porque el repositorio es público.
        return Usuario.objects.create_user(
            fila["correo"],
            nombre=fila["nombre"],
            rol=fila["rol"],
            region=self.regiones[fila["region"]],
        )

    def crear_restaurante(self, fila):
        restaurante = guardar(
            Restaurante,
            nombre=fila["nombre"],
            descripcion=fila["descripcion"],
            direccion=fila["direccion"],
            ubicacion=Point(fila["longitud"], fila["latitud"], srid=4326),
            telefono=fila["telefono"],
            ofrece_delivery=fila["ofrece_delivery"],
            estado=fila["estado"],
            dueno=self.usuarios[fila["dueno"]] if fila["dueno"] else None,
        )
        for nombre in fila["categorias"]:
            guardar(
                RestauranteCategoria, restaurante=restaurante, categoria=self.categorias[nombre]
            )
        for turno in fila["horarios"]:
            for dia in turno["dias"]:
                guardar(
                    HorarioRestaurante,
                    restaurante=restaurante,
                    dia=dia,
                    abre=time.fromisoformat(turno["abre"]),
                    cierra=time.fromisoformat(turno["cierra"]),
                )
        for orden, url in enumerate(fila["fotos"], start=1):
            guardar(FotoRestaurante, restaurante=restaurante, url=url, orden=orden)
        for plato in fila["menu"]:
            guardar(Producto, restaurante=restaurante, **plato)
        for resena in fila["resenas"]:
            self.crear_resena(restaurante, resena)
        for reclamo in fila["reclamos"]:
            guardar(
                ReclamoRestaurante,
                restaurante=restaurante,
                usuario=self.usuarios[reclamo["usuario"]],
                fecha=mediodia(reclamo["fecha"]),
                mensaje=reclamo["mensaje"],
            )
        return restaurante

    def crear_resena(self, restaurante, fila):
        usuario = self.usuarios[fila["usuario"]]
        fecha = mediodia(fila["fecha"])
        if fila["visita_verificada"]:
            # Detrás de cada reseña verificada hay una visita confirmada (RN-02).
            guardar(Visita, usuario=usuario, restaurante=restaurante, fecha=fecha, confirmada=True)
        resena = guardar(
            Resena,
            usuario=usuario,
            restaurante=restaurante,
            fecha=fecha,
            estrellas=fila["estrellas"],
            comentario=fila["comentario"],
            visita_verificada=fila["visita_verificada"],
            estado=fila["estado"],
        )
        if respuesta := fila["respuesta"]:
            guardar(
                Respuesta,
                resena=resena,
                fecha=mediodia(respuesta["fecha"]),
                texto=respuesta["texto"],
            )
        for reporte in fila["reportes"]:
            guardar(
                Reporte,
                resena=resena,
                usuario=self.usuarios[reporte["usuario"]],
                fecha=mediodia(reporte["fecha"]),
                motivo=reporte["motivo"],
            )

    def crear_recetas(self, ingredientes_basicos, recetas):
        self.ingredientes = {
            nombre: guardar(Ingrediente, nombre=nombre, es_basico=True)
            for nombre in ingredientes_basicos
        }
        self.recetas = {}
        for fila in recetas:
            self.recetas[fila["nombre"]] = self.crear_receta(fila)

    def crear_receta(self, fila):
        estrellas = [valoracion["estrellas"] for valoracion in fila["valoraciones"]]
        origen = fila["receta_origen"]
        receta = guardar(
            Receta,
            nombre=fila["nombre"],
            preparacion="\n".join(fila["preparacion"]),
            porciones=fila["porciones"],
            es_tipica=fila["es_tipica"],
            valoracion=promedio_bayesiano(sum(estrellas), len(estrellas)),
            autor=self.usuarios[fila["autor"]],
            receta_origen=self.recetas[origen] if origen else None,
        )
        for nombre in fila["categorias"]:
            guardar(RecetaCategoria, receta=receta, categoria=self.categorias_receta[nombre])
        for ingrediente in fila["ingredientes"]:
            guardar(
                RecetaIngrediente,
                receta=receta,
                ingrediente=self.ingrediente_llamado(ingrediente["nombre"]),
                cantidad=ingrediente["cantidad"],
                unidad=ingrediente["unidad"],
            )
        for valoracion in fila["valoraciones"]:
            guardar(
                ValoracionReceta,
                receta=receta,
                usuario=self.usuarios[valoracion["usuario"]],
                estrellas=valoracion["estrellas"],
                comentario=valoracion["comentario"],
            )
        return receta

    def ingrediente_llamado(self, nombre):
        if nombre not in self.ingredientes:
            self.ingredientes[nombre] = guardar(Ingrediente, nombre=nombre)
        return self.ingredientes[nombre]

    def crear_guardados(self):
        for fila in leer("usuarios"):
            usuario = self.usuarios[fila["correo"]]
            for nombre in fila["favoritos"]:
                guardar(Favorito, usuario=usuario, restaurante=self.restaurantes[nombre])
            for nombre in fila["recetas_guardadas"]:
                guardar(RecetaGuardada, usuario=usuario, receta=self.recetas[nombre])
