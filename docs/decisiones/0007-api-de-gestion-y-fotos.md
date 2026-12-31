# 0007 · Los permisos de la gestión y el camino de las fotos

- **Fecha:** 31 de diciembre de 2026.
- **Estado:** aceptada al unir el pull request del Hilo 8 (API de gestión).
- **Figuras:** 4, 5, 15, 16 y 19. Ninguna cambia.

## Contexto: qué necesitamos

El dueño actualiza su local (RF-19 a RF-21) y el administrador aprueba, modera y cuida el contenido (RF-22 a RF-24). Son los pedidos más delicados de la API: hay que saber quién puede hacer cada cosa. Además, por primera vez la app recibe archivos: las fotos.

## Decisión 1: dos preguntas antes de cada cambio

Es como en un edificio: una llave abre la puerta principal y otra, el apartamento.

| Pregunta | Quién la responde | Si la respuesta es no |
|---|---|---|
| ¿Qué rol tienes? | `usuario.rol` | `403`: «Tu cuenta no tiene permiso para hacer esto.» |
| ¿Ese local es tuyo? | `restaurante.dueno_id` | `403`: «Este local no es tuyo.» |

Reclamar un local da el rol de dueño, pero no el local: ese permiso llega cuando el administrador aprueba. Todo lo del administrador está bajo `/administracion/`, y una prueba recorre esas direcciones con los otros roles para comprobar que ninguna quede abierta (RNF-06).

## Decisión 2: los estados solo avanzan por las flechas de las figuras

Los pasos de las Figuras 15 y 16 están escritos en una tabla dentro del código. Lo que no tiene flecha se rechaza con `409`. Por ejemplo, para ocultar una reseña primero hay que revisarla.

Antes de decidir se **aparta la fila**, como quien toma la comanda en la mano para que nadie más la cambie. Si dos administradores deciden a la vez, el segundo se entera y no borra lo que hizo el primero.

## Decisión 3: la foto pasa por Django

```text
React  →  Django (¿es tu local?, ¿es una foto?)  →  Cloudinary
                     └→ PostgreSQL guarda solo el enlace
```

Así está en la Figura 19: el backend «guarda fotos» en Cloudinary.

| Opción | Por qué sí o por qué no |
|---|---|
| **Pasar por Django** (elegida) | Coincide con la Figura 19 y la clave nunca sale de Render |
| Subirla del navegador a Cloudinary | Aligera el servidor, pero cambia la figura y suma un paso: Django tendría que firmar un permiso para cada foto |
| Guardarla en la base de datos | Pesa mucho y llenaría el plan gratis de Supabase |

- **Límites:** JPG, PNG o WebP, hasta 5 MB y 10 fotos por local. Django mira el contenido del archivo, porque el nombre lo puede cambiar cualquiera.
- **Librería nueva:** `cloudinary`, la oficial. Firma cada pedido con la clave.
- **Al quitar una foto** también se borra de Cloudinary, si la subió la app.

## Consecuencias

**Lo bueno**

- Las reglas están en Django: valen para la app y para quien use la API por su cuenta.
- Si falta la clave de Cloudinary, solo fallan las fotos. `/salud` dice si está puesta, sin mostrarla.

**Lo que hay que cuidar**

- `CLOUDINARY_URL` se escribe en Render y en ningún otro lugar.
- Render gratis tiene poca potencia: en la Fase 4 la app debe achicar la foto antes de enviarla, como ya hace el prototipo.
- La Figura 15 termina en «se elimina» para un local suspendido. RF-22 no lo pide y ninguna pantalla lo tiene, así que no se programó: suspendido ya no lo ve nadie.
- La primera cuenta de administrador la asigna el equipo en Supabase ([cómo se hace](../../backend/README.md#la-cuenta-de-administrador)).
