# La barra, por dentro

Botones en pixel art encima de la caja del mensaje de Claude Code. A la izquierda, los que se ven siempre; a la derecha, las
carpetas, que despliegan debajo los suyos. Pulsar otra vez una carpeta la cierra, y pulsar un botón, también. En la terminal,
que no pinta dibujos, cada uno sale con su nombre.

Es un mod aparte del panel de D-137, del mismo repo (`barra@d-137`), y funciona sin él:

```
/plugin install barra --marketplace davidmcaru/d-137
```

## La muestra

Lo que trae es una muestra, para que cada uno la cambie por lo suyo: 30 botones que sirven en cualquier proyecto, sin nada que
configurar.

| | Carpeta | Sus botones |
|---|---|---|
| Siempre a la vista | | Mis botones (abre el archivo) y Abrir sesión |
| Corazón | Medios | Imágenes, Vídeo, Audio y Capturas |
| Lápiz | Diseño | Página, Colores, Icono, Móvil y Accesible |
| Planta | Vida | Aprender, Mi día, Publicar, Presupuesto y Viaje |
| Disquete | PC | Ordenar, Arreglar, Relevo y Mods |
| Consola | Git: mirar | Traer, Commit, Cambios, Revisar y Probar |
| Nube | Git: subir | A main, Push, Pull request, Versión y Comprobar+Push |

Ninguno manda nada por su cuenta: el texto se queda en la caja hasta que pulses Enter. Los que pueden romper algo lo piden en su
propio texto (sin forzar nunca, los originales aparte, nada sin tu sí).

## Tu archivo

Todo está en `~/.claude/barra/botones.json`: qué botones hay, qué hace cada uno, en qué carpeta va y su icono. Se crea la
primera vez, con la muestra, y al actualizar el mod no se toca. La barra lo mira cada tres segundos: un cambio se ve en todas
las sesiones abiertas sin recargar nada. Si se guarda con un error, la barra sigue como estaba y lo dice.

Si lo quieres en otro sitio, por ejemplo en el repo de tu configuración, su ruta va en la opción «Tu archivo de botones», que
se pregunta al instalar y se cambia luego en `/config`.

```json
{
  "fuera": ["mods"],
  "carpetas": [
    { "k": "textos", "nombre": "Textos", "icono": "📝", "botones": ["traducir", "corregir"] }
  ],
  "botones": {
    "mods": { "nombre": "Mods", "icono": "rombo", "recarga": true },
    "traducir": { "nombre": "Traducir", "icono": "🌍", "texto": "Traduce esto al inglés, con naturalidad: " },
    "corregir": { "nombre": "Corregir", "icono": "🔎", "texto": "Corrige la ortografía de esto y dime qué has cambiado: " }
  },
  "iconos": {
    "rombo": { "filas": ["...##...", "..#oo#..", ".#oooo#.", "#oooooo#", ".#oooo#.", "..#oo#..", "...##..."], "pal": { "#": "#1f7a36", "o": "#4cc95a" } }
  }
}
```

- **`texto`** se escribe en la caja, donde esté el cursor, sin borrar lo que haya y con un espacio si quedaría pegado a otra
  palabra. No se manda. Si acaba en dos puntos y un espacio, quedas listo para seguir la frase. También vale una orden de
  Claude Code (`/code-review`) o una skill (`Usa la skill …`).
- **`abre`** abre ese archivo, esa carpeta o ese programa como con doble clic (un `.cmd` se ejecuta). `~` es tu carpeta de
  usuario. Solo en Windows.
- **`recarga`** deja `/reload-plugins` escrito en la caja y, con el panel de D-137 instalado, en la de las demás sesiones
  abiertas.
- **`icono`**, un emoji o el nombre de uno de `iconos`. En un dibujo, cada letra de una fila es un píxel del color que diga
  `pal`, y el punto, nada. Se pinta al doble: 12 × 12 sale a 24 × 24. Pídeselos a Claude: lee el archivo y sabe seguir el estilo.
- **`muestra`**, el aviso de en medio, que al pulsarlo abre el archivo. Cuando la barra ya sea tuya, borra esa línea.

## Por dentro

- `hooks/register.tsx` lee el archivo, pinta la barra y hace lo que dice cada botón.
- `hooks/dibujo.tsx` pinta los iconos y las etiquetas en SVG. Dentro de un botón de la app no cabe un dibujo, así que encima va
  uno de caracteres en blanco, que es lo que se pulsa. Nada se puede llamar `h`: es la función con la que se arma el JSX.
- `types/index.d.ts` dice cómo es `botones.json`.
- La prueba, `Herramientas/barra.test.tsx`: se copia en la raíz de una copia de la carpeta `barra` y se pasa con
  `claude plugin test <esa copia>`.
