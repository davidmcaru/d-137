// Lo que hay en botones.json, y lo que guarda la barra en cada sesión: los botones leídos y la carpeta abierta
// un dibujo en pixel art: cada letra de una fila es un píxel del color que diga la paleta; el punto, nada
export type Dibujo = { filas: string[]; pal: Record<string, string> }
// lo que hace: escribe un texto en la caja, abre un archivo o un programa, o deja /reload-plugins escrito en cada sesión abierta. El icono,
// el nombre de uno de `iconos` o un emoji
export type Boton = { nombre: string; icono: string } & ({ texto: string } | { abre: string } | { recarga: true })
export type Carpeta = { k: string; nombre: string; icono: string; botones: string[] }
// lo de `fuera` se ve siempre, a la izquierda; las carpetas, a la derecha; y `muestra`, si está, se lee en medio, en gris, y al pulsarlo abre el
// archivo: para decir que lo que trae es de ejemplo
export type Botones = { fuera: string[]; carpetas: Carpeta[]; botones: Record<string, Boton>; iconos: Record<string, Dibujo>; muestra?: string }

declare module 'claude-code' {
  interface PluginState {
    barra: {
      botones: Botones
      abierta: string | null
    }
  }
}
