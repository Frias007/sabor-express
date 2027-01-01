# Cambios en la ERS

La **ERS** es el documento que dice qué debe hacer la app (Especificación de Requerimientos del Software, Entrega 3). Ese documento se conserva como se entregó. Aquí está el texto que cambió después, con su porqué, para que lo escrito y la app digan lo mismo.

Es como la fe de erratas de un libro: no se arranca la página, se anota qué dice ahora.

## 1 de enero de 2027: la ubicación y la tasa del BCV

Jhonny lo aprobó ese día. El código de los requisitos, su prioridad y la forma de verificarlos no cambian.

| Dónde | Decía | Dice ahora | Por qué |
|---|---|---|---|
| **RNF-07**, Cuadro 4 | La ubicación se usa solo con permiso de la persona y únicamente para calcular distancias; no se comparte con terceros. | La ubicación se usa solo con permiso de la persona y únicamente para calcular distancias **y elegir el saludo de su estado**; no se comparte con terceros. | El saludo de quien no tiene cuenta puede salir de dónde está ([ficha 0015](../decisiones/0015-ubicacion-y-saludo-del-visitante.md)) |
| **1.3**, Perspectiva del producto | Usa Google Maps para las rutas, OpenStreetMap con Leaflet para el mapa interno y Cloudinary para las fotos, y se publica en Netlify, Render y Supabase (Figuras 19 y 21 de la entrega anterior). | Usa Google Maps para las rutas, OpenStreetMap con Leaflet para el mapa interno, Cloudinary para las fotos **y DolarApi para la tasa oficial del BCV**, y se publica en Netlify, Render y Supabase (Figuras 19 y 21 de la entrega anterior, **actualizadas el 1 de enero de 2027**). | La tasa del día llega sola desde ese servicio ([ficha 0014](../decisiones/0014-tasa-del-dia-automatica.md)) |
| **1.4**, Supuestos y restricciones | …y autoriza el uso de su ubicación para calcular distancias. | …y autoriza el uso de su ubicación para calcular distancias **y elegir el saludo de su estado**. | Dice lo mismo que RNF-07 |
| **Preguntas frecuentes**, «¿Qué hacen con mi ubicación?» | Solo se usa, con tu permiso, para calcular a qué distancia están los restaurantes. No se comparte con nadie. | Solo se usa, con tu permiso, para calcular a qué distancia están los restaurantes **y saludarte como se habla en tu estado**. No se comparte con nadie. | Dice lo mismo que RNF-07 |

**Lo que no hizo falta cambiar:** «según la tasa vigente registrada en el sistema» (1.4) sigue siendo cierto. La tasa se registra en el sistema, ahora sola o a mano.

## Las figuras

Las Figuras 11, 19, 21 y 22 al día están en [docs/diagramas](../diagramas/README.md).

En la explicación de la Figura 19, el último punto ahora dice: «A la derecha, los servicios externos: Cloudinary guarda las fotos, **DolarApi da la tasa oficial del BCV**, y Leaflet, OpenStreetMap y Google Maps muestran mapas y rutas».
