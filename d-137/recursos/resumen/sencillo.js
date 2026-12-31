// Lo que comparten los dos aspectos sencillos, El panel y La consola: cuentan lo mismo y en el mismo orden, y cada uno lo dibuja a su manera
const HISTORIAS = [], HOJAS = []
// Una historia dice si hay algo que contar, se monta en su sitio y devuelve cómo se pinta en cada segundo; `ultima` es la que cierra, haya las que haya
const mas = (nombre, o) => HISTORIAS.push({ nombre, dura: 8, hay: () => true, ...o })
const hoja = (hace, hay = () => true) => HOJAS.push({ hace, hay })
const monta = (r, html) => { r.innerHTML = `<div class="h">${html}</div>`; cabe(r); return [s => r.querySelector(s), s => [...r.querySelectorAll(s)]] }
const ASPECTO = {
  get historias() { return [...HISTORIAS.filter(h => !h.ultima), ...HISTORIAS.filter(h => h.ultima)] },
  documento() { const l = HOJAS.filter(h => h.hay()); return { html: l.map((h, k) => `<section class="hoja">${h.hace(k + 1, l.length)}</section>`).join('') } },
}

// ——— Lo que se dice ———
const TITULO = `Tu ${P.titulo} con Claude`, SUBTITULO = ANO ? `${plural(D.total.dias, 'día', 'días')} de trabajo` : `${P.rango} de ${D.periodo.ano}`
const SUBE = `${plural(D.total.h, 'hora', 'horas')}, ${ANO ? 'en' : 'de'} ${SUBTITULO}.`, HASTA = `Hasta ${P.el} que viene.`, MUCHOS = D.meses.length > 4, MX = Math.max(...HORAS) || 1
const RACHA = TODOS.filter(d => d.d >= D.racha.de && d.d <= D.racha.a), HAY_RACHA = D.racha.n >= 3
const DE_RACHA = (() => { const [a, b] = [D.racha.de, D.racha.a]; return !a ? '' : a === b ? `El ${fecha(a)}` : a.slice(0, 7) === b.slice(0, 7) ? `Del ${parte(a)[2]} al ${fecha(b)}` : `Del ${fecha(a)} al ${fecha(b)}` })()
// sus semanas, de lunes a domingo; si es de una o dos, con las de al lado
const CALENDARIO = () => { const lunes = masDias(D.racha.de, -semanaDe(D.racha.de)), n = Math.ceil((RACHA.length + semanaDe(D.racha.de)) / 7), sem = Math.max(3, n); return { sem, dias: Array.from({ length: sem * 7 }, (_, k) => masDias(lunes, k - (n < 3 ? 7 : 0))) } }
// entre cuántas sesiones, el día que más
const ENTRE = D.dia.ses.length === 1 ? 'una sola sesión' : `entre ${letra(D.dia.ses.length, true)} sesiones`

// ——— Las sesiones y sus personajes ———
const CINCO = D.sesiones.slice(0, 5), LAS_QUE = CINCO.length > 1 ? 'Las que más trabajaron' : 'La que trabajó', quien = t => D.reparto.find(x => x.tag === t)?.nombre ?? ''
const deCuando = s => (s.de === s.a ? `el ${fechaCorta(s.de)}` : `del ${s.de.slice(0, 7) === s.a.slice(0, 7) ? parte(s.de)[2] : fechaCorta(s.de)} al ${fechaCorta(s.a)}`)
const quienYCuando = s => `${quien(s.tag) ? `${quien(s.tag)} · ` : ''}${deCuando(s)}`
// los de la portada: los que han trabajado o, si casi nadie llevaba el suyo, los del panel
const CARAS = CON_CARA.length ? CON_CARA.map(x => x.tag) : ['doc', D.sinCara, 'genio', 'pajaro']
// un personaje, tan alto como se le pida sin pasarse de su ancho
const enPie = (t, al, w) => { const s = D.svg[caraDe(t)]; return s ? dib(caraDe(t), Math.round(Math.min(al, w * s.h / s.w))) : '' }
const SEMANAS = (() => { const w = new Map(); for (const d of TODOS) { const l = masDias(d.d, -d.sem); w.set(l, (w.get(l) ?? 0) + d.h) } return [...w] })()
// debajo de cada semana, el mes que empieza en ella
const EMPIEZA = SEMANAS.map(([l]) => { const d = masDias(l, 6); return parte(d)[2] <= 7 && d <= D.periodo.hasta ? corto(mesDe(d.slice(0, 7))) : '' })

// ——— Lo que eliges cuando te pregunta, en porcentaje: suman 100 ———
const PORC = (() => { const d = D.decisiones; if (!d || d.contestadas < 5) return []; const a = Math.round(d.rec / d.contestadas * 100), c = Math.round(d.otra / d.contestadas * 100); return [[a, 'La recomendada'], [Math.max(0, 100 - a - c), 'Otra de las que te da'], [c, 'La tuya, escrita por ti']] })()
// Con pocas sesiones y sin preguntas, su hoja se quedaría casi vacía: van en la primera, en vez de los personajes
const pocas = () => !PORC.length && CINCO.length <= 3, titulo3 = () => (PORC.length ? 'Las que más, y tus decisiones' : LAS_QUE)
// las de su hoja: cinco o, si no llevan nada debajo, ocho
const enHoja = () => D.sesiones.slice(0, PORC.length ? 5 : 8)
// y los récords, en la primera: si nadie lleva personaje o si los que hay caben en una fila
const CON_RECORDS = CON_CARA.length < 10 && D.meses.length < 9

// ——— Los paneles de números: el valor, su unidad, lo que es y su color, si lo lleva ———
const cuenta = (n, uno, varios, color = '') => [f0(n), '', Math.round(n) === 1 ? uno : varios, color]
const OCHO = [cuenta(D.total.h, 'hora', 'horas'), cuenta(D.total.ses, 'sesión', 'sesiones', 'azul'), ...(D.decisiones ? [cuenta(D.decisiones.total, 'pregunta', 'preguntas', 'aviso')] : []), ...(D.entregado ? [cuenta(D.entregado.total, 'archivo', 'archivos')] : []), [...tokens(D.total.tok), 'tokens', ''], [`${D.total.estimado ? '≈ ' : ''}${f0(D.total.usd)}`, '$', 'a precio de la API', 'morado'], cuenta(D.racha.n, 'día seguido', 'días seguidos', 'ok'), cuenta(D.total.dias, 'día de trabajo', 'días de trabajo')].slice(0, 8)
const suColor = (c, si = 'inherit') => (c ? `var(--${c})` : si)
// (al mes, solo si ha pasado uno: con unos días sería una suposición)
const UN_MES = D.mesesN >= 1, COMPARA = D.antes && UN_MES ? `Cada mes, ${frente(RAZON)}` : ''
const RECORDS = [UN_MES ? ['Al mes', `${horasDe(AL_MES)} h`] : ['Cada sesión', `${f1(D.total.h / (D.total.ses || 1))} h`], ['El día que más', `${f1(D.dia.h)} h`], ['Cada día', `${f1(D.total.h / (D.total.dias || 1))} h`], ['La mejor semana', `${f0(D.semana.h)} h`], ['Días de trabajo', f0(D.total.dias)], ['Sin parar', `${f1(D.rato.h)} h`]]
