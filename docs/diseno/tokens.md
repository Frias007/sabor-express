# Tokens de diseño

Un **token** es un nombre fijo para una decisión de diseño. En vez de decir «el naranja `#C4551F`», decimos `marca`. Es como en la cocina: todos dicen «sofrito» y saben qué lleva. Si un día cambia el naranja, se cambia en un solo lugar.

El mismo nombre se usa en el código (Tailwind) y en Figma. Los colores son los del sistema visual de los diagramas UML y del cartel.

> Cambiar un token es cambiar el diseño: requiere el «procede» de Jhonny.

## Colores

Cada área tiene un color fuerte y uno suave.

| Token | Código | Dónde se usa |
|---|---|---|
| `marca` | `#C4551F` | Botón principal, enlaces y estrellas; área de restaurantes y reseñas |
| `marca-suave` | `#FFF1E8` | Fondos de tarjetas y etiquetas de restaurantes |
| `recetas` | `#2E7D5B` | Área de recetas; mensajes de éxito |
| `recetas-suave` | `#E9F5EF` | Fondos del área de recetas |
| `cuenta` | `#2F5D8A` | Mi cuenta e inicio de sesión |
| `cuenta-suave` | `#EAF1F8` | Fondos del área de cuenta |
| `gestion` | `#6B4C9A` | Paneles del dueño y del administrador |
| `gestion-suave` | `#F1ECF8` | Fondos de los paneles |
| `destaque` | `#FFE9B8` | Avisos y resaltados (por ejemplo, el Top) |
| `tinta` | `#1F2430` | Texto principal |
| `tinta-suave` | `#4E5566` | Texto secundario |
| `superficie` | `#F4F5F7` | Fondo de secciones |
| `borde` | `#D5D9E0` | Bordes de tarjetas y separadores |
| `borde-campo` | `#858C99` | Borde de los campos de texto |
| `error` | `#B42318` | Mensajes de error |

### Contraste

El **contraste** mide cuánto se distingue un color de otro. Las pautas de accesibilidad WCAG piden al menos 4,5 a 1 para el texto normal y 3 a 1 para el borde de un campo.

- Texto blanco sobre `marca`: 4,5 a 1, justo el mínimo. No se debe aclarar ese naranja.
- Texto blanco sobre `cuenta` y `gestion`: más de 6,5 a 1.
- Sobre los fondos suaves, el texto va en `tinta` (alrededor de 14 a 1). El color fuerte se reserva para íconos y títulos grandes.
- `borde-campo` sobre blanco: más de 3 a 1. Por eso existe aparte de `borde`: deja ver dónde escribir.

## Letra

**Inter**, la misma de los diagramas. Es gratis (Google Fonts) y se lee muy bien en pantallas pequeñas.

| Uso | Tamaño | Peso | Clase de Tailwind |
|---|---|---|---|
| Saludo de Inicio («¡Épale, llanero!») | 30 px | 700 (negrita) | `text-3xl` |
| Título de pantalla | 24 px | 600 | `text-2xl` |
| Subtítulo | 20 px | 600 | `text-xl` |
| Texto normal | 16 px | 400 | `text-base` |
| Texto secundario | 14 px | 400 | `text-sm` |
| Etiquetas pequeñas (el mínimo) | 12 px | 500 | `text-xs` |

En el teléfono, el texto normal nunca baja de 16 px.

## Esquinas y sombra

| Token | Medida | Dónde se usa |
|---|---|---|
| `campo` | 12 px | Botones y campos de texto |
| `tarjeta` | 16 px | Tarjetas de restaurantes y recetas |
| `hoja` | 24 px | Ventanas y hojas que suben desde abajo (por ejemplo, al elegir carro, moto o a pie) |
| píldora | Totalmente redonda | Etiquetas, filtros y chips (`rounded-full`, que ya trae Tailwind) |
| sombra `tarjeta` | Muy suave | Tarjetas sobre el fondo |

## Espacios, toque e íconos

- **Espacios** en múltiplos de 4 px: 4, 8, 12, 16, 24, 32 y 48.
- **Margen lateral** de la pantalla: 16 px. **Entre tarjetas:** 12 px. **Dentro de una tarjeta:** 16 px.
- **Zona de toque** de al menos 44 × 44 px en botones e íconos, para pulsarlos con el dedo sin fallar.
- **Íconos** Tabler, los mismos del cartel, con trazo de 2 px.

## En el código (Tailwind CSS v4)

Este bloque se copia tal cual en el archivo de estilos del frontend. Con él, un botón se escribe `bg-marca text-white rounded-campo`, que se lee casi en español: fondo de marca, texto blanco y esquinas de campo.

```css
@import "tailwindcss";

@theme {
  /* Letra */
  --font-sans: "Inter", system-ui, sans-serif;

  /* Colores de área: fuerte y suave */
  --color-marca: #C4551F;
  --color-marca-suave: #FFF1E8;
  --color-recetas: #2E7D5B;
  --color-recetas-suave: #E9F5EF;
  --color-cuenta: #2F5D8A;
  --color-cuenta-suave: #EAF1F8;
  --color-gestion: #6B4C9A;
  --color-gestion-suave: #F1ECF8;
  --color-destaque: #FFE9B8;

  /* Neutros y estados */
  --color-tinta: #1F2430;
  --color-tinta-suave: #4E5566;
  --color-superficie: #F4F5F7;
  --color-borde: #D5D9E0;
  --color-borde-campo: #858C99;
  --color-error: #B42318;

  /* Esquinas */
  --radius-campo: 12px;
  --radius-tarjeta: 16px;
  --radius-hoja: 24px;

  /* Sombra */
  --shadow-tarjeta: 0 2px 8px rgb(31 36 48 / 0.08);
}
```

## En Figma

Para la Entrega 4, los tokens se cargan con los mismos nombres en el archivo «Sabor Express · Pantallas»: 15 variables de color (`color/marca`, `color/recetas`…) y tres de esquinas (`radio/campo` = 12, `radio/tarjeta` = 16 y `radio/hoja` = 24).
