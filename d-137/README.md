# D-137 por dentro

El mod de Claude Code que pone junto al chat un panel con lo de todas las sesiones abiertas en el PC. La barra de botones
de encima del mensaje es otro, [`barra`](../barra/README.md), desde la 1.6.0. Por dentro se llama `d-137@d-137` (el plugin `d-137`, de su marketplace `d-137`), y sus
herramientas, `mcp__d-137__progreso` y, desde la 1.7.0, `mcp__d-137__cierre` y `mcp__d-137__comprueba`. Se instala con una línea, en una terminal con Claude Code (el resto de maneras,
en el [README de la raíz](../README.md)):

```
/plugin install d-137 --marketplace davidmcaru/d-137
```

## Qué enseña

Cinco pestañas, cada una con su ficha arriba: el dibujo en su marco, la línea grande, el nombre y, en Sesión y en Cuota, tres
filas con su barra o, en Todas, Decisión y Activo, una sola barra con todo (desde la 1.8.0), con una parte de su color por cada
cosa que hay y, debajo, qué es cada uno, con su cifra; lo que está a cero no sale. En un panel de menos de unos 480 px,
cada color va en un trozo entero. Cuatro estados, con su color y su tiempo: Trabaja (azul), Espera (naranja: te
ha preguntado algo), Bloqueada (rojo: espera a otra sesión por un archivo) y Parada (gris: sin tarea). Las casillas de las sesiones llevan
el borde y el fondo del color de su estado, y se abren pulsando en cualquier parte. Las fichas salen desplegadas de
entrada, y cada una se pliega con su botón, a la derecha. La sesión de este panel lleva su nombre en cian en
todas las pestañas, también si la app la reabre con otro id o tras /clear.

- **Sesión** (esta sesión; su pestaña lleva la cabeza de su personaje): su ficha, con el contexto que
  lleva gastado y las dos cuotas, la de 5 horas y la de la semana, con la marca blanca de por dónde va su tiempo. El personaje con su «?» lleva a sus
  preguntas en Decisión, y con su «!», a Todas, donde se ve el bloqueo; arriba va el personaje, y debajo, el nombre entero
  de la sesión (si al instalarlo eliges juntar por el principio del nombre, arriba va además ese principio, el rótulo, y
  debajo, el resto), con dos botones pequeños delante: el que copia el enlace de la sesión y, a su derecha, el ojo, que
  abre el selector de su personaje (más abajo, «El personaje de cada sesión»); la carpeta de arriba a la derecha la abre en el
  Explorador. Desplegada, bajo una raya, lo de toda la sesión en un bloque de 3 × 3: cuánto lleva abierta, cuánto ha
  trabajado y su rato de trabajo más largo; lo que habría costado por la API (en morado), lo de ese rato y lo que sale
  por hora de trabajo; sus tokens (en azul) y los del rato que más gastó; y lo que hay sin commit (en rojo) o, sin git,
  los archivos que ha tocado (en naranja).
  Debajo, los pasos de la tarea, los del plan que cuenta Claude (de 4 a 8), plegados en una barra con «Ahora:» (cada
  herramienta, en palabras: «Poner nombre a la sesión»; sin plan, «sin plan») y desplegados en cascada, con «Limpiar» para quitar los hechos; el bloque de su dimensión, las sesiones de tu mismo
  trabajo según lo elegido al instalar (abajo, «Al instalarlo»): las del mismo repo, también desde otro worktree
  («Dimensión mi-web»), las del mismo repo y tu misma rama («Dimensión mi-web · main») o las que empiezan igual de nombre,
  hasta el primer espacio o guion («Web-01» y «Web-02» van juntas); y, sea cual sea su dimensión, las que chocan
  con esta (la que esperas o te espera, «Bloqueo», y la que toca tu mismo archivo, «Jope»), en rojo; con un Trabajador por
  cada tipo de lo que corre en el repo (agentes, servidores, comandos), que lleva a Activo con lo activo de ese tipo.
  Y lo entregado: lo que Claude crea (Write), te manda (SendUserFile) o te da en el chat para abrir con «Run»
  (`explorer.exe "<ruta>"`), con copiar la ruta, abrir la carpeta con el archivo marcado y abrirlo en su programa, salvo
  el código, que va a VS Code (un `.py` o un `.js` abiertos con su programa se ejecutarían). Arriba, «Hoy», «Semana» y
  «Todo» (nada se borra: el periodo elige qué se ve); plegado, los cinco últimos; desplegado, todo lo de la sesión,
  por días, también lo de antes de reiniciar la app, con su propio scroll: ocho a la vista, que la rueda mueve con el
  ratón encima de la lista, y debajo dónde va y ▲ ▼, con el pie siempre a la vista.
