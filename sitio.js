/* Datos que se tocan seguido */
const WHATSAPP = '5492613380423';
// 0 = domingo. Turnos en minutos desde las 00:00 (24:30 = 1470).
const MEDIODIA = [630, 960], NOCHE = [1200, 1470];
const TURNOS = { 0: [MEDIODIA], 1: [], 2: [MEDIODIA], 3: [MEDIODIA], 4: [MEDIODIA], 5: [MEDIODIA, NOCHE], 6: [MEDIODIA, NOCHE] };
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

const $ = s => document.querySelector(s);
const hhmm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
// Hora de Mendoza (UTC-3 todo el año), sin importar desde dónde se mire la página.
const ahora = new Date(Date.now() - 3 * 3600e3);
const hoy = ahora.getUTCDay(), minutos = ahora.getUTCHours() * 60 + ahora.getUTCMinutes();

/* Abierto o cerrado */
(function estado() {
  const abierto = TURNOS[hoy].find(([a, b]) => minutos >= a && minutos < b)
    || TURNOS[(hoy + 6) % 7].map(([a, b]) => [a - 1440, b - 1440]).find(([, b]) => minutos < b);
  let texto;
  if (abierto) texto = `Abierto ahora, hasta las ${hhmm(abierto[1] < 0 ? abierto[1] + 1440 : abierto[1])}.`;
  else for (let i = 0; i < 8 && !texto; i++) {
    const t = TURNOS[(hoy + i) % 7].find(([a]) => i || a > minutos);
    if (t) texto = `Ahora está cerrado. Abre ${i === 0 ? 'hoy' : i === 1 ? 'mañana' : 'el ' + DIAS[(hoy + i) % 7]} a las ${hhmm(t[0])}.`;
  }
  $('#estado').textContent = texto;
  $(`#horarios [data-d="${hoy}"]`).classList.add('hoy');
})();

/* Reserva */
const reserva = { dia: null, hora: null, personas: 2 };
const opcion = (grupo, valor, html, deshab, etiqueta) => {
  const l = document.createElement('label'); l.className = 'op';
  l.innerHTML = `<input type="radio" name="${grupo}" value="${valor}" ${deshab ? 'disabled' : ''} aria-label="${etiqueta}"><span>${html}</span>`;
  return l;
};
// Horarios para sentarse: cada media hora, hasta una hora antes del cierre.
const horasDe = i => {
  const out = [];
  for (const [a, b] of TURNOS[(hoy + i) % 7]) for (let m = Math.max(a, a === 630 ? 720 : a); m <= b - 60; m += 30) if (i || m > minutos + 30) out.push(m);
  return out;
};
const fecha = i => new Date(ahora.getTime() + i * 864e5);
const nombreDia = i => { const d = fecha(i); return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`; };

for (let i = 0; i < 14; i++) {
  const d = fecha(i), cerrado = !horasDe(i).length;
  $('#dias').append(opcion('dia', i, `${DIAS[d.getUTCDay()].slice(0, 3)}<b>${d.getUTCDate()}</b>`, cerrado, nombreDia(i) + (cerrado ? ', cerrado' : '')));
}
function pintarHoras() {
  const h = horasDe(reserva.dia);
  if (!h.includes(reserva.hora)) reserva.hora = h.includes(780) ? 780 : h[0];
  $('#horas').replaceChildren(...h.map(m => opcion('hora', m, hhmm(m), false, hhmm(m))));
  $(`#horas input[value="${reserva.hora}"]`).checked = true;
}
function mensaje() {
  const n = $('#nombre').value.trim(), nota = $('#nota').value.trim(), p = reserva.personas;
  return `¡Hola! Quiero reservar una mesa en Patio Don Andrés.\nDía: ${nombreDia(reserva.dia)}\nHora: ${hhmm(reserva.hora)}\nPersonas: ${p}`
    + ($('#parrillada').checked ? '\nEncargamos parrillada.' : '') + (nota ? `\nNota: ${nota}` : '') + (n ? `\nA nombre de ${n}.` : '');
}
function pintar() {
  const p = $('#personas');
  if (p.textContent !== String(reserva.personas)) { p.textContent = reserva.personas; p.classList.remove('cambia'); void p.offsetWidth; p.classList.add('cambia'); }
  $('#menos').disabled = reserva.personas <= 1; $('#mas').disabled = reserva.personas >= 30;
  $('#resumen').textContent = `${nombreDia(reserva.dia)}, ${hhmm(reserva.hora)}, ${reserva.personas === 1 ? 'una persona' : reserva.personas + ' personas'}.`.replace(/^./, c => c.toUpperCase());
}
const primero = $('#dias input:not(:disabled)');
primero.checked = true; reserva.dia = +primero.value; pintarHoras(); pintar();

