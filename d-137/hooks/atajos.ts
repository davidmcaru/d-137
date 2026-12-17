// Las dos skills de los botones de delante de «N sesiones», en la ficha de Todas: escriben en la caja la skill y su frase
// entera («cierra la sesión.» y «¿qué queda pendiente?»), sin mandarla. Las trae el mod (skills/cierre y skills/pendientes) y
// por eso no llevan ruta. Si tienes las tuyas, pon su nombre y la ruta de su documento, el SKILL.md de una skill de Claude Code
// o cualquier .md con el proceso («~» es tu carpeta de usuario), y escribe /reload-plugins en cada sesión abierta
export type Skill = { nombre: string; ruta?: string }
export const SKILLS = {
  cierre: { nombre: 'd-137:cierre' },
  pendientes: { nombre: 'd-137:pendientes' },
} satisfies Record<string, Skill>
// Lo que escribe su botón: «Usa la skill <nombre> (lee <ruta>): » y lo que siga
export const pide = (s: Skill, que = '') => `Usa la skill ${s.nombre}${s.ruta ? ` (lee ${s.ruta})` : ''}: ${que}`
