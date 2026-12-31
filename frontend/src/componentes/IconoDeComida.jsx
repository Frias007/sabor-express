import {
  IconCake,
  IconCheese,
  IconChefHat,
  IconEggFried,
  IconFish,
  IconGrill,
  IconMeat,
  IconPepper,
  IconPizza,
  IconSoup,
  IconToolsKitchen3,
} from '@tabler/icons-react'

const ICONOS = {
  Pizzas: IconPizza,
  'Comida criolla': IconPepper,
  'Parrilla y carnes': IconGrill,
  Pollo: IconMeat,
  'Pescados y mariscos': IconFish,
  Desayunos: IconEggFried,
  'Platos fuertes': IconToolsKitchen3,
  Sopas: IconSoup,
  'Para picar': IconCheese,
  Dulces: IconCake,
}

/**
 * El ícono de un tipo de comida, el mismo en Restaurantes y en Recetas. Uno que agregue el
 * administrador lleva el gorro de cocinero.
 */
export default function IconoDeComida({ nombre, ...resto }) {
  const Icono = ICONOS[nombre] ?? IconChefHat
  return <Icono stroke={1.75} aria-hidden {...resto} />
}
