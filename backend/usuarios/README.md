# usuarios · Usuarios y sesiones

Aquí irá todo lo que tiene que ver con la cuenta de cada persona: registrarse, iniciar sesión, su rol y su región.

## Requisitos que cubre

| Código | Qué permite | Prioridad |
|---|---|---|
| RF-10 | Registrarse e iniciar sesión con correo y contraseña | Must |
| RF-14 | Guardar restaurantes favoritos | Could |
| RF-25 | Saludar según la región, por ejemplo «¡Épale, llanero!» en Barinas | Could |

## Reglas y figuras

- **RNF-06:** la contraseña se guarda como *hash*, nunca como texto, y cada actor solo entra a lo de su rol.
- **Roles (Figura 11):** USUARIO, DUEÑO y ADMINISTRADOR. El visitante no tiene cuenta.
- **Tablas (Figura 22):** `region`, `usuario` y `favorito`.
- **Casos de uso:** Figuras 2 y 3.