- **Todas** (todas las sesiones): su ficha, con una barra en la que cada sesión es una parte del color de cómo está (en uno estrecho, un trozo por color), y con tres
  botones pequeños delante de «N sesiones», como los de Sesión: la cara de Doc escribe en la caja su skill (o lleva a su sesión, si ya hay una), el ✓, la de
  cierre de la sesión, y la lista, la de lo pendiente (las tres vienen con el mod, en `skills/`; para poner otras, su nombre y
  su ruta, en `atajos.ts`), con la
  frase entera y sin mandarla; y, desplegada, el bloque de 3 × 3 de Marty con lo de
  todas las sesiones de este mes, del día 1 a hoy, también las cerradas y las borradas (del histórico; el de todos los
  meses, con `/historico`): sumado lo que se suma, y el rato más largo y el que más gastó, el de la que más, y con «≈» el
  coste si parte de él es estimado. Las sesiones, en
  casillas, cuatro por fila, con un selector de estado y el tiempo que lleva cada una en su estado («26 min»); al pulsar
  su nombre o su tiempo, su panel (el rótulo pixelado, sus pasos, su gasto, su carpeta con la rama y los cambios sin
  commit, y «Contestar», «Avisar a…» o «Sesión»). La sesión maestra va la primera y con la cara de Doc; una que ha dejado su
  cierre va de verde y dice «Lista», o de rojo y dice cuántos fallos, y en su panel salen uno a uno, con «Pasárselo», que se
  los manda. El bloqueo, si lo hay, y lo que necesita de ti, por grupos, también los cierres con fallos y las que ya se pueden
  cerrar. Una sesión
  parada no se cierra desde aquí: «Sesión» lleva a ella, para mirar qué hacía y cerrarla a mano.
- **Decisión** (lo que te toca, de todas las sesiones): su ficha (una barra con las decisiones, los avisos y, en verde, las que ya
  has mandado) y, desplegada, un bloque de 3 × 3 con las preguntas que
  te han hecho todas las sesiones, en total, hoy y esta semana (de lunes a domingo), cada una una vez aunque se vuelva a
  mandar; cómo contestas (con la recomendada, desde el panel o con lo tuyo, «Otra»), sacado de tu siguiente mensaje
  («todo lo recomendado», «1a 2b», «2: lo mío»); y lo de ahora: lo que te toca, las sesiones que te esperan y los avisos.
  Debajo, las preguntas una a una, con su contexto, las opciones enteras (se pulsa su caja o su letra), la recomendada
  en verde y «Otra» para escribir la tuya; el resumen y «Mandar a…», que manda la respuesta a su sesión; «Mandar todo» y
  «Copiar todo»; lo ya mandado, atenuado y con su tick hasta que esa sesión se pone a trabajar con la respuesta; y los
  avisos (lo que acabó bien o mal en segundo plano y las sesiones que llevan más de una hora paradas), con «Visto».
- **Activo** (lo que sigue en marcha): su ficha (una barra con una parte por cada cosa y, debajo, cuántas hay de cada tipo y lo que
  lleva la que más) y, desplegada, el bloque de 3 × 3 de Marty, pero de los subagentes de
  todas las sesiones: lo que han tardado, lo que han costado (su parte del coste de su sesión, por lo que pesan) y sus
  tokens, en total, el que más y de media por agente, y los que acabaron mal, en rojo. Debajo, los servidores, comandos y
  agentes de todas las sesiones, activos o acabados, con su última línea y su avance, un bloque por sesión: `>_` abre una
  terminal que sigue su salida, ■ lo para (con una segunda pulsación; también lo de otra sesión, a la que se lo pide, si
  lleva esta versión del mod), ⧉ copia la dirección de un servidor y «Limpiar» quita los acabados.
- **Cuota** (la cuota y el día): una barra que cambia el botón del título: lo de hoy, que es la que sale (hasta la 1.7.2, la otra cuenta),
  con una raya azul en lo que sueles gastar un día como hoy, la misma media que esté elegida en la semana día a día; la semana pasada; y, si usas
  dos cuentas de Claude en el PC, la otra. Debajo, las 5 horas y la semana, partida en sus siete días y con lo de hoy en ámbar; la marca
  blanca dice por dónde va el tiempo de cada cuota, y el título, si te sobra o te falta para el ritmo de la semana. Desplegada, la semana
  día a día (`hooks/semana.tsx`), en cuatro vistas que pasa el botón de su esquina: de pie y tumbada, de lunes a domingo, con una raya a
  trazos donde se renueva y tu media de cada día en ámbar, la histórica, la del año o la del mes, según sus tres botones, con su cifra
  solo si se pulsa el ojo; la semana entera en una sola barra; y la línea, con lo gastado hora a hora, lo justo para llegar al 100 % y
  hasta dónde llegarías a tu ritmo. Lo gastado por cada
  sesión desde que se renovó la semana, una fila por sesión de la app aunque la reabra con otro id, en dos barras (la de
  la semana y, debajo, la de hoy): plegado, las que han gastado hoy; desplegado, todas, y las cerradas, en gris; con el
  botón de la unidad: el %, los millones de tokens o los dólares a precio de la API. La semana empieza cuando se renueva la cuota:
  lo que diga Claude Code, en esta sesión o en otra, y, si nunca lo ha dicho, los lunes a las 0:00. Cuándo lo usas,
  por horas, con «Histórico», «Año», «Mes» y «Semana»: plegado, la semana y el finde enteros, con «Semana», lo que
  llevas en esta semana de la cuota (juntos dan su %), y con los demás, una semana normal de todo el histórico, del
  último año o del último mes; desplegado, cada día (en las medias, los días sin nada cuentan como cero; hoy, con los
  tres primeros, la media de ese día). Con «Semana», una raya donde se renueva la cuota y, en verde, lo que te toca
  gastar cada hora de aquí a esa raya para llegar al 100 %, según tu costumbre de las últimas 12 semanas y sin pasar
  de tu máximo en una hora (plegado, en la semana y el finde, el de un día: la media de los que faltan; y donde ya has
  gastado algo a esa hora, manda lo gastado), y debajo, cómo acabarías a tu ritmo. A la derecha, lo del día entero, y una casilla
  pulsada abre su tarjeta, con esa hora y el día entero en semana, mes, año e histórico (en una hora que aún no ha
  llegado, lo que te toca y, con una raya azul, lo que sueles gastar a esa hora), que otra casilla cambia por la suya,
  que se recorre con las flechas (izquierda y derecha, la hora; arriba y abajo, el día, dando la vuelta) y que se quita
  con su equis o con un clic en cualquier otro sitio del panel, también en sus huecos y en sus bordes. Y «Lo hecho»: lo que acabó esta sesión o todas, de hoy, de esta semana, de
  este mes, de este año o todo.

