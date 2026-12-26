import Boton from '../componentes/Boton.jsx'

export default function NoEncontrada({
  titulo = 'Esta página no existe',
  texto = 'Puede que el enlace esté mal escrito.',
  destino = '/restaurantes',
  boton = 'Ver restaurantes',
  area = 'marca',
}) {
  return (
    <section className="py-16 text-center">
      <title>{`${titulo} · Sabor Express`}</title>
      <h1 className="text-2xl font-semibold">{titulo}</h1>
      <p className="mt-2 text-tinta-suave">{texto}</p>
      <Boton a={destino} area={area} className="mt-6">
        {boton}
      </Boton>
    </section>
  )
}
