import { useAltoEnCss } from '../lib/useAltoEnCss.js'
import { useFijada } from '../lib/useFijada.js'

// Lo que se queda arriba al bajar por la lista (ficha 0013). Son dos piezas, porque en el
// Inicio el buscador está en el saludo y los tipos de comida, más abajo: cada una se fija al
// llegar arriba. Sus medidas (--tope y --tope-fila) están en estilos.css.
//
// Van sueltas dentro de <main>: una caja «sticky» solo se queda fija dentro de la que la contiene.

// Fondo blanco de orilla a orilla. Mide igual fija que suelta, para que nada salte.
const FONDO =
  'before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 before:[clip-path:inset(0_0_-1rem)]'
const FONDO_FIJO = 'before:bg-white before:shadow-tarjeta'

// En la computadora el buscador entra en el encabezado, entre la marca y las secciones. Se
// encoge apenas lo toca, para no pasarles por encima.
const ALTO_DEL_ENCABEZADO = 64
const enComputadora = () => window.matchMedia('(min-width: 64rem)').matches
const alTocarElEncabezado = () => (enComputadora() ? ALTO_DEL_ENCABEZADO : 1)

/** «suelto» son las clases del buscador mientras está en su sitio. */
export function BuscadorFijo({ className = '', suelto = '', children }) {
  const [caja, fijada] = useFijada(alTocarElEncabezado)
  return (
    <div
      ref={caja}
      className={`barra-fija top-(--tope) z-20 -mx-4 px-4 pt-2 pb-1 fija:sticky lg:top-0 lg:z-[35] lg:py-2 ${FONDO} lg:before:hidden ${
        fijada ? `${FONDO_FIJO} lg:pointer-events-none` : ''
      } ${className}`}
    >
      <div
        className={
          fijada ? 'pointer-events-auto lg:ml-48 lg:w-68 xl:w-96' : `max-w-2xl ${suelto}`
        }
      >
        {children}
      </div>
    </div>
  )
}

export function FilaFija({ className = '', children }) {
  const [caja, fijada] = useFijada()
  const fila = useAltoEnCss('--alto-fila')
  return (
    <div
      ref={caja}
      className={`barra-fija fila-fija top-(--tope-fila) z-20 fija:sticky ${FONDO} ${fijada ? FONDO_FIJO : ''} ${className}`}
    >
      <div ref={fila} className="pb-1">
        {children}
      </div>
    </div>
  )
}