**La recarga.** Cuando «Mods», un botón de la barra, lo pide desde otra sesión, el panel deja `/reload-plugins` escrito en la
caja de esta, para mandarlo con Enter; si tienes algo a medias, espera al final del turno. Cada ficha dice si su mod la
entiende (`recarga`, con un 2), y a las que no, no se les pide: les llegaría a Claude como un mensaje.

**La pestaña** es la misma en todas las sesiones: la que eliges en una se apunta en `d-137/vista.json` y las demás
se ponen en ella en un segundo.

Al terminar con decisiones, el mensaje propone «todo lo recomendado» en gris, para cogerlo con Tab. Cuando otra sesión
termina o te necesita, sale un aviso.

## Al instalarlo

Claude Code pregunta dos cosas al instalar el mod con `/plugin install` o desde la app, en una pantalla con un
desplegable para cada una (los campos de `userConfig` de `.claude-plugin/plugin.json`); instalado desde la consola
(`claude plugin install`, también el `.cmd`), no pregunta y se queda con lo marcado. Luego se cambian en `/config` o
con `/plugin configure d-137@d-137`, y el cambio recarga el mod (`hooks/ajustes.ts`):

- **Qué sesiones van juntas** (la Dimensión de Sesión): «Mismo repo», también desde otro worktree o en otra rama (sin
  git, la misma carpeta), la que viene marcada; «Mismo repo y rama»; o «Mismo principio del nombre», para quien pone a
  sus sesiones nombres como «Web-01 Portada» y «Web-02 Menú». Con esta última, el principio del nombre es el rótulo de
  cada sesión; con las otras dos, el rótulo es el nombre entero, y la ficha de Sesión lleva arriba solo el personaje.
- **Frenos entre sesiones**: «Los dos» (el de archivos y el de git, más abajo), «Solo el de git» o «Ninguno».

Los textos de las opciones son lo que Claude Code guarda: si se cambia uno, quien lo había elegido vuelve al de por
defecto.

## Órdenes

- `/marty` abre el panel en Sesión, y `/d-137`, en Todas.
- `/rotulo <texto>` cambia el rótulo de la sesión en los paneles; sin texto, vuelve a su nombre.
- `/historico` escribe el informe del histórico y lo abre: una página (`d-137/informe-historico.html`) con las
  cifras de todas las sesiones que ha habido, el panel del total, con una fila por mes, una barra por mes y, en cada mes,
  lo de cada sesión; en el chat, una línea por mes. Sale cuando se pide, nunca solo. Si aún falta alguna por leer, se abre en cuanto acaba. Su botón «Descargar PDF»
  baja el informe entero, en A4 vertical, en blanco, con todos los meses desplegados y sin partir ninguno en dos páginas si
  cabe en una: lo saca Chrome, o Edge, sin ventana, al hacer el informe, y va dentro de la página; sin ninguno de los
  dos, el botón abre la ventana de imprimir del navegador, que también guarda en PDF.
- `/resumen` (desde la 1.8.0) hace el resumen de un trimestre o de un año y lo abre: una página
  (`d-137/resumen-otono-2026.html`) con seis historias que pasan solas y, con «En A4», un documento de tres hojas, en claro o en
  oscuro, con «Guardar en PDF». Pregunta de cuándo, si hay más de uno, y con qué aspecto: El panel, como los paneles, o La
  consola, como una terminal. Encima de esa pregunta se ve cómo queda con cada uno y, al pulsar uno, entero, con todas sus historias y
  sus hojas, de muestra. Pulsar, solo en la app de escritorio: en el móvil y en VS Code se ven sin más, y en la terminal queda lo que
  se dice de cada uno. Lo que se le escriba detrás ya no lo pregunta: `/resumen otoño consola`, `/resumen 2026`. Sale cuando se pide,
  nunca solo.

## Cómo funciona

- **La carpeta compartida**, `~/.claude/d-137`, desde el 3-nov (antes, `~/.claude/coordinador`): la primera vez
  que arranca, cada sesión copia ahí lo de la de antes que aún no esté, antes de leer nada, y deja la marca `.migrado`; la
  de antes no se toca.
- **Las fichas** (`hooks/fichas.ts`): cada sesión deja la suya en `~/.claude/d-137/<id>.json`, con su personaje,
  su nombre, su rótulo, su estado, su paso, sus decisiones, lo que tiene en marcha, su gasto, los archivos que toca, su
  carpeta (rama, cambios sin commit y la raíz de su worktree principal, la misma en todos los worktrees del repo) y el
  enlace para abrirla en la app, y la renueva cada 3 s; la que lleva 20 s sin
  renovarla sale de los paneles. Su personaje sale de lo guardado por su código (más abajo, «El personaje de cada
  sesión»), y mientras no lo sabe, la ficha va sin personaje y no sale en los paneles. Cada cambio de la ficha parte de
  la de ese momento, para que dos que llegan a la vez no se pisen. La sesión que una bloqueada espera va por su id
  (`deId`), y en las fichas de antes, por su personaje.
