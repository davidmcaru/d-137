---
name: pendientes
description: Repasa lo que queda por hacer en la sesión y lo que se preguntó y aún no tiene respuesta, sin cambiar nada. Úsala cuando la persona diga «¿qué queda pendiente?», «¿se me ha pasado algo?» o «¿qué falta por contestar?».
---

# Lo pendiente de la sesión

Es un repaso: no mueve, no guarda y no cierra nada.

1. **Repasa la conversación entera,** desde el primer mensaje, y apunta:
   - lo que se pidió y no está hecho, o está a medias;
   - las preguntas que hiciste y no tienen respuesta, también las que un mensaje posterior contestó solo en parte;
   - lo que dijiste que faltaba, que no habías podido hacer o que no habías probado;
   - lo que se dejó «para luego».

   Si la conversación se compactó, el resumen no lo dice todo: lo anterior sigue en su archivo, en
   `~/.claude/projects/<carpeta del proyecto>/<id de la sesión>.jsonl`. Búscalo ahí, sin leerlo de una vez si pesa mucho.
2. **Compruébalo en el disco.** Lo que se dio por hecho, ¿está? Si la carpeta es un repositorio, mira lo que hay sin commit y
   sin subir (`git status`), y si siguen en marcha procesos que lanzaste.
3. **Da una sola lista,** corta, en este orden y sin los apartados que queden vacíos:
   - **Sin contestar:** cada pregunta abierta, con sus opciones y la que recomiendas.
   - **A medias:** qué falta y qué pasa si se deja así.
   - **Sin probar:** lo hecho que nadie ha comprobado.
   - **Te toca a ti:** lo que solo puede hacer la persona.

   Si no queda nada, dilo en una línea.

Lo que no esté claro en la conversación ni en el disco se dice como duda, sin rellenarlo. Y si está la herramienta
`mcp__d-137__progreso`, manda las preguntas abiertas con `decisiones`, para que salgan en el panel.
