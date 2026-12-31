// El resumen, en marcha: las historias seguidas, que se pasan con un clic, con ← → o solas (y con espacio se paran), y el documento A4, que se pone en claro o en
// oscuro y sale en PDF como se ve. De uno a otro se va con un botón. Es el mismo en todos los aspectos: cada uno deja en ASPECTO sus historias y su documento
const $ = s => document.querySelector(s), QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches, E = document.documentElement
const icono = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const LISTA = ASPECTO.historias.filter(h => h.hay?.() ?? true)
// todas las letras, antes de pintar nada: lo que mide cada texto depende de ellas
const LETRAS = Promise.all([...document.fonts].map(f => f.load())).catch(() => undefined)
document.title = `Resumen de ${ANO ? P.titulo : `${P.e} de ${D.periodo.ano}`}`

document.body.insertAdjacentHTML('beforeend', `<div id="visor"><div class="caja"><div class="tramos">${LISTA.map(() => '<i></i>').join('')}</div><div class="marco"><div class="toca"><button aria-label="La anterior"></button><button aria-label="La siguiente"></button></div></div>
  <button class="lado ant" aria-label="La anterior">${icono('<path d="M15 5l-7 7 7 7"/>')}</button><button class="lado sig" aria-label="La siguiente">${icono('<path d="M9 5l7 7-7 7"/>')}</button><div class="dice"><b></b><span></span><div><button class="para">Parar</button><button class="hoja-a4">En A4</button></div></div></div></div>
  <div id="documento" hidden><nav class="doc"><b>${P.tu}</b><div class="seg"><button data-t="claro">${icono('<circle cx="12" cy="12" r="4.4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5"/>')}Claro</button><button data-t="oscuro">${icono('<path d="M20 14.2A8.2 8.2 0 1 1 9.8 4a6.6 6.6 0 0 0 10.2 10.2z"/>')}Oscuro</button></div><button class="suelto historias">${icono('<rect x="7" y="3" width="10" height="18" rx="2.4"/><path d="M3.5 6.5v11M20.5 6.5v11"/>')}Historias</button><button class="pdf">${icono('<path d="M12 4v11M7.5 10.8 12 15.3l4.5-4.5M5 20h14"/>')}Guardar en PDF</button></nav><main class="hojas"></main></div>`)

// ——— Las historias. Solo están montadas la que se ve y sus dos de al lado ———
const MARCO = $('.marco'), TRAMOS = [...document.querySelectorAll('.tramos i')], PANT = new Map()
let i = 0, va = 0, parada = QUIETO, t0 = 0
const monta1 = k => { const x = LISTA[k]; if (!x || PANT.has(k)) return PANT.get(k); const r = document.createElement('section'); r.className = 'pantalla'; r.dataset.nombre = x.nombre; MARCO.prepend(r); const p = { r, pinta: null }; PANT.set(k, p)
  p.ya = LETRAS.then(() => { if (PANT.get(k) !== p) return; p.pinta = x.monta(r); p.pinta(QUIETO ? x.fin : 0); if (QUIETO) setTimeout(() => PANT.get(k) === p && p.pinta(x.fin), 250); if (k === i) { va = 0; t0 = 0 } }); return p }
const escala = () => E.style.setProperty('--escala', MARCO.clientWidth / 1080)
const ve = k => { if (k < 0 || k >= LISTA.length) return; i = k; va = 0; t0 = 0; for (const n of [...PANT.keys()]) if (Math.abs(n - k) > 1) { PANT.get(n).r.remove(); PANT.delete(n) }
  [k, k + 1, k - 1].forEach(monta1); PANT.forEach((p, n) => { p.r.classList.toggle('va', n === k); if (n !== k) p.pinta?.(QUIETO ? LISTA[n].fin : 0) }); $('.dice b').textContent = LISTA[k].nombre; $('.dice span').textContent = `${k + 1} de ${LISTA.length}`; $('.ant').disabled = !k; $('.sig').disabled = k === LISTA.length - 1; TRAMOS.forEach((x, j) => x.style.setProperty('--va', j < k ? '100%' : '0%')) }
const alto = () => { parada = !parada; $('.para').textContent = parada ? 'Seguir' : 'Parar' }
const paso = t => { const p = PANT.get(i), x = LISTA[i]; if (p?.pinta && !$('#visor').hidden) { const d = t0 ? Math.min(.1, Math.max(0, (t - t0) / 1000)) : 0; t0 = t; if (!parada) { va += d; p.pinta(va) } const k = Math.min(1, va / x.dura); TRAMOS[i].style.setProperty('--va', `${k * 100}%`); if (k >= 1 && !parada && i < LISTA.length - 1) ve(i + 1) } else t0 = 0; requestAnimationFrame(paso) }
$('.toca').firstChild.onclick = $('.ant').onclick = () => ve(i - 1); $('.toca').lastChild.onclick = $('.sig').onclick = () => ve(i + 1); $('.para').onclick = e => { alto(); e.currentTarget.blur() }; TRAMOS.forEach((x, j) => { x.onclick = () => ve(j) }); if (QUIETO) $('.para').hidden = true
addEventListener('keydown', e => { if ($('#visor').hidden || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'ArrowRight') ve(i + 1); else if (e.key === 'ArrowLeft') ve(i - 1); else if (e.key === ' ' && !QUIETO) { e.preventDefault(); alto() } }); addEventListener('resize', escala)

// ——— El documento. Se monta la primera vez que hace falta: al ir a él o al imprimir ———
let doc = null
const montaDoc = () => { if (!doc) { $('.hojas').innerHTML = ASPECTO.documento().html; doc = LETRAS } return doc }
const recuerda = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v) } catch { return null } }
const tono = t => { E.dataset.tono = t; document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); recuerda('resumen-tono', t) }
const modo = m => { $('#visor').hidden = m === 'a4'; $('#documento').hidden = m !== 'a4'; if (m === 'a4') montaDoc(); else { escala(); t0 = 0 } if (location.hash !== `#${m}`) history.replaceState(null, '', `#${m}`); scrollTo(0, 0) }
document.querySelectorAll('.seg button').forEach(b => { b.onclick = () => tono(b.dataset.t) }); $('.hoja-a4').onclick = () => modo('a4'); $('.historias').onclick = () => modo('historias'); $('.pdf').onclick = async () => { await montaDoc(); print() }
addEventListener('hashchange', () => { if (/^#(a4|historias)$/.test(location.hash)) modo(location.hash.slice(1)) })

tono(recuerda('resumen-tono') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro')); ve(0); modo(location.hash === '#a4' ? 'a4' : 'historias'); requestAnimationFrame(paso)
// el documento, montado de fondo, para que Ctrl + P lo encuentre hecho
setTimeout(montaDoc, 2500)
