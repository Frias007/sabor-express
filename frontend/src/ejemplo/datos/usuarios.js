// Tabla usuario (Figura 22), sin el campo «clave»: en el prototipo no se guarda
// ninguna contraseña. Todas las personas son inventadas y sus correos usan
// example.com, un dominio reservado para ejemplos. María Pérez es la de la Figura 14.
const usuario = (id, nombre, correo, rol = 'USUARIO', region_id = 1) => ({
  id,
  nombre,
  correo: `${correo}@example.com`,
  rol,
  region_id,
})

export const usuarios = [
  usuario(1, 'Equipo Sabor Express', 'equipo', 'ADMINISTRADOR'),
  usuario(2, 'María Pérez', 'maria'),
  usuario(3, 'Ramón Quintero', 'ramon', 'DUEÑO'), // Pizzería La Llanera
  usuario(4, 'Rosa Abreu', 'rosa', 'DUEÑO'), // El Fogón de la Abuela
  usuario(5, 'Wilmer Paredes', 'wilmer', 'DUEÑO'), // Hamburguesas Por Aprobar
  usuario(6, 'Luna Contreras', 'luna', 'DUEÑO'), // Reclama Pizzas Doña Luna
  usuario(7, 'José Gregorio M.', 'josegregorio'),
  usuario(8, 'Yuleisy R.', 'yuleisy'),
  usuario(9, 'Luis Alfredo T.', 'luisalfredo'),
  usuario(10, 'Carmen Elena S.', 'carmenelena'),
  usuario(11, 'Rafael O.', 'rafael', 'USUARIO', 2),
  usuario(12, 'Daniela V.', 'daniela', 'USUARIO', 3),
  usuario(13, 'Gabriela N.', 'gabriela'),
  usuario(14, 'Cuenta anónima', 'anonima'),
]

/** Con quién se puede entrar de un toque: una cuenta por cada rol (Figura 20). */
export const CUENTAS_DE_EJEMPLO = [2, 3, 1]

// Tabla favorito (Figura 22).
export const favoritos = [{ usuario_id: 2, restaurante_id: 8 }]

/**
 * Reclamos de locales que ya aparecen en la app (RF-19). La Figura 22 todavía no
 * tiene dónde guardarlos: se decide en la Fase 2 (docs/fases/README.md).
 */
export const reclamos = [
  { id: 1, restaurante_id: 12, usuario_id: 6, fecha: '2026-12-24', estado: 'PENDIENTE' },
]
