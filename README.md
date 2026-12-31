<div align="center">

<p><picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="Capturas/hero-quieto.webp">
  <img src="Capturas/hero.webp" alt="D-137, el panel de tus sesiones de Claude Code: las cinco pestañas reales pasan una a una al frente, cada una con su pregunta" width="100%">
</picture></p>

Un mod que pone junto al chat lo que pasa en todas las sesiones que tienes abiertas en el PC:<br>
qué hace cada una, cuál te espera, qué sigue en marcha y cuánto llevas gastado.<br>
Cada sesión es un personaje en pixel art, y una puede ser Doc, que prepara los trabajos y comprueba cómo acaban.<br>
Y, si quieres, tus botones encima del mensaje.

<br>

[![Mod para Claude Code](https://img.shields.io/badge/Claude_Code-mod-bdf0ff?style=for-the-badge&labelColor=151515)](#instalarlo)
[![Windows 11](https://img.shields.io/badge/Windows-11-bdf0ff?style=for-the-badge&labelColor=151515)](#requisitos)
[![Todo se queda en tu PC](https://img.shields.io/badge/tus_datos-en_tu_PC-bdf0ff?style=for-the-badge&labelColor=151515)](#y-además)
[![Última versión](https://img.shields.io/github/v/release/davidmcaru/d-137?label=versi%C3%B3n&style=for-the-badge&color=bdf0ff&labelColor=151515)](https://github.com/davidmcaru/d-137/releases)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-bdf0ff?style=for-the-badge&labelColor=151515)](LICENSE)

<br>

<a href="#qué-hace"><b>Qué hace</b></a> &nbsp;·&nbsp;
<a href="#doc"><b>Doc</b></a> &nbsp;·&nbsp;
<a href="#la-barra"><b>La barra</b></a> &nbsp;·&nbsp;
<a href="#instalarlo"><b>Instalarlo</b></a> &nbsp;·&nbsp;
<a href="#los-personajes"><b>Personajes</b></a> &nbsp;·&nbsp;
<a href="#requisitos"><b>Requisitos</b></a> &nbsp;·&nbsp;
<a href="#cómo-está-hecho"><b>Cómo está hecho</b></a> &nbsp;·&nbsp;
<a href="#in-english"><b>English</b></a>

</div>

<br>

## Qué hace

Varias sesiones de Claude a la vez: una trabaja, otra te preguntó algo hace 26 minutos y otra está bloqueada esperando a
la tercera. Desde el chat no se ve. Con D-137, sí: cinco pestañas junto al chat, cada una con su personaje y una
pregunta.

### Sesión: ¿cómo va esta?

El contexto que lleva gastado, y las 5 horas y la semana de tu cuota, cada una con una raya que marca por dónde deberías ir
a esta hora. Debajo, la sesión entera, en un bloque de 3 × 3: cuánto lleva abierta y trabajando, lo que habría costado por la API,
sus tokens y lo que hay sin commit (o, sin git, los archivos que ha tocado). Y después, los pasos de su tarea, las sesiones de
su mismo repo (o de su misma rama, o las que empiezan igual de nombre: lo eliges al instalarlo), lo que corre en ellas y lo
que te ha entregado (hoy, esta semana o todo), para abrirlo con un clic.

<img src="Capturas/pestana-sesion.png" alt="La pestaña Sesión: el personaje de esta sesión con su contexto, las 5 horas, la semana y el bloque de 3 × 3" width="580">

### Todas: ¿cuál me necesita?

Todas las sesiones, en una barra y en casillas: cuáles trabajan, cuáles te esperan y cuáles están bloqueadas y por quién, y
cuánto llevan así. Debajo, lo que necesita de ti, por orden. Y lo gastado por todas las que ha habido, aunque se borren.

En su ficha, tres botones con su skill, que viene con el mod: [Doc](#doc) prepara los trabajos y comprueba los cierres;
[Pendientes](d-137/skills/pendientes/SKILL.md) repasa lo que queda por hacer y por contestar, sin tocar nada; y
[Cierre](d-137/skills/cierre/SKILL.md) propone qué hacer con lo que creó la sesión, aplica solo lo que apruebes y te deja un
resumen. También valen escribiendo `/d-137:doc`, `/d-137:pendientes` y `/d-137:cierre`.

<img src="Capturas/pestana-todas.png" alt="La pestaña Todas: lo que necesita de ti, primero la sesión bloqueada y después las que esperan, cada una con su frase" width="580">

### Decisión: ¿qué me toca decidir?

Lo que te toca decidir en todas las sesiones, pregunta a pregunta, con sus opciones y la recomendada. Contestas desde
aquí y la respuesta llega a su sesión como si la hubieras escrito allí.

<img src="Capturas/pestana-decision.png" alt="La pestaña Decisión: una pregunta de la sesión Agenda con sus opciones y la recomendada marcada" width="580">

### Activo: ¿qué sigue en marcha?

Lo que sigue en marcha: agentes, servidores y comandos de todas las sesiones, con su última línea; abre su salida en una
terminal o páralo. Y lo que han tardado y gastado los subagentes.

<img src="Capturas/pestana-activo.png" alt="La pestaña Activo: un comando con su progreso, un agente y un servidor local de dos sesiones" width="580">

### Cuota: ¿cuánto me queda?

La cuota: hoy, con lo que sueles gastar un día como hoy, las 5 horas y la semana, si vas por encima o por debajo de su ritmo, lo que gasta cada sesión (en %, en
tokens o en dólares), a qué horas lo usas (en todo el histórico, el último año, el último mes o esta semana, cada casilla con
su detalle, y lo que te toca cada hora para llegar al 100 % antes de que se renueve) y lo que ha hecho cada una (hoy, esta
semana, este mes, este año o todo). El botón del título cambia la primera barra por la semana pasada o, si usas dos cuentas en
el mismo PC, por la otra.

<img src="Capturas/pestana-cuota.png" alt="La pestaña Cuota: hoy, las 5 horas y la semana con lo que sobra, y el mapa de a qué horas lo usas" width="580">

Y la semana, día a día, de cuatro maneras, con lo que te toca gastar cada día que queda: un botón pasa de una a otra.

<p><picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="Capturas/semana-quieta.webp">
  <img src="Capturas/semana.webp" alt="La semana, día a día, en sus cuatro vistas: en columnas, en filas, en una sola barra y en una línea con lo que llevas y a dónde llegarías" width="580">
</picture></p>

### Y el resumen: ¿cómo ha ido el trimestre?

`/resumen` hace una página con tu trimestre, o con tu año: las horas de Claude, tu racha más larga, el día que más, las sesiones
que más trabajaron, con su personaje, y qué eliges cuando te pregunta. Son historias que pasan solas y, con «En A4», un documento
de tres hojas, en claro o en oscuro, para guardarlo en PDF. Tiene dos aspectos, y antes de hacerlo te enseña cómo queda con cada
uno, para que elijas mirando:

<img src="Capturas/resumen.webp" alt="La pregunta de /resumen, en el chat. Encima, cómo queda con El panel y con La consola: dos historias y una hoja de cada uno. Debajo, las dos respuestas, con lo que es cada una" width="580">

Y esto es lo que sale, entero, con sus seis historias y sus tres hojas: a la izquierda, con El panel; a la derecha, con La consola.

<p>
  <img src="Capturas/resumen-panel.webp" alt="El resumen de un otoño con El panel: la portada con los personajes, las horas de cada mes, la racha de 17 días, las sesiones que más trabajaron, qué eliges cuando te pregunta y todo de un vistazo; y, debajo, las tres hojas del documento" width="49%">
  <img src="Capturas/resumen-consola.webp" alt="El mismo resumen con La consola: letra de máquina y barras de cuadritos, como una terminal, y sus tres hojas" width="49%">
</p>

*Las capturas llevan datos de ejemplo.*

### Y además

- **Claude rellena el panel solo.** El mod le da una herramienta, `progreso`, y una instrucción corta: Claude cuenta ahí
  su plan, el paso en el que está y lo que te deja por decidir.
- **Dos frenos entre sesiones.** Si una va a escribir en un archivo que otra está tocando en ese momento, espera y avisa
  a la otra. Y antes de un `git restore`, `checkout`, `switch`, `stash`, `clean` o `reset --hard` que se llevaría
  cambios sin commit de otra sesión abierta, para una vez y dice qué y de quién. Los dos, solo el de git o ninguno: lo
  eliges al instalarlo.
- **Avisos** cuando otra sesión termina o te necesita.
- **Tu sesión, a la vista**: la de este panel lleva su nombre en cian en todas las pestañas.
- **Dos órdenes más**: `/rotulo <texto>` cambia el nombre corto de la sesión en los paneles (sin texto, vuelve al suyo), y
  `/historico` abre el informe de todas las sesiones que ha habido, mes a mes, listo para descargar en PDF.
- **Todo se queda en tu PC.** El mod no se conecta a nada: lee lo que Claude Code ya guarda en tu carpeta de usuario
  (`~/.claude`) y apunta lo suyo en `~/.claude/d-137`.

## Doc

Una de tus sesiones puede ser Doc: prepara los trabajos de las demás y, cuando acaban, comprueba que lo que dicen sea verdad. En
una sesión nueva, pulsa su cara en la ficha de Todas o escribe `/d-137:doc`. Desde entonces va la primera y con su cara en
todos los paneles, también cuando la vuelvas a abrir otro día.

<img src="Capturas/doc.png" alt="La pestaña Todas con Doc, la primera: la sesión Informe dice «Lista» y Copias, «3 fallos», que salen uno a uno al pulsarla, con el botón «Pasárselo»" width="580">

**Prepara el trabajo.** Le cuentas la idea; pregunta lo que falta, propone con qué skills y agentes de los tuyos hacerla y escribe
el encargo. Cuando le dices que sí, abre la sesión con su nombre; en la terminal, donde no puede, te da el texto para pegarlo.
Siempre pregunta antes, porque cada sesión gasta cuota.

**Comprueba el cierre.** Cuando esa sesión, o cualquier otra, acaba con [Cierre](d-137/skills/cierre/SKILL.md), le deja su
resumen, y Doc mira:

- que cada archivo y cada commit estén donde dice;
- que no calle nada: un archivo que cambió ella o una de sus órdenes, un commit, una pregunta sin contestar, un servidor que
  sigue en marcha o cambios sin commit.

Su casilla dice «Lista» o cuántos fallos tiene. Al pulsarla salen uno a uno, y con «Pasárselo» se los mandas para que los arregle.
Si no hay ningún Doc abierto, el cierre espera a que lo llames.

Doc no arregla nada por su cuenta, y nunca cierra, archiva ni borra una sesión: eso es tuyo. La comprobación la hace el código del
mod, en tu PC, así que solo gasta lo que Doc te contesta.

**Lo que no ve:** lo que un programa cambie en una carpeta que no es la de la sesión ni la nombra ninguna orden, y lo que se
lance por fuera de las tareas en segundo plano de Claude Code.

## La barra

<p><picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="Capturas/barra-quieta.webp">
  <img src="Capturas/barra.webp" alt="La barra de encima del mensaje: sus seis carpetas, en pixel art, se abren una a una y enseñan sus botones" width="692">
</picture></p>

Es otro mod de este repo y se instala aparte: con el panel o sin él. Son botones encima de la caja del mensaje. Cada uno
escribe en ella lo que más pides, donde esté el cursor y sin mandarlo, para que acabes tú la frase; o abre un programa o una
página.

**Lo que trae es una muestra, para que la adaptes a lo tuyo.** Sirve tal cual en cualquier proyecto: 30 botones, casi todos en
seis carpetas, desde aligerar las imágenes hasta preparar la pull request. La propia barra avisa de que es una muestra: pulsa
ese aviso, o la cabeza de Doc, y se abre el archivo con todos.

### Pon los tuyos

El archivo es `~/.claude/barra/botones.json`, y se crea la primera vez. Guarda, y el cambio se ve en unos segundos en todas las
sesiones abiertas, sin recargar nada. Un botón es una línea:

```json
"traducir": { "nombre": "Traducir", "icono": "🌍", "texto": "Traduce esto al inglés, con naturalidad: " }
```

- Lleva un `texto`, que se escribe en la caja, o un `abre`, la ruta de lo que abre (`~` es tu carpeta de usuario).
- El `icono` es un emoji o uno de los del archivo, que son rejillas de píxeles.
- Para que salga, su nombre (`traducir`) va en una de las `carpetas` o en `fuera`, lo que se ve siempre.

Cuando ya sea tuya, borra la línea `muestra` y el aviso desaparece. Al actualizar el mod, tu archivo se queda como está. Lo
demás, en [`barra/README.md`](barra/README.md).

Uno de los botones, «Mods», deja `/reload-plugins` escrito en la caja; con el panel instalado, en la de todas las sesiones
abiertas, para recargar los mods con un Enter en cada una.

## Instalarlo

<p><picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="Capturas/instalar-quieto.webp">
  <img src="Capturas/instalar.webp" alt="Una terminal instala D-137 con una orden y el panel se abre solo a su lado" width="100%">
</picture></p>

Son dos mods, el panel y la barra: instala uno, otro o los dos. En una terminal con Claude Code, el panel:

```
/plugin install d-137 --marketplace davidmcaru/d-137
```

Y la barra:

```
/plugin install barra --marketplace davidmcaru/d-137
```

Responde `y` para añadir el marketplace y elige el ámbito de usuario (el primero, con Enter). En la sesión donde lo
instalas funciona al momento; en las que ya estaban abiertas, escribe `/reload-plugins`. El panel se abre solo y, si lo
cierras, `/marty` o `/d-137` lo vuelven a abrir.

El panel te pregunta dos cosas, cada una con su desplegable:

- **Qué sesiones van juntas** en la pestaña Sesión: las del mismo repo, también desde otro worktree o en otra rama (lo
  que viene marcado); las del mismo repo y tu misma rama; o las que empiezan igual de nombre, si pones a tus sesiones
  nombres como «Web-01 Portada» y «Web-02 Menú».
- **Qué frenos quieres**: los dos, solo el de git o ninguno.

Se cambia luego en `/config` o con `/plugin configure d-137@d-137`. La barra te pregunta una, que puedes dejar vacía: dónde
está tu archivo de botones, por si lo guardas en otro sitio.

<details>
<summary><b>Desde la consola, desde la app de escritorio o sin GitHub</b></summary>

<br>

Desde la consola de tu sistema:

```
claude plugin install d-137 --marketplace davidmcaru/d-137
claude plugin install barra --marketplace davidmcaru/d-137
```

En la app de escritorio de Claude: pulsa **+** junto a la caja del mensaje, luego **Plugins**, **Add marketplace** con
`davidmcaru/d-137` y, por último, **Add plugin** en cada uno de los que quieras.

En Windows, sin GitHub: descarga el ZIP (**Code → Download ZIP**), descomprímelo donde quieras y haz doble clic en
`Instalar D-137.cmd`, que instala los dos (desde una consola, con `panel` o `barra` detrás, solo ese). Si luego mueves la
carpeta, vuelve a hacerlo desde el sitio nuevo.

Instalado desde la consola o con `Instalar D-137.cmd`, no pregunta: se queda con lo marcado.

</details>

### Ponerlo al día

Desde la consola de tu sistema: la primera línea mira qué hay nuevo, y las otras dos lo ponen.

```
claude plugin marketplace update d-137
claude plugin update d-137@d-137
claude plugin update barra@d-137
```

Y en cada sesión abierta, `/reload-plugins`.

**Si vienes de la 1.5 o de una anterior**, la barra iba dentro del panel y ahora va aparte. Para seguir teniéndola, la última
línea, esta vez, es `claude plugin install barra@d-137`. Tus atajos de `atajos.ts` no pasan solos: ponlos en su archivo, como
dice [Pon los tuyos](#pon-los-tuyos).

Para quitarlos: `/plugin uninstall d-137@d-137` y `/plugin uninstall barra@d-137`.

## Los personajes

<p><picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="Capturas/personajes-quieto.webp">
  <img src="Capturas/personajes.webp" alt="Pantalla de recreativa con los 25 personajes: el selector pasa de uno a otro y enseña sus caras según trabaje, espere, esté bloqueado o parado" width="100%">
</picture></p>

Cada sesión lleva uno de los 25, con cuatro caras: trabajando, esperando, bloqueada y parada. Es siempre el mismo: se
guarda por el código de la sesión en la app, también cuando la vuelves a abrir otro día. A una sesión nueva le toca uno
de los que menos se usan, y con el ojo de su ficha, en la pestaña Sesión, eliges otro: el selector dice cuántas sesiones
tiene cada uno, también las archivadas.

<img src="Capturas/pestana-selector.png" alt="El selector de personaje: los 25 en una rejilla, cada uno con cuántas sesiones lo tienen y el de esta sesión marcado" width="580">

Todos, con sus cuatro caras, en [`Dibujos/Personajes`](Dibujos/Personajes).

![Los 25 personajes de las sesiones, en fila, con su nombre](Capturas/desfile.svg)

## Requisitos

- **Claude Code con mods** (los plugins de hooks en TypeScript). Probado con la versión 2.1.358, y el
  panel, con el código con el que lo dibuja la app de escritorio; en la terminal, que no pinta los dibujos, con las pruebas del mod.
- **Windows** (probado en Windows 11). En macOS y Linux no está probado: abrir archivos y carpetas, y leer las
  transcripciones de más de 4 MB, van por PowerShell y el Explorador de Windows.

Los dólares son lo que habría costado cada sesión a precio de la API, y lo de cada rato de trabajo, una estimación. Si
Claude Code aún no ha dicho cuándo se renueva tu cuota semanal, el mod supone que los lunes a las 0:00.

## Cómo está hecho

- TypeScript, sin dependencias ni imágenes: cada dibujo es una rejilla de píxeles escrita en el código y pintada en
  SVG. Lo único de fuera son las dos letras del resumen, Inter y JetBrains Mono, con
  [su licencia](d-137/recursos/resumen/letras/OFL.txt).
- Cada sesión deja su ficha en `~/.claude/d-137` cada 3 segundos, y el panel de cada una lee las de todas.
- Las pruebas usan el banco de pruebas de Claude Code: [`Herramientas/d-137.test.tsx`](Herramientas/d-137.test.tsx) y
  [`Herramientas/barra.test.tsx`](Herramientas/barra.test.tsx).
- Lo que hace cada parte, cómo funciona por dentro y cómo cambiarlo, en [`d-137/README.md`](d-137/README.md) y
  [`barra/README.md`](barra/README.md).

<details>
<summary><b>Las carpetas del repo</b></summary>

<br>

```
.claude-plugin/marketplace.json   el marketplace, para instalarlo desde GitHub
d-137/                            el panel
barra/                            la barra, con su muestra de botones (botones.json)
Herramientas/                     las pruebas, la vista previa, el instalador, el que pinta los dibujos y el desfile, y
                                  el generador de los personajes (generador/, en Python)
Dibujos/                          todos los dibujos de los dos, en imagen (Dibujos.html, para verlos juntos)
Capturas/                         las imágenes de este README
Instalar D-137.cmd                el instalador para Windows, sin GitHub
```

</details>

Lo ha hecho [David M. Carrasco Ruiz](https://davidmcaru.com)
([LinkedIn](https://www.linkedin.com/in/davidmcaru)), con Claude Code. Los personajes son pixel art hecho para el mod.
Licencia [MIT](LICENSE).

## In English

A Claude Code mod that adds a panel beside the chat with every session open on your PC: what each one is doing, which
one needs you, what is still running and how much quota you have used. Each session is a pixel-art character, always
the same one, and you can pick another from its tab. Windows only for now, and everything stays on your PC. The panel
and this page are in Spanish.

One of your sessions can be **Doc**, the one that sets up work for the others and checks how it ends. Tell it an idea: it asks
what is missing, suggests which of your own skills and agents to use, writes the brief and, once you say yes, opens the session
(in the terminal, where it can't, it gives you the text to paste). When a session wraps up with `/d-137:cierre`, Doc checks its
summary against your disk, git and what the session really did: a file or a commit that isn't there, a change it kept quiet
about, a question you never answered, a server still running, uncommitted work. Its tile then says *Lista* (ready) or how many
problems it has. The check itself runs on your PC, so all it costs is Doc's reply, and it never closes or deletes a session. Call
it with `/d-137:doc`.

`/resumen` turns your quarter, or your whole year, into a page: stories that play on their own, and a three-page A4 document to save
as a PDF, light or dark, in one of two looks. It shows you both before you pick one.

There is a second mod, installed on its own: a bar of pixel-art buttons above the prompt, in folders, each one writing the
prompt you use most. It ships with a sample in Spanish, and yours go in `~/.claude/barra/botones.json`, read again as soon as
you save it.

```
/plugin install d-137 --marketplace davidmcaru/d-137
/plugin install barra --marketplace davidmcaru/d-137
```
