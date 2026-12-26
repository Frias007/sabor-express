import { IconToolsKitchen2 } from '@tabler/icons-react'

/** Foto de un local o, si todavía no tiene, un fondo con el ícono de restaurantes. */
export default function Foto({ url, alt, className = '', ...resto }) {
  if (url) return <img src={url} alt={alt} className={className} {...resto} />
  return (
    <span className={`grid place-items-center bg-marca-suave text-marca ${className}`}>
      <IconToolsKitchen2 size={40} aria-hidden />
      <span className="sr-only">Sin foto todavía</span>
    </span>
  )
}
