// Los colores de cada área (docs/diseno/tokens.md), con sus clases completas:
// Tailwind solo prepara las clases que ve escritas enteras en el código.
export const AREAS = {
  marca: {
    fuerte: 'bg-marca text-white',
    suave: 'bg-marca-suave',
    texto: 'text-marca',
    borde: 'border-marca',
    marcada: 'has-checked:border-marca has-checked:bg-marca has-checked:text-white',
    acento: 'accent-marca',
  },
  recetas: {
    fuerte: 'bg-recetas text-white',
    suave: 'bg-recetas-suave',
    texto: 'text-recetas',
    borde: 'border-recetas',
    marcada: 'has-checked:border-recetas has-checked:bg-recetas has-checked:text-white',
    acento: 'accent-recetas',
  },
  cuenta: {
    fuerte: 'bg-cuenta text-white',
    suave: 'bg-cuenta-suave',
    texto: 'text-cuenta',
    borde: 'border-cuenta',
    marcada: 'has-checked:border-cuenta has-checked:bg-cuenta has-checked:text-white',
    acento: 'accent-cuenta',
  },
  gestion: {
    fuerte: 'bg-gestion text-white',
    suave: 'bg-gestion-suave',
    texto: 'text-gestion',
    borde: 'border-gestion',
    marcada: 'has-checked:border-gestion has-checked:bg-gestion has-checked:text-white',
    acento: 'accent-gestion',
  },
}