- **El registro del día** (`d-137/registro/<id>.json`): lo que costó y lo que acabó cada sesión cada día, aunque
  ya esté cerrada, de los últimos nueve días, también hora a hora (para cortar la semana a la hora en que se renueva) y con sus tokens. Los dólares
  se apuntan a medida que sube el coste de la sesión (cada 30 s y al acabar cada turno): así lo de los subagentes, que el
  coste de la sesión ya suma, cuenta una sola vez. Al reabrir una sesión su coste sale a cero y enseguida vuelve a lo que
  llevaba, y eso no se apunta. Los tokens salen de su transcripción
  (`~/.claude/projects/<carpeta>/<id>.jsonl` y las de sus subagentes, en `<id>/subagents`), cada respuesta una vez y con
  su hora (`hooks/tokens.ts`): se lee entera solo si ha cambiado, como mucho cada dos minutos o al acabar un turno.
- **Lo de toda la sesión** (el bloque de 3 × 3 de Marty, `hooks/sesion.ts`), de las mismas transcripciones: un rato de
  trabajo va desde tu mensaje (o el aviso que la pone a trabajar) hasta su última respuesta del turno, y se corta
  mientras te pregunta y espera, y tras más de un cuarto de hora sin nada; cada «Máx» es el suyo (el rato más largo, el
  que más tokens gastó y el que más costó). El coste de un rato es una estimación: Claude Code da el de la sesión sumado,
  y se reparte por lo que pesa en dólares lo de cada rato (escribir en la caché, leerla, la salida, el modelo). Una
  sesión que la app vuelve a abrir con otro id sigue contando lo de la de antes: su resumen dice dónde está aquella
  transcripción. Los archivos, sin git: los que escribe o te manda, y los que crean, cambian, mueven o borran sus
  órdenes en las carpetas que nombran (lo cambiado en cada una mientras corría la suya; una en segundo plano, hasta que
  acaba), cada uno una vez; lo de `~/.claude` no cuenta.
- **El histórico** (`d-137/historico/<id>.json`, `hooks/historico.ts`): lo de cada sesión, día a día y sin caducar, aunque
  se borre: lo que cuesta, lo que pesa, sus tokens, lo trabajado, sus ratos más largos y sus archivos, además de cuándo
  empezó y cuándo se la vio por última vez. Cada sesión guarda lo suyo cada dos minutos y al acabar cada turno, y lo que
  falta lo lee, poco a poco y mientras no trabaja, la que lleva la cuota: las sesiones de antes de instalar el mod (sus
  transcripciones, de las que saca su nombre), las que se cerraron con algo sin guardar y las ya borradas, de las que solo
  queda su registro. Una sesión que sigue de otra ya trae lo de aquella (también su coste, que Claude Code arrastra), así
  que aquella no cuenta aparte, salvo los días de después, si de ella salió otra y siguió trabajando; y si salieron dos,
  lo de aquella cuenta una sola vez. Los archivos se cuentan otra vez al abrir la sesión o recargar el mod, y suelen salir
  menos (los que ya no están): los guardados se quedan, y se les suman los de después. El coste de cada día es su parte
  del de la sesión, por lo que pesa, y no lo apuntado por días, que solo recuerda nueve. Las que no llegaron a tener el
  mod no tienen coste: se estima de lo que pesa lo suyo, a lo que vale en las demás, y lleva «≈». La ficha de Todas y el
  informe suman de aquí.
- **El resumen** (`/resumen`): las cifras, `hooks/resumen.ts`, salen de lo que ya guarda el mod (el histórico, los registros, los
  personajes y lo entregado), sin leer ninguna conversación. La página, `hooks/resumen-pagina.ts`, junta las piezas de
  `recursos/resumen` (lo común, el aspecto elegido y sus letras) en un solo archivo de unos 0,3 MB, que se abre sin internet. Un
  trimestre lleva el nombre de su estación, y lo que no tiene datos no sale: los personajes, las preguntas y los archivos, por
  ejemplo, solo los hay desde que se instaló el mod.
- **Lo que se ve al preguntar el aspecto** (`hooks/resumen-muestra.tsx`): imágenes que van con el mod, en `recursos/resumen/muestras`,
  con datos inventados. La app dibuja una sola vez lo de encima de una pregunta, y no lo cambia mientras sigue abierta: al pulsar una
  imagen, el mod retira la pregunta y la repite, ya con esa entera. Y con ella abierta, el panel deja de redibujarse cada segundo, porque
  cada dibujo nuevo le cambia los botones por debajo. Las preguntas de Claude no las toca.
- **Lo hecho, sin caducar** (`d-137/hecho/<id>.json`): lo que acabó cada sesión, con su hora, su personaje y su rótulo,
  para «Lo hecho» por mes, por año y todo, que el registro solo recuerda nueve días. Lo pasa del registro, cada medio
  minuto, solo la sesión que lleva la cuota, y «Lo hecho» junta el registro y esto, cada cosa una vez.
- **Los subagentes**: sus turnos también pasan por `turn.start` y `turn.complete` (con su `agentId`), y no tocan el
  estado, los pasos ni el plan de la sesión.
