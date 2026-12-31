# Diseño

Aquí están las decisiones sobre cómo se ve Sabor Express.

- [tokens.md](tokens.md): colores, letra, esquinas, espacios y sombra.
- [textos.md](textos.md): el tono, las palabras de cada cosa, los botones y los errores.

## Los botones para filtrar

En toda la app son píldoras y funcionan igual. Quien aprende a usarlos en una pantalla ya sabe usarlos en las demás.

| Qué | Cómo |
|---|---|
| Forma | Píldora de 44 px de alto, con el ícono y el nombre del tipo de comida |
| Sin elegir | Fondo blanco y borde `borde-campo` |
| Elegido | Lleno con el color de su área: naranja en restaurantes y verde en recetas |
| El primero | «Todos» o «Todas», activo al entrar y sin ícono |
| Orden | Fijo: primero qué se come, de lo más típico de Barinas a lo menos; después el momento de comer, en el orden del día ([ficha 0012](../decisiones/0012-orden-de-los-tipos-de-comida.md)) |
| Al tocar | La lista de abajo cambia ahí mismo |
| Muchos | En el teléfono se deslizan con el dedo; en la computadora se ven todos |

El código es uno solo: `frontend/src/componentes/Pildoras.jsx`. Lo usan el Inicio, Restaurantes y Recetas. «Platos fuertes» solo lleva botón en Recetas ([ficha 0012](../decisiones/0012-orden-de-los-tipos-de-comida.md)).

## La barra fija

En Inicio, Restaurantes y Recetas, el buscador y los tipos de comida se quedan arriba al bajar por la lista ([ficha 0013](../decisiones/0013-barra-fija-al-bajar.md)).

| Qué | Cómo |
|---|---|
| Alto en el teléfono | 116 px: una fila para el buscador y otra para los tipos de comida |
| En la computadora | El buscador entra en el encabezado |
| Fija | Fondo blanco y sombra `tarjeta`. Suelta, sin fondo ni sombra |
| Al tocar un tipo | La lista vuelve a su comienzo |
| Con el teclado | Lo enfocado nunca queda debajo de la barra (WCAG 2.2, 2.4.11) |
| Pantalla muy baja | No se fija |

En la Fase 1 las pantallas se construyen con estos tokens, siguiendo el mapa de navegación de la Figura 20.

**Requisitos que apoya:** RNF-01 (fácil de usar), RNF-02 (se adapta a cada pantalla) y RNF-12 (tono cercano). No cubre un RF por sí solo: le da forma a las pantallas de todos.
