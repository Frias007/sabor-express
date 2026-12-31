import { useState } from 'react'
import { AreaDeTexto, Campo, Casilla, Pildoras } from '../../componentes/Campo.jsx'
import Formulario from '../../componentes/Formulario.jsx'
import { obtenerCategorias } from '../../lib/apiDeGestion.js'
import { enTelefono } from '../../lib/formatos.js'
import { useConsulta } from '../../lib/useConsulta.js'
import ElegirPunto from './ElegirPunto.jsx'

const EN_BLANCO = {
  nombre: '',
  descripcion: '',
  direccion: '',
  ubicacion: null,
  telefono: '',
  categorias: [],
  ofrece_delivery: false,
}

function desdeElLocal(local) {
  const { nombre, descripcion, direccion, ubicacion, telefono, ofrece_delivery } = local
  return {
    nombre,
    descripcion,
    direccion,
    ubicacion,
    telefono: enTelefono(telefono),
    categorias: local.categorias.map(({ id }) => id),
    ofrece_delivery,
  }
}

/** Datos de un local: sirve para registrarlo (RF-19) y para actualizarlo (RF-20). */
export default function FormularioDelLocal({ local, envio, alEnviar, boton }) {
  const [datos, setDatos] = useState(() => (local ? desdeElLocal(local) : EN_BLANCO))
  const { datos: categorias = [] } = useConsulta(obtenerCategorias)
  const cambiar = (campo) => (valor) => setDatos((actuales) => ({ ...actuales, [campo]: valor }))
  const { errores } = envio
  const nombreFijo = local?.estado === 'ACTIVO' || local?.estado === 'SUSPENDIDO'

  return (
    <Formulario
      envio={envio}
      alEnviar={() => alEnviar(datos)}
      boton={boton}
      area="gestion"
      className="grid max-w-2xl gap-5"
    >
      <Campo
        etiqueta="Nombre del local"
        ayuda={nombreFijo ? 'El nombre ya fue aprobado y no se cambia desde aquí.' : undefined}
        disabled={nombreFijo}
        maxLength={120}
        valor={datos.nombre}
        alCambiar={cambiar('nombre')}
        error={errores.nombre}
      />
      <AreaDeTexto
        etiqueta="Descripción"
        ayuda="Qué se come ahí y qué lo hace especial."
        rows={3}
        maxLength={600}
        valor={datos.descripcion}
        alCambiar={cambiar('descripcion')}
        error={errores.descripcion}
      />
      <Pildoras
        titulo="Tipo de comida"
        area="gestion"
        varias
        opciones={categorias.map(({ id, nombre }) => ({ valor: id, nombre }))}
        elegidas={datos.categorias}
        alCambiar={cambiar('categorias')}
        error={errores.categorias}
      />
      <Campo
        etiqueta="Dirección"
        placeholder="Av. 23 de Enero, frente a la plaza"
        maxLength={200}
        valor={datos.direccion}
        alCambiar={cambiar('direccion')}
        error={errores.direccion}
      />
      <ElegirPunto
        punto={datos.ubicacion}
        alElegir={cambiar('ubicacion')}
        error={errores.ubicacion}
      />
      <Campo
        etiqueta="Teléfono del local"
        ayuda="Será público. No pongas tu número personal."
        type="tel"
        placeholder="0273-1234567"
        className="max-w-xs"
        valor={datos.telefono}
        alCambiar={cambiar('telefono')}
        error={errores.telefono}
      />
      <Casilla
        etiqueta="Ofrecemos delivery"
        marcada={datos.ofrece_delivery}
        alCambiar={cambiar('ofrece_delivery')}
      />
    </Formulario>
  )
}
