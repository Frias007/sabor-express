# usuarios · Usuarios y sesiones

Aquí está lo que tiene que ver con la cuenta de cada persona: registrarse, iniciar y cerrar sesión, sus favoritos y el saludo de su región (RF-10, RF-14 y RF-25). Las direcciones están en el [README del backend](../README.md#la-cuenta-y-la-sesión).

## Requisitos que cubre

| Código | Qué permite | Prioridad |
|---|---|---|
| RF-10 | Registrarse e iniciar sesión con correo y contraseña | Must |
| RF-14 | Guardar restaurantes favoritos | Could |
| RF-25 | Saludar según la región, por ejemplo «¡Épale, llanero!» en Barinas | Could |

## Cómo funciona

- **La sesión (`sesion.py`):** al entrar se entrega un token y al salir se borra. Hay uno por cuenta.
- **El límite (`intentos.py`):** 5 fallos con un correo, o 30 desde una conexión, y hay que esperar 15 minutos.
- **El rol (`permisos.py`):** toda cuenta nueva es de USUARIO, aunque el pedido diga otra cosa. Pasa a DUEÑO al registrar o reclamar un local. El de ADMINISTRADOR lo [asigna el equipo](../README.md#la-cuenta-de-administrador).
- **El saludo:** el de la región de la persona. Sin cuenta, el del estado que elija o donde esté, y si no, el de Barinas. Eso lo decide la app en el teléfono ([ficha 0015](../../docs/decisiones/0015-ubicacion-y-saludo-del-visitante.md)).
- **Las cuentas de la demo** no tienen contraseña: nadie puede entrar con ellas.

El porqué está en la [ficha 0005](../../docs/decisiones/0005-sesion-con-token.md).

## Reglas y figuras

- **RNF-06:** la contraseña se guarda como *hash*, nunca como texto, y cada actor solo entra a lo de su rol.
- **Roles (Figura 11):** USUARIO, DUEÑO y ADMINISTRADOR. El visitante no tiene cuenta.
- **Tablas (Figura 22):** `region`, `usuario` y `favorito`. El token vive en `authtoken_token`, una tabla técnica de Django REST Framework.
- **Casos de uso:** Figuras 2 y 3.