- **La cuota de cada cuenta** (`d-137/cuota/<cuenta>.json`, por el principio de sus códigos; hasta el 17-dic, todas juntas en
  `d-137/cuota.json`, con el que sigue la primera): la lleva una sola de sus sesiones, la que llegó antes: apunta el % de la
  semana al empezar y al acabar cada día y lo gastado en cada hora, con la lectura más nueva de las de esa cuenta. Cuál es la
  de cada sesión lo dice la app al abrirla (en la terminal, la última que se usó), y `d-137/cuota/cuentas.json` apunta desde
  cuándo se usa cada una. La pestaña Cuota enseña solo lo de la cuenta de ahora: lo gastado por una sesión en las horas en que
  se usaba otra no sale, y esas horas no cuentan en las medias. Las 5 horas salen de la lectura más nueva de sus sesiones. Una lectura de
  otra ventana que no es la semana siguiente (otra cuenta, o la misma con otra hora de renovación) no apunta nada:
  vuelve a empezar desde ahí. Guarda todos los días, sin límite, para el histórico (unos 55 KB al año), y los días con
  datos falsos se pueden apartar en `fuera`, una lista de
  fechas: no cuentan en las medias. No cuentan tampoco la lectura de una ventana que ya acabó ni la de una más vieja
  mientras la nueva siga llegando; y si el archivo está y no se puede leer, no se escribe encima.
- **Lo entregado** (`d-137/entregado/<clave>.json`, `hooks/entregado.ts`): cada sesión guarda lo suyo por la clave
  de su sesión de la app (`local_…`), que no cambia aunque la reabra con otro id ni tras /clear; fuera de la app, por
  su id. Cada archivo, una vez, con su última vez, y hasta 1000. Lo de antes de reiniciar la app sale de su
  conversación: lo que escribió (Write), lo que mandó (SendUserFile) y lo que dio en el chat para abrir con «Run», sin
  lo del temporal que no se manda ni las transcripciones.
- **Tras /clear**: la sesión sigue en el mismo proceso, con otra conversación y otro id, y sin `session.start`: el latido
  (cada 3 s), en cuanto ve el id nuevo, da por cerrada la ficha de antes y vuelve a arrancar con el mismo personaje, el
  mismo nombre y el mismo enlace, aunque la app aún no haya apuntado el id nuevo, para seguir en los paneles de las
  demás, recibir sus mensajes y apuntar su gasto a su sitio; lo que aún leyera la conversación de antes ya no escribe
  nada.
- **El gasto de cada sesión**: Claude Code solo da el % de la cuenta entera; lo de cada una sale de lo que cuesta (los
  dólares que suma su motor) por lo que vale cada dólar en % esos días (`hooks/calculos.ts`). Restar el % de antes y el
  de después contaría lo de todas las que trabajan a la vez.
- **El rótulo** sale del nombre de la sesión en la app, lo de delante del guion («PDF - Informe» → PDF) o, sin guion,
  la primera palabra («Not-02 Notas del proyecto» → Not-02, y debajo, «Notas del proyecto»), que Claude Code apunta en
  `~/.claude/sessions/<pid>.json`; de ahí sale también el enlace de la sesión (`claude://claude.ai/epitaxy/<id>`), que
  abre «Sesión». Eso, juntando por el principio del nombre; juntando por repo o por rama, el rótulo es el nombre entero.
- **Doc, la sesión maestra** (desde la 1.7.0; `skills/doc`): el mod la reconoce porque en ella se ha cargado esa skill, al
  momento (`skill.prompt`) o, si se recarga el mod o se vuelve a abrir la sesión, por su conversación. Cada sesión apunta en su
  ficha cuándo se llamó a Doc en ella (`doc`), y en los paneles lo es la última de las abiertas; en el disco sigue con su
  personaje, que recupera si se llama a Doc en otra. Tras /clear deja de serlo: la conversación nueva no sabe nada de Doc.
- **El cierre** (`hooks/cierres.ts`): la skill de cierre acaba llamando a `cierre` con su resumen. La sesión lo guarda en
  `d-137/cierres/<clave>.json` y, al acabar ese turno, le añade lo que hizo. La maestra lo ve en su latido, lo comprueba y apunta
  lo que ve en `d-137/cierres/doc/<clave>.json`, de donde lo coge la sesión para su ficha; a Claude, en la maestra, le llega un
  mensaje con lo que no cuadra, cuando no está trabajando. Va por el disco y no por mensaje para que un cierre espere si no hay
  ningún Doc abierto (siete días; después, solo si se le pide). Si la sesión cambia algo más, su cierre deja de valer.
- **Lo que hizo la sesión** (`hooks/rastro.ts`): lo que escribió con sus herramientas sin que fallara; lo que cambió en las carpetas
  de sus órdenes mientras corrían (las que nombran y la suya; una en segundo plano, hasta que acaba), sin lo que tocó otra sesión
  abierta; lo que cambió en su repo desde que empezó; lo que quitan o mueven sus órdenes; los commits que hicieron; las preguntas
  sin contestar, y lo que sigue en marcha. Sin lo del temporal ni lo que git ignora.
- **La comprobación** (`hooks/comprueba.ts`): sin Claude y sin nada de fuera, solo el disco y git. Lo que es seguro es un fallo: un
  archivo o un commit que no está, lo que movió y sigue en su sitio, y lo que calla. Lo que puede tener su explicación (una pregunta
  contestada con otras palabras, un archivo del repo que no se sabe quién cambió) se lo deja a Doc. Un archivo cuenta como dicho por
  su ruta, por la carpeta creada en la que está, por ir en un commit de la lista o por su nombre, si no hay otro igual. Con la
  herramienta `comprueba`, Doc quita un fallo que el cierre sí explica o añade lo que falta.
- **«Pasárselo»** manda los fallos a su sesión con una marca, y el mod de allí, si viene de este mod y esa sesión dejó un cierre, los
  pasa como mensaje de la persona, que es quien ha pulsado.
