import {
  IconCake,
  IconCheese,
  IconEggFried,
  IconFish,
  IconGrill,
  IconMeat,
  IconPepper,
  IconPizza,
  IconSoup,
  IconToolsKitchen3,
} from '@tabler/icons-react'

/**
 * Los tipos de comida, con su ícono y en el orden en que se ven en toda la app (ficha 0012).
 * Para cambiar el orden se mueve una línea de aquí, y cambia en todas las pantallas.
 */
const TIPOS = new Map([
  // Primero qué se come, de lo más típico de Barinas a lo menos.
  ['Comida criolla', IconPepper],
  ['Parrilla y carnes', IconGrill],
  ['Pescados y mariscos', IconFish],
  ['Pizzas', IconPizza],
  ['Pollo', IconMeat],
  // Después el momento de comer, en el orden del día.
  ['Desayunos', IconEggFried],
  ['Platos fuertes', IconToolsKitchen3],
  ['Sopas', IconSoup],
  ['Para picar', IconCheese],
  ['Dulces', IconCake],
])

const NOMBRES = [...TIPOS.keys()]

/** Los que agregue el administrador no están en la tabla: van al final. */
const puesto = ({ nombre }) => (TIPOS.has(nombre) ? NOMBRES.indexOf(nombre) : NOMBRES.length)

/** Copia de la lista en el orden de la app. Los nuevos conservan el orden en que se crearon. */
export const enOrdenDeComida = (tipos = []) => tipos.toSorted((a, b) => puesto(a) - puesto(b))

// Casi todos los locales lo tienen, así que tocarlo no ayuda a elegir. El tipo sigue existiendo:
// lo usan Recetas, los perfiles y el panel del dueño. Para que vuelva, se borra de aquí.
const SIN_BOTON = ['Platos fuertes']

/** Si vale la pena como botón para filtrar restaurantes. */
export const ayudaAElegir = ({ nombre }) => !SIN_BOTON.includes(nombre)

export const iconoDe = (nombre) => TIPOS.get(nombre)
