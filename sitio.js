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
  return `¡Hola! Quiero reservar una mesa en Don Andrés Patio.\nDía: ${nombreDia(reserva.dia)}\nHora: ${hhmm(reserva.hora)}\nPersonas: ${p}`
    + ($('#parrillada').checked ? '\nEncargamos parrillada.' : '') + (nota ? `\nNota: ${nota}` : '') + (n ? `\nA nombre de ${n}.` : '');
}
function pintar() {
  $('#personas').textContent = reserva.personas;
  $('#menos').disabled = reserva.personas <= 1; $('#mas').disabled = reserva.personas >= 30;
  $('#vista').textContent = mensaje();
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
document.querySelector('[data-encargo]').addEventListener('click', () => { $('#parrillada').checked = true; pintar(); });

/* Rubro activo en la carta */
const enlaces = [...document.querySelectorAll('.rubros a')];
const marcar = id => enlaces.forEach(a => {
  const si = a.hash === '#' + id;
  if (si === a.hasAttribute('aria-current')) return;
  if (!si) return a.removeAttribute('aria-current');
  a.setAttribute('aria-current', 'true');
  const c = a.parentElement; c.scrollTo({ left: a.offsetLeft - c.offsetLeft - 20 });
});
const vistaRubros = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && marcar(e.target.id)), { rootMargin: '-25% 0px -65%' });
document.querySelectorAll('.rubro').forEach(r => vistaRubros.observe(r));
marcar('c-empezar');

/* Barra del celular: aparece al pasar el inicio y se va en la reserva */
const barra = $('.barra'), ver = { inicio: true, reservar: false };
const vistaBarra = new IntersectionObserver(es => {
  es.forEach(e => { ver[e.target.id] = e.isIntersecting; });
  barra.classList.toggle('visible', !ver.inicio && !ver.reservar);
});
vistaBarra.observe($('.inicio-texto').parentElement); vistaBarra.observe($('#reservar'));