- **Mandar una respuesta**: Decisión la manda a su sesión (`$.session.send`), y el mod de allí, si viene de este mod, con
  su marca, y tiene decisiones pendientes, la pasa como mensaje de la persona (`session.receive` y `$.prompt.submit`). Si no le
  llega (esa sesión ya no está), el panel lo dice, la copia y la pregunta sigue pendiente; hasta la 1.6.0 decía «Mandado» igual.
- **La recarga de «Mods»**: la app no deja que un mod lance `/reload-plugins` (sale «isn't available over a remote
  connection»): solo vale escrito por ti. Así que «Mods» lo deja escrito en la caja de esta sesión y manda «D-137 ·
  recarga el mod» a cada sesión abierta; el mod de allí se lo queda, sin que llegue a Claude (el mensaje llega con el
  marco de los de otra sesión, que se quita para reconocerlo), y lo deja escrito en su caja. Al momento y sin avisos,
  también en la que está trabajando: una orden mandada a mitad de turno espera a que acabe. Si en la caja hay algo tuyo,
  no lo pisa: en esta sesión lo copia y te lo dice; en las demás, vuelve a probar al acabar su turno.
- **Las transcripciones grandes**: la app no deja que un mod lea de una vez un archivo de más de 4 MiB, y las de una
  sesión larga pesan más (la de un día de trabajo, unos 30 MB). Esas se leen por PowerShell, que deja fuera las
  peticiones a la API y las copias de archivos y, de cada resultado de una herramienta, solo a qué llamada responde,
  cuándo y si falló: 28 MB se quedan en 7, en menos de un segundo, y salen las mismas cifras que leyéndola entera. Desde la 1.5.1
  se abren dejando escribir a los demás: hasta entonces, Claude Code no podía guardar nada en la conversación mientras
  se leía (`EBUSY`), y las sesiones largas perdían mensajes y, al reabrirlas, todo lo anterior al hueco. Y cuando crecen se lee
  solo lo añadido, desde su última línea; si esa línea ya no es la misma, enteras otra vez. Una de 3,9 GB, que se leía
  entera cada dos minutos y al acabar cada turno, pasa de 23 s a 0,4 s (menos la primera vez, al abrir la sesión).
- **Los dos frenos**, los dos, solo el de git o ninguno, según lo elegido al instalar. Sin el de archivos, el archivo se
  apunta igual en la ficha: el panel sigue diciendo quién toca lo mismo.
- **El freno de choques**: antes de un `Edit` o un `Write`, si otra sesión está tocando ese archivo en su turno, esta
  recibe un `{ deny }` con el motivo, y aquella, un mensaje.
- **El freno de git**: antes de un `git restore`, `checkout`, `switch`, `stash`, `clean` o `reset --hard`, mira con
  `git status` qué está cambiado sin commit en ese repo; si algo de eso lo tocó otra sesión abierta, para la orden una
  vez y dice qué y de quién. Si Claude la repite en el mismo turno, tras comprobarlo, pasa.
- **Lo que sigue en marcha**: una orden en segundo plano se apunta con su id y el fichero de su salida, y su última
  línea se lee cada 6 s; el aviso de fin la marca como acabada. Los agentes salen de `$.agent.list()`:
  uno corre mientras no acabe, también si espera a otro, y ha acabado cuando lo dice la lista o cuando ya no está en ella:
  a los que la sesión espera, Claude Code los quita al acabar.
- **Los pasos y lo que te toca**: cada herramienta es un paso. Lo que el panel no sabe solo (el paso en palabras
  sencillas, lo hecho y las decisiones con su contexto) se lo pasa Claude con la herramienta `progreso`, y el mod añade
  una instrucción corta a las de cada sesión para que lo haga. Las decisiones siguen en Decisión hasta que las contestas:
  desde el panel (la respuesta llega a su sesión como mensaje tuyo y las quita al llegar, aunque esa sesión esté
  trabajando) o en el chat de su sesión, porque un mensaje tuyo (no una orden como `/marty`) las quita al llegar, y a
  Claude le llega al lado la lista de las quitadas para que vuelva a mandar las que sigan sin contestar. También se van
  cuando Claude manda otras, o `decisiones: []`; un turno que no empieza con un mensaje tuyo (el aviso de una tarea en
  segundo plano, el mensaje de otra sesión) no las quita. Si Claude salta a un paso más adelante, los de antes cuentan
  como hechos, sin tiempo, y al acabar la tarea (`hecho`), todos; «Limpiar», con la sesión parada, deja la lista vacía.
- **Los dibujos** (`hooks/dibujos.ts`): todos en SVG, con sus píxeles enteros: los Martys (`hooks/martys.ts`), Doc,
  Paloma mensajera, Trabajador, la pistola de portales, la letra pixelada del rótulo y los iconos. El mod no usa
  imágenes; para verlos en imagen, la carpeta `Dibujos` del repo (la pinta `Herramientas/Rehacer dibujos.cmd`).
- **Los personajes de las fichas** (`hooks/personajes.ts`): en grande, cada uno con su estado en la cara (normal,
  esperando, bloqueado y pausado), lo más grandes que quepan en su recuadro (84 × 100 px; en el panel de la elegida,
  62 × 72) y centrados; el «?», el «!» o las zetas van aparte, encima, en la esquina del recuadro, sin mover al
  personaje. En la ficha de Marty, el recuadro lleva además el borde y el fondo de su estado, como las casillas; en
  pequeño (casillas y pestañas, hasta 20 px), su dibujo pequeño. La pestaña Sesión lleva la cabeza del
  personaje de la sesión (`cabezaDe`), recortada de su dibujo de ficha, con el cuello de la camiseta, que deja ver su
  color (Marty y Azul solo se distinguen por ella). Doc cambia de cara según cómo van todas: una si hay algún bloqueo,
  otra si alguna espera una decisión, otra si están todas paradas y, si no, dos que se alternan cada medio minuto.
