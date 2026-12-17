---
name: cierre
description: Deja una sesión de trabajo lista para cerrarla. Repasa lo pendiente, propone qué hacer con lo que se creó y lo que está sin guardar y, con el visto bueno de la persona, lo aplica y escribe un resumen para seguir otro día. Úsala cuando la persona diga «cierra la sesión», «vamos a cerrar» o «terminamos».
---

# Cerrar una sesión

La sesión la cierra la persona. Esto solo deja cada cosa en su sitio y por escrito.

1. **Lo pendiente,** como en la skill `pendientes` de este mismo mod.
2. **Una sola propuesta, antes de tocar nada:**
   - **Queda:** lo pendiente, y por dónde se seguiría otro día.
   - **Archivos:** los que creó o cambió la sesión. Cuáles se quedan donde están, cuáles se mueven y a dónde, y cuáles sobran
     (pruebas, copias, temporales).
   - **Git:** lo que está sin commit o sin subir, con los commits que harías.
   - **En marcha:** los servidores, las órdenes y los agentes que siguen corriendo.
   - **Aprendido:** lo que serviría otra vez, con el texto exacto y dónde iría (el `CLAUDE.md` del proyecto, su memoria o una
     skill).
3. **Aplica solo lo que apruebe.** Sin su sí, ni se borra, ni se hace commit, ni se sube nada, ni se para un proceso. Lo que
   sobra va a la papelera o a una carpeta aparte, no se borra del todo.
4. **El resumen,** en el chat y, si lo quiere guardado, en un `.md` donde diga. Solo con lo que se puede comprobar:

   ```text
   CIERRE <nombre de la sesión> · <fecha y hora>
   Hecho:
   - <qué, en una línea>
   Archivos:
   - creado | cambiado | movido | apartado: <ruta>
   Commits:
   - <repositorio> <hash> <primera línea del mensaje>
   Queda:
   - <qué falta, dónde está y por dónde se empieza; o «nada»>
   ```

5. **Para acabar, una línea:** que ya puede cerrarla, o qué falta antes.
