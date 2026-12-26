# 0002 · Las pantallas se construyen primero en React y después se pasan a Figma

- **Fecha:** 25 de diciembre de 2026.
- **Estado:** aceptada al unir el pull request del Hilo 2 (Inicio y Restaurantes).
- **Figura:** 20 (mapa de pantallas).

## Contexto: qué necesitamos

El 5 de enero de 2027 se entrega el diseño de pantallas (Entrega 4) y ese día la app ya debe funcionar. La propuesta y la ERS nombran Figma como herramienta de diseño. El camino habitual es dibujar todo en Figma y luego programarlo, pero eso es hacer las pantallas dos veces, y hay diez días.

## Decisión: qué elegimos

1. Las pantallas se construyen directamente como un **prototipo en React**, con los [tokens](../diseno/tokens.md) y datos de ejemplo. Un prototipo es una primera versión que se puede tocar, aunque por dentro todavía no esté completa.
2. Cada pull request se ve en una **vista previa de Netlify**: una dirección temporal para probarlo en el teléfono antes de unirlo.
3. Ese prototipo no se bota: en la Fase 4 se conecta con la API y se convierte en el frontend.
4. **Figma sigue siendo herramienta del proyecto.** Para la Entrega 4 se le pasan las capturas de las pantallas, el mapa de navegación (Figura 20) y los tokens con sus mismos nombres.

## Cómo se separa el prototipo de la app real

Las pantallas (el mesonero) solo hablan con `frontend/src/lib/api.js` (la ventanilla). Hoy responde una cocina de ejemplo, en `frontend/src/ejemplo/`. En la Fase 4 responde Django, se borra esa carpeta y las pantallas casi no cambian.

## Por qué y qué descartamos

| Opción | Por qué sí o por qué no |
|---|---|
| **React primero, Figma después** (elegida) | Se diseña una sola vez, se prueba en teléfonos reales y lo que se aprueba es lo que se publica |
| Figma primero, React después | Es el orden clásico y sirve cuando hay más tiempo. Aquí duplicaba el trabajo y un dibujo no muestra si un botón se alcanza con el dedo |
| Solo React, sin Figma | Contradice la propuesta y la ERS, y la Entrega 4 necesita láminas para mostrar |

## Consecuencias

**Lo bueno**

- Se revisa tocando, no imaginando.
- Los colores y tamaños del diseño y del código no se separan: salen de los mismos tokens.

**Lo que hay que cuidar**

- Hay locales reales y locales inventados. Los inventados llevan la etiqueta «Ejemplo» y el pie de la app lo explica; se quitan antes de la publicación final.
- Si una pantalla cambia después de pasarla a Figma, hay que actualizar la captura. Por eso Figma se hace el 4 de enero, con la app lista.