- **El personaje de cada sesión** (`hooks/reparto.ts`): uno de los 25 que hay: los Martys (Marty D-137, Azul, Evil,
  Mutante, Xenomarty y Martinator), los de reserva (Verano, Liz, Gerardo, Copito, Terror, Pompis, Mantequillo y Michi)
  y los disfrazados, dibujados sobre la cabeza y el cuerpo de Marty (Poli, Vaquero, Pirata, Gecko, Cíclope, Tóxico,
  Mini Doc, Astronauta, Pepinillo, Pecas y Ronin).
  - **Se guarda por su código** y se recuerda siempre: cada sesión apunta el suyo en `~/.claude/d-137/personajes/`,
    un archivo por sesión que solo escribe ella, con el código de su enlace en la app (`local_…`, el de
    `claude://claude.ai/epitaxy/…`), los ids con que se ha abierto y su nombre. La app vuelve a abrir una sesión con
    otro id, y el código no cambia: la sesión es siempre el mismo personaje, también al día siguiente. Ahí se puede
    ver qué personaje tiene cada sesión.
  - **A una sesión nueva** le toca uno al azar entre los menos usados: primero entre los que no tiene ninguna sesión;
    cuando ya los tienen todos, entre los que tienen uno, y así. Cuentan las sesiones que existen, también las
    archivadas, según la lista de la propia app (`ccd_session_mgmt`, `list_sessions`); al borrar una, su personaje
    queda libre. Fuera de la app (en la terminal), la clave es el id de la sesión, y cuentan las que aún tienen su
    transcripción en el disco, listadas una vez cada cinco minutos, o antes si aparece otra sesión en el reparto.
  - **El código lo apunta la app** un momento después de arrancar la sesión, así que el mod lo espera; hasta entonces,
    la ficha va sin personaje. Un proceso de reserva de la app (`spare`, en `~/.claude/spares`, que se convierte en la
    sesión siguiente) no tiene código hasta que se usa: no apunta nada ni sale en los paneles. Al usarlo, la app puede
    dejarle su id y apuntarle el código mucho después, con esa espera ya acabada: el latido sigue mirando y se lo da
    en cuanto llega.
  - **El selector** (`hooks/selector.tsx`), con el ojo de la ficha, a la derecha del enlace de la sesión, que lo abre y
    lo cierra y va con el borde cian mientras está abierto: los 25 en una rejilla de 5 × 5 (en un panel estrecho, la
    fila se parte sola en cuatro o en tres), cada uno con su dibujo de
    ficha, quieto, su nombre y una bola con cuántas sesiones lo tienen; el de esta sesión, con el borde y el fondo cian
    de lo elegido. Mientras se elige, bajo la ficha solo está el selector, y se cierra al elegir o al irse de la pestaña.
    No impide elegir uno repetido, solo lo cuenta, y lo elegido se guarda como el de esta sesión. Cada dibujo va en un
    trazado por color (`rects`, en `dibujos.ts`): con un rectángulo por tramo de píxeles, los 25 pesaban unos 660.000
    caracteres y la app no pintaba el selector, sin avisar.
  - **Las que ya existían** antes de esta versión se quedan con el que tenían: la primera vez que arranca, cada sesión
    que existe se queda con el de su última ficha, por el código de su enlace (o por su nombre, si su ficha es de antes
    de que lo llevara y en la app hay una sola que se llame así); una marca (`personajes/.migrado`) dice que ya está
    hecho.
- **El aspecto** (`hooks/kit.tsx`): el escritorio no deja poner CSS, así que lo que pinta a su manera se dibuja en SVG
  con los colores y las medidas de un CSS de referencia (`T`): los botones (con su icono; el principal, cian, y el de
  Decisión, azul), las pestañas con el dibujo de su ficha, las pastillas, las etiquetas de estado y de tipo, los filtros,
  las líneas entre filas, los números de «Lo que necesita de ti», las teclas de las opciones, la fila de Decisión. El texto de un SVG no crece: su ancho se calcula letra a letra (`anchoTexto`).
  Se pulsan con la zona propia (`toque`) y, debajo, un botón en blanco con la clave de siempre (`svgPulsable`); en la
  terminal, que no pinta SVG, salen botones normales.

**Lo que el escritorio pinta y lo que no**, por si haces un mod:

- un `Svg` con el `alt` vacío no se pinta: todos llevan su texto;
- dentro de un botón solo cabe texto, y sin su color ni su negrita: por eso los botones van dibujados;
- el borde de una caja es de 1 px y deja el hueco de una fila por lado: dos cajas, una dentro de otra, salen como un
  marco gordo, así que las casillas y los paneles llevan uno solo, de su color, con el fondo opaco (`grueso` y `mezcla`);
- la zona propia (`toque`) va solo en las casillas enteras: con una encima de cada botón dibujado eran decenas y los
  clics se perdían; cuenta un clic que baja y sube dentro, aunque el panel se redibuje entre medias. Lo que hace cada
  zona (`TOQUES`, en `hooks/register.tsx`) se vacía justo antes de volver a apuntarlo, después de leer los datos: si se
  vacía antes, el clic que cae en ese rato se pierde;
