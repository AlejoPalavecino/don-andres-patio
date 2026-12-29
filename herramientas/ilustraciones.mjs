// Genera las ilustraciones SVG del sitio. Uso: node herramientas/ilustraciones.mjs
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
const raiz = new URL('..', import.meta.url).pathname;
mkdirSync(raiz + 'img', { recursive: true });

let s = 7;
const semilla = n => { s = n; };
const R = (a = 1, b) => { s = (s * 16807) % 2147483647; const v = s / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
const f = n => +n.toFixed(1);
const pick = a => a[Math.floor(R(a.length))];
const en = (x, y, rot, esc, c) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${esc.toFixed(2)})">${c}</g>`;

const C = { parra: '#1E4A34', parra2: '#2C6343', hoja: '#7FA650', hoja2: '#5C8A42', hoja3: '#A3C06A', nogal: '#8B5631', nogal2: '#6E4023', nogalClaro: '#B97F4B', malbec: '#6A1B3A', choclo: '#F3C64B', cal: '#F4F6EE', barro: '#8E4527', barro2: '#6D321B', carne: '#6B3420', masa: '#E9B565', masa2: '#C98A3C' };

/* --- piezas --- */
function hojaPath(r = 50) {
  const lob = [[90, 1, 26], [38, .9, 23], [142, .9, 23], [-18, .68, 24], [198, .68, 24]];
  let d = '';
  for (let i = 0; i <= 90; i++) {
    const a = -80 + i * (340 / 90);
    let v = .42;
    for (const [l, h, w] of lob) v = Math.max(v, h * Math.exp(-(((a - l) / w) ** 2) * .55));
    v *= 1 + (i % 2 ? .055 : -.03);
    const x = Math.cos(a * Math.PI / 180) * r * v, y = -Math.sin(a * Math.PI / 180) * r * v;
    d += (i ? 'L' : 'M') + f(x) + ' ' + f(y);
  }
  return d + `L0 ${f(r * .12)}Z`;
}
const HOJA = hojaPath();
const hoja = (c = C.hoja, v = C.hoja2) => `<path d="${HOJA}" fill="${c}"/><path d="M0 6V-44M0 0L30 -25M0 0L-30 -25M0 4L27 8M0 4L-27 8" stroke="${v}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
const sombraHoja = `<path d="${HOJA}"/>`;
function racimo() {
  let o = `<path d="M0 -62V-40" stroke="${C.nogal2}" stroke-width="6" stroke-linecap="round"/>`;
  [4, 5, 4, 3, 2, 1].forEach((n, j) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 21, y = -34 + j * 18; o += `<circle cx="${f(x)}" cy="${y}" r="12.5" fill="${pick([C.malbec, '#7D2549', '#561230'])}"/><circle cx="${f(x - 4)}" cy="${y - 4}" r="3" fill="#B0597D"/>`; } });
  return o;
}
const nuez = () => `<ellipse rx="15" ry="12.5" fill="${C.nogalClaro}"/><ellipse rx="11.5" ry="9" fill="#7A4826"/><path d="M-8 0Q-4 -6 0 0T8 0M-6 4Q0 1 6 4M-5 -4Q0 -7 5 -4" stroke="#D9AA74" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
const nuezCerrada = () => `<ellipse rx="15" ry="12.5" fill="#C48E58"/><path d="M-15 0Q0 4 15 0M-9 -6Q-4 -3 -2 -8M5 -7Q8 -3 11 -5M-8 6Q-3 9 0 6M5 7Q8 5 11 6" stroke="${C.nogal}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const plato = (r, c = '#FBFBF5', b = '#DDE3D0') => `<circle r="${r}" fill="${b}"/><circle r="${r - 3}" fill="${c}"/><circle r="${f(r * .72)}" fill="none" stroke="${b}" stroke-width="2.5"/>`;
const ramita = (x, y, rot) => en(x, y, rot, 1, `<path d="M0 0Q5 -8 0 -16Q-5 -8 0 0M0 -2Q9 -4 12 -12Q2 -11 0 -2M0 -2Q-9 -4 -12 -12Q-2 -11 0 -2" fill="#4E8A3A"/>`);

const platos = {
  olla() {
    let o = `<rect x="-128" y="-17" width="256" height="34" rx="16" fill="${C.barro2}"/><circle r="104" fill="${C.barro2}"/><circle r="99" fill="${C.barro}"/><circle r="85" fill="#4F2212"/><circle r="82" fill="#B0562A"/>`;
    const P = [];
    const cabe = (x, y, r) => Math.hypot(x, y) + r < 80 && P.every(p => Math.hypot(p[0] - x, p[1] - y) > p[2] + r - 3) && P.push([x, y, r]);
    const pone = (n, r, fn) => { for (let i = 0, t = 0; i < n && t < 400; t++) { const x = R(-70, 70), y = R(-70, 70); if (cabe(x, y, r)) { o += en(x, y, R(360), 1, fn()); i++; } } };
    pone(5, 21, () => `<path d="M-19 -9Q-12 -20 3 -17T20 -4Q21 12 8 16T-15 12Q-23 3 -19 -9" fill="${C.carne}"/><path d="M-11 -6Q0 -11 11 -5M-10 3Q0 -2 12 5" stroke="#8F4C30" stroke-width="3" fill="none" stroke-linecap="round"/>`);
    pone(4, 17, () => `<path d="M-15 -8L-3 -16L13 -9L15 7L2 15L-13 9Z" fill="#F0D27A" stroke="#F0D27A" stroke-width="4" stroke-linejoin="round"/><path d="M-3 -14L2 13" stroke="#DDB653" stroke-width="2"/>`);
    pone(3, 15, () => `<circle r="15" fill="#F6CF4E"/><circle r="12" fill="none" stroke="#DDA52C" stroke-width="5" stroke-dasharray="4.4 1.9"/><circle r="6" fill="#FBE9A9"/>`);
    pone(7, 9, () => `<circle r="9.5" fill="#E5772B"/><circle r="4.5" fill="#F09A4E"/>`);
    for (let i = 0; i < 16; i++) { const a = R(6.28), q = R(12, 74); o += `<circle cx="${f(Math.cos(a) * q)}" cy="${f(Math.sin(a) * q)}" r="${f(R(1.6, 3.2))}" fill="#4E8A3A"/>`; }
    return o + ramita(8, 6, 20);
  },
  humitas() {
    const h = `<path d="M-70 0Q-62 -31 -20 -32H24Q58 -29 64 0Q58 29 24 32H-20Q-62 31 -70 0Z" fill="#CFCB7C"/><path d="M-66 -3Q-20 -24 60 -9M-68 3Q-10 2 62 3M-62 11Q-15 25 56 15" stroke="#A9A854" stroke-width="2.6" fill="none"/><path d="M60 -6L92 -22L84 -4L98 6L82 9L88 24L60 8Z" fill="#BDBC68"/><path d="M-66 -8L-90 -20L-84 0L-92 14L-66 8Z" fill="#BDBC68"/><path d="M34 -31Q42 0 34 31M-34 -31Q-42 0 -34 31" stroke="#8C7A34" stroke-width="5" fill="none"/>`;
    return plato(112) + en(-3, -32, -16, .84, h) + en(3, 34, -16, .84, h) + [[62, 8], [70, -8], [-68, 4], [-58, 18], [52, 22]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="5" fill="${C.choclo}"/>`).join('');
  },
  empanadas() {
    const e = () => { let r = ''; for (let i = 0; i <= 10; i++) { const a = Math.PI + i * Math.PI / 10; r += `<ellipse cx="${f(Math.cos(a) * 41)}" cy="${f(Math.sin(a) * 37)}" rx="7.5" ry="5.6" transform="rotate(${f(a * 57.3 + 50)} ${f(Math.cos(a) * 41)} ${f(Math.sin(a) * 37)})" fill="#DFA24B"/>`; } return r + `<path d="M-42 0Q-42 -38 0 -38T42 0Q38 11 0 11T-42 0Z" fill="${C.masa}"/><path d="M-25 -7Q-20 -26 2 -27" stroke="#F6D79A" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="${C.masa2}"><circle cx="12" cy="-13" r="4.5"/><circle cx="22" cy="-5" r="3"/><circle cx="2" cy="-4" r="2.6"/></g>`; };
    let o = `<circle r="116" fill="${C.nogal2}"/><circle r="112" fill="#C99258"/><g fill="none" stroke="#B57E45" stroke-width="2.4"><path d="M-106 -30Q0 -48 106 -30M-111 4Q0 -10 111 4M-103 42Q0 28 103 42M-78 78Q0 68 78 78M-80 -76Q0 -90 80 -76"/></g>`;
    for (let i = 0; i < 6; i++) o += `<g transform="rotate(${i * 60 + 8}) translate(0 -58) rotate(6)">${e()}</g>`;
    return o;
  },
  parrillada() {
    const chor = (c, l) => `<rect x="-46" y="-14" width="92" height="28" rx="14" fill="${c}"/><path d="M-30 -11L-22 11M-10 -12L-2 12M10 -12L18 12M28 -11L34 9" stroke="${l}" stroke-width="4" stroke-linecap="round"/><path d="M-46 0h-9M46 0h9" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
    const asado = `<rect x="-66" y="-26" width="132" height="52" rx="13" fill="${C.carne}"/><rect x="-61" y="-22" width="122" height="13" rx="6" fill="#8A4A2D"/>` + [-44, -15, 15, 44].map(x => `<ellipse cx="${x}" cy="9" rx="10" ry="8" fill="#F1E3C6"/><ellipse cx="${x}" cy="9" rx="5" ry="3.6" fill="#C9A27A"/>`).join('');
    const vacio = `<path d="M-50 -22Q-10 -42 38 -28Q62 -12 52 14Q26 36 -20 30Q-60 24 -50 -22Z" fill="#7C3D25"/><path d="M-36 -14L-20 22M-14 -25L4 25M10 -28L28 21M32 -25L45 8" stroke="#4E2212" stroke-width="5" stroke-linecap="round"/><path d="M-46 -10Q-44 -26 -14 -32" stroke="#E2BE8C" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    const limon = `<circle r="21" fill="#E9BE33"/><circle r="17.5" fill="#FBF0B4"/><path d="M0 -14V14M-13 -6L13 6M-13 6L13 -6" stroke="#EBCB4E" stroke-width="2.6"/>`;
    return `<rect x="-186" y="-24" width="372" height="48" rx="20" fill="#26221E"/><rect x="-154" y="-104" width="308" height="208" rx="22" fill="#26221E"/><rect x="-145" y="-95" width="290" height="190" rx="15" fill="#3A342E"/><path d="M-145 -62H145M-145 -31H145M-145 0H145M-145 31H145M-145 62H145" stroke="#544B42" stroke-width="4"/>`
      + en(-68, -57, -4, 1, asado) + en(66, -44, 6, .98, vacio) + en(-82, 11, 5, .98, chor('#A5432A', '#6F2615')) + en(-74, 52, -3, .98, chor('#3A1A1E', '#1F0C10')) + en(34, 28, -8, .98, chor('#A5432A', '#6F2615')) + en(42, 67, -3, .9, chor('#A5432A', '#6F2615')) + en(114, 36, 0, 1, limon) + ramita(-8, -10, 30) + ramita(112, 72, 80);
  },
  ensalada() {
    let o = `<circle r="78" fill="${C.nogal2}"/><circle r="73" fill="#A8703F"/><circle r="63" fill="#3F6E2C"/>`;
    for (let i = 0; i < 20; i++) { const a = R(6.28), q = R(8, 48); o += en(Math.cos(a) * q, Math.sin(a) * q, R(360), R(.7, 1), `<path d="M-18 0Q-10 -14 2 -9T19 0Q12 12 0 9T-18 0" fill="${pick(['#7DB04A', '#5E9438', '#9CC660'])}"/>`); }
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3, q = R(18, 44); o += en(Math.cos(a) * q, Math.sin(a) * q, R(360), 1, `<path d="M-14 6A14 14 0 0 1 14 6Z" fill="#D8432F" stroke="#D8432F" stroke-width="3" stroke-linejoin="round"/><path d="M-7 2h4M3 2h4" stroke="#F6C08A" stroke-width="3" stroke-linecap="round"/>`); }
    for (let i = 0; i < 4; i++) { const a = i * 1.6 + 1, q = R(15, 40); o += `<circle cx="${f(Math.cos(a) * q)}" cy="${f(Math.sin(a) * q)}" r="11" fill="none" stroke="#EFE2EA" stroke-width="3.4"/>`; }
    return o;
  },
  flan() {
    return plato(84) + `<path d="M-56 6Q-60 -44 -14 -56T52 -28Q66 10 44 40T-22 54Q-52 44 -56 6Z" fill="#A5581A"/><circle r="43" fill="#E9B94E"/><circle r="35" fill="#B4641C"/><circle r="35" fill="none" stroke="#D08A34" stroke-width="3"/><path d="M-22 -10A24 24 0 0 1 2 -25" stroke="#E0A050" stroke-width="5" fill="none" stroke-linecap="round"/>` + en(12, 10, 20, 1, `<path d="M-22 4Q-26 -14 -6 -18Q12 -26 20 -8Q30 10 10 18Q-14 24 -22 4Z" fill="#7C3D12"/><path d="M-10 -6Q2 -14 10 -4T0 8" stroke="#B87134" stroke-width="4.5" fill="none" stroke-linecap="round"/>`);
  },
  pastas() {
    let o = plato(104) + `<circle r="66" fill="#E8BE62"/>`;
    for (let i = 0; i < 26; i++) { const a = R(6.28), q = R(4, 40), r = R(14, 28); o += `<circle cx="${f(Math.cos(a) * q)}" cy="${f(Math.sin(a) * q)}" r="${f(r)}" fill="none" stroke="${pick(['#F2D183', '#EBC468', '#D9A744'])}" stroke-width="6"/>`; }
    return o + `<path d="M-34 -8Q-32 -36 0 -34T36 -6Q34 26 4 30T-34 -8Z" fill="#B93A22"/><path d="M-18 -6Q-10 -22 8 -18" stroke="#DA6A45" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#7A2412"><circle cx="-10" cy="10" r="5"/><circle cx="12" cy="4" r="6"/><circle cx="6" cy="-10" r="4"/><circle cx="-20" cy="2" r="4"/></g>` + ramita(4, 14, -20);
  },
  picada() {
    const salame = `<circle r="17" fill="#8E2A2A"/><circle r="14.5" fill="#B64540"/><g fill="#F0CFC0"><circle cx="-5" cy="-5" r="2.4"/><circle cx="6" cy="-3" r="2"/><circle cx="0" cy="5" r="2.6"/><circle cx="-8" cy="4" r="1.7"/><circle cx="7" cy="6" r="1.8"/></g>`;
    let o = `<path d="M-132 -72H92Q132 -72 132 -34V-14H178Q192 -14 192 0T178 14H132V34Q132 72 92 72H-132Q-146 72 -146 58V-58Q-146 -72 -132 -72Z" fill="${C.nogal2}"/><path d="M-130 -67H92Q126 -67 126 -34V34Q126 67 92 67H-130Q-141 67 -141 58V-58Q-141 -67 -130 -67Z" fill="#C99258"/><circle cx="174" r="5" fill="#C99258"/><path d="M-138 -28Q0 -40 124 -26M-138 14Q0 2 126 14M-138 46Q0 36 118 46" stroke="#B57E45" stroke-width="2.4" fill="none"/>`;
    for (let i = 0; i < 9; i++) o += en(-112 + (i % 5) * 25 + (i > 4 ? 12 : 0), i > 4 ? -10 : -38, i * 37, 1, salame);
    for (let i = 0; i < 9; i++) o += en(48 + (i % 3) * 25, -40 + Math.floor(i / 3) * 23, R(-20, 20), 1, `<rect x="-10" y="-10" width="20" height="20" rx="3" fill="#F2D06B"/><path d="M-10 6h20" stroke="#DBB040" stroke-width="4"/>`);
    o += en(-88, 38, 0, 1, `<circle r="25" fill="${C.barro2}"/><circle r="21" fill="#4B5A24"/>` + [[-8, -7], [7, -9], [0, 5], [-12, 7], [12, 6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="6" fill="#8A9C3C"/><circle cx="${x}" cy="${y}" r="2" fill="#D8432F"/>`).join(''));
    for (let i = 0; i < 4; i++) o += en(-34 + i * 31, 42, 12, 1, `<ellipse rx="19" ry="15" fill="#B97838"/><ellipse rx="16" ry="12" fill="#F5E3BC"/>`);
    return o + en(100, 44, 20, 1, nuez());
  },
  vino() {
    return `<circle r="42" fill="#FFFFFF" fill-opacity=".45"/><circle r="42" fill="none" stroke="#fff" stroke-width="4"/><circle r="33" fill="${C.malbec}"/><path d="M-22 -10A24 24 0 0 1 4 -24" stroke="#B0597D" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  },
};
const cubiertos = `<g fill="#E3E6E0"><path d="M-14 -70V-34Q-14 -22 -3 -21V74Q0 80 3 74V-21Q14 -22 14 -34V-70H9V-38H3V-70H-3V-38H-9V-70Z"/><path d="M36 -72Q50 -40 45 6H41V74Q38 80 35 74V-72Z"/></g>`;

const sombra = (x, y, rx, ry = rx, rot = 0) => `<ellipse cx="${x + 12}" cy="${y + 16}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x + 12} ${y + 16})" fill="#3B1D0C" fill-opacity=".32"/>`;

function tablas(W, H, ancho, vertical = true) {
  let o = '', n = Math.ceil((vertical ? W : H) / ancho);
  const L = vertical ? H : W;
  const tonos = ['#B2733F', '#A96A38', '#BB7D48', '#AF7241', '#A46534'];
  for (let i = 0; i < n; i++) {
    const p = i * ancho; let g = `<rect x="${p}" y="0" width="${ancho}" height="${L}" fill="${tonos[i % 5]}"/>`;
    for (let k = 0; k < 7; k++) { const x = p + R(12, ancho - 12), a = R(-14, 14); g += `<path d="M${f(x)} 0C${f(x + a)} ${f(L * .3)} ${f(x - a)} ${f(L * .6)} ${f(x + a / 2)} ${L}" stroke="#8F5529" stroke-opacity="${f(R(.25, .6))}" stroke-width="${f(R(1.2, 3))}" fill="none"/>`; }
    const kx = p + R(30, ancho - 30), ky = R(80, L - 80);
    g += `<ellipse cx="${f(kx)}" cy="${f(ky)}" rx="8" ry="15" fill="#7E4722"/><ellipse cx="${f(kx)}" cy="${f(ky)}" rx="14" ry="25" fill="none" stroke="#8F5529" stroke-width="2"/>`;
    g += `<rect x="${p}" y="0" width="3.5" height="${L}" fill="#6B3A1A"/>`;
    o += g;
  }
  return vertical ? o : `<g transform="matrix(0 1 1 0 0 0)">${o}</g>`;
}
const svg = (w, h, c, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"${extra}>${c}</svg>\n`;

/* --- mesa del inicio (va incrustada en index.html para poder animar la sombra) --- */
semilla(11);
{
  const W = 1000, H = 1000;
  const lugar = [
    ['vino', 610, 118, 0, 1], ['humitas', 262, 250, 8, 1.2], ['parrillada', 700, 330, -7, 1.18], ['olla', 385, 565, 14, 1.4],
    ['empanadas', 780, 690, 0, 1.18], ['ensalada', 120, 455, 0, .95], ['vino', 575, 770, 0, 1], ['flan', 300, 860, 0, 1.12],
  ];
  let o = tablas(W, H, 200, true);
  for (const [x, y] of [[110, 90], [440, 90], [150, 640], [505, 905], [930, 520], [930, 890], [90, 730], [640, 910], [455, 400]]) o += sombra(x - 6, y - 8, 14, 11) + en(x, y, R(360), 1.15, R() > .5 ? nuez() : nuezCerrada());
  o += en(118, 860, -8, 1.05, cubiertos);
  for (const [k, x, y, rot, e] of lugar) {
    const r = { humitas: 112, olla: 106, empanadas: 116, ensalada: 78, flan: 84, vino: 42 }[k];
    o += k === 'parrillada' ? `<rect x="${-154 * e}" y="${-104 * e}" width="${308 * e}" height="${208 * e}" rx="24" transform="translate(${x + 14} ${y + 20}) rotate(${rot})" fill="#3B1D0C" fill-opacity=".34"/>` : sombra(x, y, r * e);
    o += en(x, y, rot, e, platos[k]());
  }
  // sombra de la parra
  let som = '';
  for (let i = 0; i < 46; i++) { const t = R(); const x = 420 + t * 640 + R(-60, 60), y = -20 + R(0, 1) * (90 + t * 430); som += en(x, y, R(360), R(.9, 1.7), sombraHoja); }
  for (let i = 0; i < 12; i++) som += en(R(-40, 300), R(880, 1040), R(360), R(.9, 1.6), sombraHoja);
  o += `<g class="sombra-parra" fill="#2A1A2E" opacity=".3">${som}</g>`;
  // hojas de verdad
  let h = `<path d="M1010 40C920 60 860 20 770 -10" stroke="${C.nogal2}" stroke-width="13" fill="none"/>`;
  for (const [x, y, r, e, c] of [[800, 10, 160, 1.5, 0], [870, 62, 200, 1.7, 1], [955, 40, 120, 1.9, 2], [985, 150, 230, 1.6, 0], [735, -6, 190, 1.2, 2], [930, 128, 190, 1.35, 1]]) h += en(x, y, r, e, hoja([C.hoja, C.hoja2, C.hoja3][c], ['#5C8A42', '#3E6C30', '#7FA650'][c]));
  h += en(925, 150, 6, 1.0, racimo());
  o += `<g class="hojas">${h}</g>`;
  writeFileSync(raiz + 'img/mesa.svg', svg(W, H, o, ' preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"').trim());
}

/* --- platos sueltos para la carta --- */
semilla(23);
for (const k of ['picada', 'parrillada', 'olla', 'humitas', 'pastas', 'flan', 'empanadas', 'vino']) {
  const [w, h] = { picada: [410, 170], parrillada: [390, 230], vino: [100, 100] }[k] || [260, 260];
  writeFileSync(`${raiz}img/plato-${k}.svg`, svg(w, h, `<g transform="translate(${k === 'picada' ? w / 2 - 22 : w / 2} ${h / 2})">${platos[k]()}</g>`));
}

/* --- escenas del patio --- */
semilla(5);
{ // la parra vista desde abajo
  const W = 1200, H = 800; let o = `<rect width="${W}" height="${H}" fill="#BFE0E2"/>`;
  let fondo = ''; for (let i = 0; i < 150; i++) { const x = R(-40, W + 40), y = R(-40, H + 40); if (Math.hypot((x - 640) / 330, (y - 430) / 190) < R(.75, 1.05)) continue; fondo += en(x, y, R(360), R(1.3, 2.1), hoja('#4B7A3A', '#3E6C30')); }
  o += fondo;
  for (const y of [120, 400, 680]) o += `<rect x="-10" y="${y}" width="${W + 20}" height="30" fill="${C.nogal}"/><rect x="-10" y="${y + 22}" width="${W + 20}" height="8" fill="${C.nogal2}"/>`;
  for (const x of [230, 610, 990]) o += `<rect x="${x}" y="-10" width="42" height="${H + 20}" fill="#9C6338"/><rect x="${x + 32}" y="-10" width="10" height="${H + 20}" fill="${C.nogal2}"/>`;
  for (let i = 0; i < 95; i++) { const x = R(-40, W + 40), y = R(-40, H + 40); if (Math.hypot((x - 640) / 400, (y - 430) / 250) < R(.85, 1.1)) continue; const c = Math.floor(R(3)); o += en(x, y, R(360), R(1.2, 2), hoja([C.hoja, C.hoja2, C.hoja3][c], ['#5C8A42', '#3E6C30', '#7FA650'][c])); }
  for (const [x, y, e] of [[300, 250, 1.5], [880, 215, 1.35], [1040, 560, 1.6], [420, 640, 1.3]]) o += en(x, y, R(-8, 8), e, racimo());
  writeFileSync(raiz + 'img/patio-parra.svg', svg(W, H, o, ' preserveAspectRatio="xMidYMid slice"'));
}
semilla(9);
{ // el piso de cáscaras
  const W = 800, H = 800; let o = `<rect width="${W}" height="${H}" fill="#6B4126"/>`;
  for (let capa = 0; capa < 2; capa++) for (let y = -10; y < H + 30; y += 40) for (let x = -10; x < W + 30; x += 44) { const px = x + R(-13, 13) + (y / 40 % 2) * 20, py = y + R(-13, 13) + capa * 18; if (capa && R() > .6) continue; o += `<ellipse cx="${f(px + 4)}" cy="${f(py + 6)}" rx="21" ry="17" fill="#3F2210" fill-opacity=".55"/>` + en(px, py, R(360), R(1.2, 1.6), R() > .45 ? nuez() : nuezCerrada()); }
  for (const [x, y, r] of [[610, 170, 40], [180, 590, 200]]) o += en(x + 8, y + 12, r, 2.3, `<path d="${HOJA}" fill="#3F2210" fill-opacity=".5"/>`) + en(x, y, r, 2.3, hoja(C.hoja, C.hoja2));
  writeFileSync(raiz + 'img/patio-nueces.svg', svg(W, H, o, ' preserveAspectRatio="xMidYMid slice"'));
}
semilla(14);
{ // la guitarra sobre la mesa
  const W = 800, H = 800;
  let g = `<g><rect x="-17" y="-470" width="34" height="330" fill="#3A2114"/>`;
  for (let i = 0; i < 11; i++) g += `<path d="M-17 ${-440 + i * 27}h34" stroke="#C9B48A" stroke-width="3"/>`;
  g += `<path d="M-26 -560H26L20 -468H-20Z" fill="#6E4023"/>` + [-545, -520, -495].map(y => `<circle cx="-34" cy="${y}" r="8" fill="#EFE8D2"/><circle cx="34" cy="${y}" r="8" fill="#EFE8D2"/>`).join('');
  const cuerpo = 'M0 -150C70 -160 112 -122 108 -66C106 -30 92 -14 104 16C122 50 152 78 150 138C146 214 74 246 0 246S-146 214 -150 138C-152 78 -122 50 -104 16C-92 -14 -106 -30 -108 -66C-112 -122 -70 -160 0 -150Z';
  g += `<path d="${cuerpo}" fill="#E0A04A" stroke="#6E4023" stroke-width="9"/><rect x="-17" y="-160" width="34" height="112" fill="#3A2114"/><circle cy="-14" r="44" fill="#6A1B3A"/><circle cy="-14" r="38" fill="#EFD9A0"/><circle cy="-14" r="32" fill="#2C160B"/><rect x="-52" y="140" width="104" height="19" rx="4" fill="#4A2814"/>`;
  for (let i = 0; i < 6; i++) g += `<path d="M${-11 + i * 4.4} -470L${-22 + i * 8.8} 148" stroke="#FFF6DC" stroke-width="1.7"/>`;
  g += '</g>';
  let o = tablas(W, H, 160, false) + `<g transform="translate(330 512) rotate(38) scale(1.12)"><path transform="translate(8 26)" d="${cuerpo}M-24 -560H26V-140H-24Z" fill="#3B1D0C" fill-opacity=".35"/>${g}</g>`;
  for (const [x, y] of [[640, 640], [690, 690], [120, 130]]) o += sombra(x - 6, y - 8, 18, 14) + en(x, y, R(360), 1.6, nuez());
  o += sombra(180, 215, 62) + en(180, 215, 0, 1.5, platos.vino());
  let som = ''; for (let i = 0; i < 26; i++) som += en(R(380, 840), R(300, 840) * (R() > .4 ? 1 : .5), R(360), R(1.2, 2), sombraHoja);
  o += `<g fill="#2A1A2E" opacity=".27">${som}</g>`;
  writeFileSync(raiz + 'img/patio-guitarra.svg', svg(W, H, o, ' preserveAspectRatio="xMidYMid slice"'));
}
writeFileSync(raiz + 'img/icono.svg', svg(120, 120, `<rect width="120" height="120" rx="22" fill="${C.parra}"/><g transform="translate(60 68) scale(1.02)">${hoja(C.choclo, C.parra)}</g>`));

/* incrusta la mesa en el HTML */
try {
  const p = raiz + 'index.html', html = readFileSync(p, 'utf8'), mesa = readFileSync(raiz + 'img/mesa.svg', 'utf8').trim();
  writeFileSync(p, html.replace(/<!-- mesa -->[\s\S]*?<!-- \/mesa -->/, () => `<!-- mesa -->${mesa}<!-- /mesa -->`));
} catch (e) { if (e.code !== 'ENOENT') throw e; }
