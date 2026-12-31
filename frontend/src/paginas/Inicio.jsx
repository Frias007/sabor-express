import { IconSoup, IconTrophy, IconUser } from '@tabler/icons-react'
import { useMemo, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import Acceso from '../componentes/Acceso.jsx'
import { BuscadorFijo, FilaFija } from '../componentes/BarraFija.jsx'
import Boton from '../componentes/Boton.jsx'
import Buscador from '../componentes/Buscador.jsx'
import { Esperando } from '../componentes/Datos.jsx'
import Pildoras from '../componentes/Pildoras.jsx'
import TarjetaRestaurante from '../componentes/TarjetaRestaurante.jsx'
import {
  buscarRestaurantes,
  obtenerCategoriasParaFiltrar,
  obtenerSaludo,
  obtenerTop,
} from '../lib/api.js'
import { conCambio } from '../lib/filtros.js'
import { contar } from '../lib/formatos.js'
import { espacioDe, useSesion } from '../lib/sesion.js'
import { useUbicacion } from '../lib/ubicacion.js'
import { useConsulta } from '../lib/useConsulta.js'
import { volverALaLista } from '../lib/volverALaLista.js'

// Sin cuenta no sabemos de dónde es la persona: Django la saluda como en Barinas, donde
// comienza Sabor Express. Mientras contesta, el saludo es este.
const SALUDO_DE_BARINAS = '¡Épale, llanero!'

// Cuántos locales se ven de una vez; los demás salen con «Ver más locales».
const DE_A_CUANTOS = 10
const EN_EL_TOP = 5

const TEXTO_POR_ROL = {
  USUARIO: 'Tus favoritos, tus recetas y tus datos.',
  DUEÑO: 'Actualiza tu local y responde a tus clientes.',
  ADMINISTRADOR: 'Revisa locales, reportes y la tasa del día.',
}

/**
 * Inicio: saludo regional (RF-25), los restaurantes a la vista (RF-02 a RF-04) y acceso a
 * cada sección (Figura 20).
 *
 * Lo elegido vive en la dirección (?top=1 o ?categoria=6): así, al volver de un local, la
 * lista sigue igual.
 */
export default function Inicio() {
  const navegar = useNavigate()
  const { punto } = useUbicacion()
  const { usuario } = useSesion()
  const { datos: region } = useConsulta(obtenerSaludo)
  const saludo = (usuario?.region ?? region)?.saludo ?? SALUDO_DE_BARINAS
  const { datos: categorias = [] } = useConsulta(obtenerCategoriasParaFiltrar)

  const [parametros, setParametros] = useSearchParams()
  const enTop = parametros.get('top') === '1'
  const categoria = enTop ? null : Number(parametros.get('categoria')) || null
  const visibles = Math.max(Number(parametros.get('ver')) || 0, DE_A_CUANTOS)

  const consulta = useConsulta(
    enTop ? obtenerTop : buscarRestaurantes,
    useMemo(
      () =>
        enTop ? { punto, cantidad: EN_EL_TOP } : { punto, categoria, orden: 'valoracion' },
      [punto, enTop, categoria],
    ),
  )
  const { datos: restaurantes, atrasados } = consulta

  // En el Top importa el puesto: es una lista numerada.
  const Lista = enTop ? 'ol' : 'ul'

  // «replace» evita que cada toque sume un paso al botón de volver.
  const cambiar = (nuevos) => setParametros(nuevos, { replace: true })
  const comienzo = useRef(null)
  const elegir = (valor) => {
    cambiar(valor === 'top' ? { top: 1 } : valor ? { categoria: valor } : {})
    volverALaLista(comienzo.current)
  }
  const verMas = () =>
    cambiar(conCambio(new URLSearchParams(window.location.search), 'ver', visibles + DE_A_CUANTOS))

  const buscar = (texto) =>
    navegar(texto ? `/restaurantes?${new URLSearchParams({ q: texto })}` : '/restaurantes')

  return (
    <>
      <title>Sabor Express · Dónde comer en Barinas</title>

      {/* El buscador va aparte, encima del hueco de abajo, para poder quedarse fijo al bajar. */}
      <div className="rounded-hoja bg-marca-suave p-5 pb-22 md:p-10 md:pb-27">
        <h1 className="min-h-9 text-3xl font-bold">{saludo}</h1>
        <p className="mt-1">¿Qué se te antoja hoy en Barinas?</p>
      </div>
      <BuscadorFijo className="-mt-19 md:-mt-24" suelto="mx-5 md:mx-10">
        <Buscador alBuscar={buscar} />
      </BuscadorFijo>

      <div className="mt-7 md:mt-12 lg:mt-11">
        <Acceso
          a="/recetas"
          area="recetas"
          Icono={IconSoup}
          titulo="¿Hoy cocinas tú?"
          texto="Consigue recetas con lo que tienes en casa."
        />
      </div>

      <h2 className="mt-6 mb-2 text-xl font-semibold">Restaurantes</h2>
      <FilaFija>
        <Pildoras
          etiqueta="Tipos de comida"
          opciones={[
            { valor: null, nombre: 'Todos' },
            { valor: 'top', nombre: 'Top', Icono: IconTrophy },
            ...categorias.map(({ id, nombre }) => ({ valor: id, nombre })),
          ]}
          elegida={enTop ? 'top' : categoria}
          alElegir={elegir}
        />
      </FilaFija>
      <div className="mt-1 grid gap-3">
        <div
          ref={comienzo}
          className="flex scroll-mt-[calc(var(--tapado)+0.25rem)] items-center justify-between gap-4"
        >
          <p role="status" className="font-semibold">
            {atrasados
              ? 'Buscando…'
              : restaurantes &&
                (enTop ? 'Los mejor valorados' : contar(restaurantes.length, 'local', 'locales'))}
          </p>
          {enTop && (
            <Link
              to="/top"
              className="-my-2.5 inline-flex min-h-11 items-center font-medium text-marca underline-offset-4 hover:underline"
            >
              ¿Cómo se elige?
            </Link>
          )}
        </div>
        <Esperando consulta={consulta} />
        {restaurantes?.length === 0 && !atrasados && (
          <div className="rounded-tarjeta bg-superficie px-5 py-10 text-center">
            <h3 className="text-xl font-semibold">Aún no hay locales aquí</h3>
            <p className="mt-2 mb-6 text-tinta-suave">
              Prueba con otro tipo de comida o mira todos los locales.
            </p>
            <Boton onClick={() => elegir(null)}>Ver todos</Boton>
          </div>
        )}
        <Lista
          className={`grid gap-3 md:grid-cols-2 lg:grid-cols-3 ${atrasados ? 'opacity-50' : ''}`}
        >
          {restaurantes?.slice(0, visibles).map((restaurante, posicion) => (
            <li key={restaurante.id}>
              <TarjetaRestaurante
                restaurante={restaurante}
                tipo={categoria}
                puesto={enTop && !atrasados ? posicion + 1 : undefined}
              />
            </li>
          ))}
        </Lista>
        {restaurantes?.length > visibles && (
          <Boton variante="borde" onClick={verMas} className="justify-self-center">
            Ver más locales
          </Boton>
        )}
      </div>

      <section className="mt-8">
        <h2 className="sr-only">Tu cuenta</h2>
        {usuario ? (
          <Acceso
            a={espacioDe(usuario)}
            area={usuario.rol === 'USUARIO' ? 'cuenta' : 'gestion'}
            Icono={IconUser}
            titulo={`Hola, ${usuario.nombre}`}
            texto={TEXTO_POR_ROL[usuario.rol]}
          />
        ) : (
          <Acceso
            a="/cuenta/entrar"
            area="cuenta"
            Icono={IconUser}
            titulo="Entra a tu cuenta"
            texto="Opina, guarda favoritos y comparte recetas."
          />
        )}
      </section>
    </>
  )
}
