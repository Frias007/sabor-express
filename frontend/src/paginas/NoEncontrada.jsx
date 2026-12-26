import { Link } from 'react-router'

export default function NoEncontrada({
  titulo = 'Esta página no existe',
  texto = 'Puede que el enlace esté mal escrito.',
}) {
  return (
    <section className="py-16 text-center">
      <title>{`${titulo} · Sabor Express`}</title>
      <h1 className="text-2xl font-semibold">{titulo}</h1>
      <p className="mt-2 text-tinta-suave">{texto}</p>
      <Link
        to="/restaurantes"
        className="mt-6 inline-flex min-h-11 items-center rounded-campo bg-marca px-4 font-semibold text-white"
      >
        Ver restaurantes
      </Link>
    </section>
  )
}