- los trazos discontinuos de un SVG no se pintan: las rayas a trazos van con rayitas rellenas;
- para pulsar un dibujo (el personaje de una casilla, un Trabajador) va encima un botón de
  caracteres en blanco (U+2800), en una capa que sobresale una columna por lado (`pulsable`, en `comun.tsx`): el botón
  lleva su relleno aunque no se vea, y si no cabe el escritorio lo corta con «…», que sí se ve;
- una casilla entera se pulsa con una zona propia del escritorio (`hooks/toque.tsx`, un `Client`) que no pinta nada y
  avisa del clic al mod (`ui.message`); va solo donde no hay botones debajo, y si no carga (`ui.fault`) se quita y queda
  el botón del dibujo. Se pide muy alta (`ALTA`), y su sitio la encoge a lo que mida: con «100%», el escritorio la deja en
  una fila (20 px), y de una más alta solo responde la franja de arriba;
- si la zona es el fondo de una tarjeta con botones (`detras`, en `tarjeta`, de `comun.tsx`), lo que lleva `position` queda
  por encima de ella, y lo demás, por debajo: los botones van en una caja `relative`;
- una caja con borde gana el alto de una fila arriba y otra abajo; el fondo de un `Text` no siempre se pinta, y va en
  su caja;
- un `Svg` sin ancho toma el de su dibujo hasta el de su hueco; uno más ancho, con `preserveAspectRatio="none"`, se
  encoge justo hasta su hueco (`dibujoLleno`): así llegan las barras hasta la cifra, sea cual sea el
  ancho del panel; y uno con `width="100%"`, sin viewBox y con lo de lado en
  tanto por ciento, llena su hueco sin deformarse (`aLoAncho` y `dibujoAncho`): las barras de las fichas y la semana.

**El panel**: `hooks/panel.tsx` (las pestañas), una pestaña por archivo (`marty.tsx`, `doc.tsx`,
`pajaro.tsx`, `genio.tsx` y `portales.tsx`), lo común en `comun.tsx` y las gráficas en `graficas.ts`;
`hooks/register.tsx` engancha los eventos y guarda lo de la vista (la pestaña, lo desplegado, lo pulsado).

## Para cambiarlo

- **Los aspectos del resumen**, en `recursos/resumen`: cada uno es un `.css` y un `.js` (`panel` y `consola`), que dibujan lo mismo a su
  manera; lo que cuentan los dos está en `sencillo.js`, y las cuentas y las frases, en `comun.js`. Otro se añade igual, con su línea en
  `ASPECTOS` (`hooks/resumen-pagina.ts`) y sus imágenes en `muestras`, apuntadas en `muestras.json`: si a alguno le faltan, pregunta
  sin enseñar ninguno.

- **Las skills de Doc, Cierre y Pendientes**, los tres botones de la ficha de Todas: si tienes las tuyas, su nombre y su ruta, en
  `hooks/atajos.ts`. Después, `/reload-plugins` en cada sesión. La de Doc es la que hace maestra a una sesión: el mod la busca por
  ese nombre. Y para que Doc compruebe los cierres de la tuya, tiene que acabar llamando a `mcp__d-137__cierre` con un resumen como
  el de `skills/cierre`.
- **La prueba**, `Herramientas/d-137.test.tsx`: se copia en la raíz de una copia de la carpeta `d-137` y se pasa con
  `claude plugin test <esa copia>`. Imprime el árbol de cada pestaña entre marcas («ARBOL:<nombre>»).
- **La vista previa**, `Herramientas/vista.cjs`: pinta esos árboles como HTML con el aspecto oscuro de la app y saca una
  imagen por pestaña (`node vista.cjs <árboles.txt> <carpeta>`). Es aproximada: los botones y la letra de la app no son
  exactamente así. Necesita Playwright: el de esa carpeta (`npm i playwright`) o el de la que diga `PLAYWRIGHT_DIR`.
- **Antes de darlo por bueno**: `claude plugin validate` en la raíz del repo, `tsc` con un `tsconfig.json` fuera del mod
  y la prueba.
- **Los dibujos de los personajes** (`hooks/personajes.ts`) no se tocan a mano: los escribe el generador,
  `Herramientas/generador/exportar_mod.py` (Python 3, sin nada más instalado): `python exportar_mod.py` reescribe
  `d-137/hooks/personajes.ts`. Cada personaje se dibuja en su rejilla de píxeles, en `it4/caras.py` (Doc y la base de
  Marty), `it5/martys5.py` (los Martys), `it5/otros5.py` y `it6/estados6.py` (los de reserva, Trabajador, Paloma mensajera y la
  pistola, con sus cuatro estados) e `it7/nuevos7.py` (los disfrazados), con el estilo de `it4/estilo.py` y
  `it3/pixel.py`. Después, `Herramientas/Rehacer dibujos.cmd` vuelve a pintar en imagen todos los dibujos del mod en
  `Dibujos`.

## De reserva

`recursos/reserva.json` guarda dibujos que no carga nada, en la rejilla de los Martys: personajes de más (Verano, Liz,
Gerardo, Copito, Terror, Pompis, el robot de la mantequilla y Michi), por si hay más sesiones que
personajes; objetos (la batería cósmica, el chirimbolo, la tele cósmica, el cristal del destino y el
arcade), como ideas para una pestaña nueva; y los de las fichas de Decisión (Paloma mensajera) y Cuota
(la pistola de portales).