$('#dias').addEventListener('change', e => { reserva.dia = +e.target.value; pintarHoras(); pintar(); });
$('#horas').addEventListener('change', e => { reserva.hora = +e.target.value; pintar(); });
$('#menos').addEventListener('click', () => { reserva.personas--; pintar(); });
$('#mas').addEventListener('click', () => { reserva.personas++; pintar(); });
$('#form').addEventListener('input', () => {
  if ($('#nombre').value.trim()) { $('#error-nombre').textContent = ''; $('#nombre').removeAttribute('aria-invalid'); }
  pintar();
});
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  if (!$('#nombre').value.trim()) {
    $('#error-nombre').textContent = 'Escribí a nombre de quién va la mesa.';
    $('#nombre').setAttribute('aria-invalid', 'true'); $('#nombre').focus(); return;
  }
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje())}`, '_blank', 'noopener');
});
$('[data-encargo]').addEventListener('click', () => { $('#parrillada').checked = true; pintar(); });

/* Platos: la foto cambia al pasar el mouse, tocar o enfocar */
const botones = [...document.querySelectorAll('#platos button')];
const verPlato = b => {
  if (b.getAttribute('aria-pressed') === 'true') return;
  botones.forEach(x => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('#fotos img').forEach(i => i.classList.toggle('activa', i.dataset.foto === b.dataset.foto));
};
let espera;
botones.forEach(b => {
  b.addEventListener('click', () => verPlato(b));
  b.addEventListener('focus', () => b.matches(':focus-visible') && verPlato(b));
  b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(espera); espera = setTimeout(() => verPlato(b), 110); } });
  b.addEventListener('pointerleave', () => clearTimeout(espera));
});

/* Carta en solapas */
const solapas = [...document.querySelectorAll('[role=tab]')], lista = $('[role=tablist]'), marcaSolapa = $('.marca-solapa');
document.querySelectorAll('[role=tabpanel] dl').forEach(d => [...d.children].forEach((x, i) => x.style.setProperty('--i', i)));
function ubicarMarca() {
  const t = solapas.find(x => x.getAttribute('aria-selected') === 'true'), fila = getComputedStyle(lista).display === 'flex';
  const v = fila ? [t.offsetLeft + 'px', 0, t.offsetWidth, 1] : [0, t.offsetTop + 'px', 1, t.offsetHeight];
  ['--x', '--y', '--sx', '--sy'].forEach((k, i) => marcaSolapa.style.setProperty(k, v[i]));
  return fila && t;
}
function abrir(t, foco) {
  solapas.forEach(x => {
    const si = x === t, panel = document.getElementById(x.getAttribute('aria-controls'));
    x.setAttribute('aria-selected', si); x.tabIndex = si ? 0 : -1; panel.hidden = !si; panel.classList.toggle('entra', si);
  });
  if (foco) t.focus({ preventScroll: true });
  if (ubicarMarca()) lista.scrollTo({ left: t.offsetLeft - 20, behavior: 'smooth' });
}
solapas.forEach((t, i) => {
  t.addEventListener('click', () => abrir(t));
  t.addEventListener('keydown', e => {
    const n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: solapas.length - 1 }[e.key];
    if (n !== undefined) { e.preventDefault(); abrir(solapas[(n + solapas.length) % solapas.length], true); }
  });
});
ubicarMarca(); document.fonts.ready.then(ubicarMarca); addEventListener('resize', ubicarMarca);

/* Visor */
const visor = $('#visor');
document.querySelectorAll('.ampliar').forEach(b => b.addEventListener('click', () => {
  const i = visor.querySelector('img'); i.src = b.dataset.grande; i.alt = b.querySelector('img').alt; visor.showModal();
}));
visor.addEventListener('click', () => visor.close());

/* Zoom y encuadre según el desplazamiento */
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const zooms = [...document.querySelectorAll('[data-zoom]')], ventana = $('[data-ventana] .ventana-marco');
const entre = (v, a, b) => Math.min(b, Math.max(a, v));
let pedido = false;
function cuadro() {
  pedido = false;
  $('#cabecera').classList.toggle('solida', scrollY > innerHeight * .7);
  if (quieto) return;
  const alto = innerHeight;
  for (const z of zooms) {
    const r = z.getBoundingClientRect(); if (r.bottom < 0 || r.top > alto) continue;
    const p = entre((alto - r.top) / (alto + r.height), 0, 1);
    z.style.setProperty('--z', (z.parentElement.id === 'inicio' ? 1 + entre(scrollY / alto, 0, 1) * .14 : 1.16 - p * .15).toFixed(4));
  }
  const r = ventana.getBoundingClientRect();
  if (r.bottom > 0 && r.top < alto) {
    const p = entre((alto - r.top) / (alto * .85), 0, 1), s = p * p * (3 - 2 * p);
    ventana.style.setProperty('--lado', `${((1 - s) * innerWidth * .2).toFixed(1)}px`);
    ventana.style.setProperty('--z', (1.18 - s * .18).toFixed(4));
  }
}
const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(cuadro); } };
addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); cuadro();

/* Apariciones, sección actual en el menú y barra del celular */
const aparece = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); aparece.unobserve(e.target); } }), { rootMargin: '0px 0px -12%' });
document.querySelectorAll('[data-aparece]').forEach(e => aparece.observe(e));
const menu = [...document.querySelectorAll('.cabecera nav a')];
const seccion = new IntersectionObserver(es => es.forEach(e => {
  const a = menu.find(x => x.hash === '#' + e.target.id); if (!a) return;
  e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
}), { rootMargin: '-45% 0px -54%' });
document.querySelectorAll('main section[id]').forEach(s => seccion.observe(s));
const ver = { inicio: true, reservar: false };
const vistaBarra = new IntersectionObserver(es => {
  es.forEach(e => { ver[e.target.id] = e.isIntersecting; });
  $('#barra').classList.toggle('visible', !ver.inicio && !ver.reservar);
});
vistaBarra.observe($('#inicio')); vistaBarra.observe($('#reservar'));
