import { IconChefHat } from '@tabler/icons-react'
import { createElement } from 'react'
import { iconoDe } from '../lib/tiposDeComida.js'

/**
 * El ícono de un tipo de comida, el mismo en Restaurantes y en Recetas. Uno que agregue el
 * administrador lleva el gorro de cocinero.
 */
export default function IconoDeComida({ nombre, ...resto }) {
  return createElement(iconoDe(nombre) ?? IconChefHat, { stroke: 1.75, 'aria-hidden': true, ...resto })
}
