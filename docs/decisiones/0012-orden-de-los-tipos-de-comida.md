# 0012 · Un orden fijo para los tipos de comida

- **Fecha:** 31 de diciembre de 2026. Jhonny pidió un orden fijo con un criterio claro, el mismo en Inicio, Restaurantes y Recetas.
- **Estado:** aceptada al unir el pull request del Hilo 13.
- **Figuras:** ninguna cambia. No se agregó ningún campo a las tablas `categoria` (Figura 22) ni `categoria_receta` (Figura 24).

## Contexto: qué necesitamos

Los tipos de comida salían en el orden en que se crearon en la base de datos: primero Pizzas, y los desayunos después del pescado. Era un orden sin razón, como un menú con las páginas revueltas.

## Decisión

Después de «Todos» y «Top»:

| Grupo | Orden | Criterio |
|---|---|---|
| Qué se come | Comida criolla, Parrilla y carnes, Pescados y mariscos, Pizzas, Pollo | De lo más típico de Barinas a lo menos |
| En qué momento | Desayunos, Platos fuertes, Sopas, Para picar, Dulces | El orden del día |

1. **Es el mismo en toda la app:** los botones del Inicio y de Recetas, los filtros de Restaurantes, los formularios y el panel del administrador. Recetas solo tiene los del segundo grupo.
2. **También dentro de cada local.** La tarjeta muestra tres tipos: ahora salen primero los que dicen qué se come ahí.
3. **Los que agregue el administrador van al final,** en el orden en que los creó. Si uno merece otro puesto, se agrega una línea en la tabla del código.

4. **«Platos fuertes» no lleva botón en Inicio ni en Restaurantes.** Lo aprobó Jhonny. Lo tienen seis de los ocho locales, y entre ellos los cinco reales: tocarlo casi no cambia la lista. El tipo de comida no se borró: los locales lo conservan, los dueños pueden marcarlo y Recetas lo usa, porque ahí sí separa (2 de 11 recetas). Para que vuelva, se quita su nombre de `SIN_BOTON` en el mismo archivo.

Esa tabla es `frontend/src/lib/tiposDeComida.js`: ahí están juntos el orden y el ícono de cada tipo.

## Por qué, y qué descartamos

- **Pescados y mariscos antes que Pizzas.** La primera propuesta era al revés. La Cachamita Dorada vende cachama y pescados de río, y La Cascada, bagre: comida del llano. La pizza se come en cualquier ciudad. Y entre los cinco locales reales hay empate: tres venden pescado y tres venden pizza.
- **Por cantidad de locales:** cambiaría cada vez que entra uno nuevo, y la gente tendría que volver a buscar su botón. Un orden fijo se aprende.
- **Alfabético:** es fácil de explicar, pero pondría «Dulces» antes que «Parrilla y carnes».
- **Un campo `orden` en la base de datos:** el administrador podría mover los tipos desde su panel, pero cambia dos figuras ya entregadas. Para diez tipos que casi no cambian, basta una tabla en el código.

## Consecuencias

- Un enlace viejo con ese filtro, como `/?categoria=7`, sigue mostrando sus locales, aunque ningún botón aparezca activo.
- Si el administrador le cambia el nombre a un tipo, ese tipo pierde su puesto y su ícono hasta que se corrija la tabla del código.
- La API sigue respondiendo igual: quien ordena es React.
