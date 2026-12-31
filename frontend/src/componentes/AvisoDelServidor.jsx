import { IconCloudOff, IconToolsKitchen2 } from '@tabler/icons-react'
import { useServidor } from '../lib/servidor.js'

const MENSAJES = {
  despertando: {
    Icono: IconToolsKitchen2,
    titulo: 'Despertando el servidor…',
    texto: 'Puede tardar un minuto. No tienes que hacer nada: la app sigue sola.',
  },
  lento: {
    Icono: IconToolsKitchen2,
    titulo: 'Esto está tardando un poco…',
    texto: 'Seguimos intentando. No tienes que hacer nada.',
  },
  'sin-conexion': {
    Icono: IconCloudOff,
    titulo: 'No tienes internet',
    texto: 'Apenas vuelva la conexión, la app sigue sola.',
  },
}

/** Aparece arriba cuando la API tarda: Render apaga el servidor gratis si nadie lo usa. */
export default function AvisoDelServidor() {
  const aviso = useServidor()
  const { Icono, titulo, texto } = MENSAJES[aviso] ?? {}
  // La caja existe siempre: así el lector de pantalla se entera cuando llega el mensaje.
  return (
    <div role="status" className="sticky top-0 z-40 md:top-16">
      {aviso && (
        <div className="border-b border-borde bg-destaque">
          <p className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2 text-sm">
            <Icono size={22} className="shrink-0 motion-safe:animate-pulse" aria-hidden />
            <span>
              <strong className="block font-semibold">{titulo}</strong>
              {texto}
            </span>
          </p>
        </div>
      )}
    </div>
  )
}
