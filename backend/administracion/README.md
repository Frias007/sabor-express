# administracion · Administración

Aquí irá lo que hace el administrador: aprobar restaurantes, moderar comentarios y mantener el contenido de la app.

## Requisitos que cubre

| Código | Qué permite | Prioridad |
|---|---|---|
| RF-22 | Aprobar, rechazar o suspender restaurantes | Must |
| RF-23 | Revisar los reportes y ocultar reseñas falsas u ofensivas | Must |
| RF-24 | Gestionar categorías, recetas típicas y saludos regionales | Should |

## Reglas y figuras

- **RN-04:** una reseña oculta deja de contar para la valoración del restaurante.
- **RN-06:** un restaurante nuevo no se ve hasta que el administrador lo aprueba.
- **RNF-06:** solo entra quien tiene el rol ADMINISTRADOR.
- **Tablas:** no tiene tablas propias. Trabaja sobre las de los otros módulos.
- **Casos de uso y estados:** Figuras 5, 15 y 16.
