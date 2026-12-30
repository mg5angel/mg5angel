// Dibuja Carreño en vista inclinada: dos lienzos, uno quieto (pueblo) y otro que se mueve (motos, lanchas, lluvia).
{
const T = .74;                                      // inclinación: cuánto se aplasta el norte-sur
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (() => { let a = 77; return () => { a = a * 16807 % 2147483647; return a / 2147483647; }; })();
const TECHOS = ['#c4553a', '#8f9ba3', '#a9b4b8', '#b5442f', '#4f8a86', '#cf7a45', '#7f8b92'];
const MUROS = ['#f3d9a4', '#f7f1e3', '#8fc7c4', '#f2b7a0', '#f6e27f', '#cfe0a8', '#e9e3d6', '#a9c5e6'];
let cv, cx, ov, ox, W, H, dpr, S, sucio = true, tocar = () => {};
const cam = { x: 60, y: 20, z: .5 };
const vias = MAPA.vias.map(v => { const p = []; for (let i = 0; i < v.c.length; i += 2) p.push([v.c[i], v.c[i + 1]]); let L = 0; const l = [0]; for (let i = 1; i < p.length; i++) l.push(L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { ...v, pt: p, l, L }; });
const agua = MAPA.agua.map(c => { const p = []; for (let i = 0; i < c.length; i += 2) p.push([c[i], c[i + 1]]); return p; });

function cerca(x, y) {                               // distancia y ángulo de la vía más próxima
  let d = 1e9, a = 0;
  for (const v of vias) for (let i = 1; i < v.pt.length; i++) {
    const [x1, y1] = v.pt[i - 1], [x2, y2] = v.pt[i], dx = x2 - x1, dy = y2 - y1, k = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)));
    const e = Math.hypot(x - x1 - k * dx, y - y1 - k * dy);
    if (e < d) { d = e; a = Math.atan2(dy, dx); }
  }
  return [d, a];
}
const enAgua = (x, y) => agua.some(p => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; });
const cosas = MAPA.casas.map(([x, y, z]) => ({ k: 'casa', x, y, z, a: cerca(x, y)[1], w: 21 + rnd() * 7, d: 15 + rnd() * 5, h: 8 + rnd() * 5, r: TECHOS[rnd() * TECHOS.length | 0], m: MUROS[rnd() * MUROS.length | 0] }));
const [P1, P2] = [[MAPA.pista[0], MAPA.pista[1]], MAPA.pista.slice(-2)];
const pistaD = (x, y) => { let d = 1e9; for (let i = 2; i < MAPA.pista.length; i += 2) { const a = MAPA.pista, dx = a[i] - a[i - 2], dy = a[i + 1] - a[i - 1], k = Math.max(0, Math.min(1, ((x - a[i - 2]) * dx + (y - a[i - 1]) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(x - a[i - 2] - k * dx, y - a[i - 1] - k * dy)); } return d; };
for (let i = 0, n = 0; i < 2600 && n < 520; i++) {
  const x = -1500 + rnd() * 2350, y = -1050 + rnd() * 2050;
  if (enAgua(x, y) || cerca(x, y)[0] < 13 || pistaD(x, y) < 42 || cosas.some(c => Math.abs(c.x - x) < 19 && Math.abs(c.y - y) < 17) || MAPA.lugares.some(l => Math.hypot(l.x - x, l.y - y) < l.r + 8)) continue;
  cosas.push({ k: rnd() < .3 ? 'palma' : 'arbol', x, y, h: 13 + rnd() * 11, t: rnd() }); n++;
}
for (const l of MAPA.lugares) cosas.push({ k: 'lugar', ...l });
cosas.sort((a, b) => a.y - b.y);

const X = x => (x - cam.x) * cam.z + W / 2, Y = (y, h = 0) => ((y - cam.y) * T - h) * cam.z + H / 2;
const pol = (c, pts, f) => { c.fillStyle = f; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
const som = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };

// caja girada con techo plano o a dos aguas
function caja(x, y, w, d, h, a, muro, techo, rh = 0) {
  const c = Math.cos(a), s = Math.sin(a), q = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [x + (u * c - v * s) / 2, y + (u * s + v * c) / 2]);
  pol(cx, q.map(p => [X(p[0] + h * .7), Y(p[1] + h * .25)]), 'rgba(40,20,30,.16)');
  for (let i = 0; i < 4; i++) {
    const A = q[i], B = q[(i + 1) % 4], nx = B[1] - A[1], ny = -(B[0] - A[0]);
    if (ny <= 0) continue;
    pol(cx, [[X(A[0]), Y(A[1])], [X(B[0]), Y(B[1])], [X(B[0]), Y(B[1], h)], [X(A[0]), Y(A[1], h)]], som(muro, nx > 0 ? .78 : .96));
  }
  if (!rh) return pol(cx, q.map(p => [X(p[0]), Y(p[1], h)]), techo);
  const m1 = [(q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2], m2 = [(q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2], R1 = [X(m1[0]), Y(m1[1], h + rh)], R2 = [X(m2[0]), Y(m2[1], h + rh)], e = p => [X(p[0]), Y(p[1], h)];
  for (const [A, B, R] of [[q[0], q[3], R1], [q[1], q[2], R2]]) pol(cx, [e(A), e(B), R], som(muro, .88));
  const fs = [[[e(q[0]), e(q[1]), R2, R1], c < 0], [[e(q[3]), e(q[2]), R2, R1], c >= 0]].sort((u, v) => u[1] - v[1]);
  for (const [f, cerca] of fs) pol(cx, f, som(techo, cerca ? 1.05 : .82));
}
const disco = (x, y, r, f, h = 0, ry = T) => { cx.fillStyle = f; cx.beginPath(); cx.ellipse(X(x), Y(y, h), r * cam.z, r * ry * cam.z, 0, 0, 7); cx.fill(); };
const palo = (x, y, h, f, g = 2) => { cx.strokeStyle = f; cx.lineWidth = g * cam.z; cx.beginPath(); cx.moveTo(X(x), Y(y)); cx.lineTo(X(x), Y(y, h)); cx.stroke(); };
function arbol(x, y, h, t) {
  disco(x + 5, y + 2, h * .62, 'rgba(40,20,30,.16)'); palo(x, y, h * .7, '#6b4a34', 2.6);
  const v = S.invierno ? ['#4f8f4a', '#3f7d47'] : ['#7f9a45', '#6f8b42']; disco(x, y, h * .6, som(v[t > .5 ? 1 : 0], .8), h * .75, .85); disco(x - 2, y, h * .46, v[t > .5 ? 1 : 0], h * .95, .85);
}
function palma(x, y, h) {
  h *= 1.35; disco(x + 5, y + 2, h * .35, 'rgba(40,20,30,.14)'); palo(x, y, h, '#9a7a55', 2);
  cx.strokeStyle = S.invierno ? '#3f8a4c' : '#6f9a48'; cx.lineWidth = 2.6 * cam.z; cx.beginPath();
  for (let i = 0; i < 7; i++) { const a = i * .9, r = h * .45; cx.moveTo(X(x), Y(y, h)); cx.quadraticCurveTo(X(x + Math.cos(a) * r * .6), Y(y, h + 6), X(x + Math.cos(a) * r), Y(y + Math.sin(a) * r * .5, h - 5)); }
  cx.stroke();
}
function bandera(x, y, h) {
  palo(x, y, h, '#eee', 1.6); const w = 13 * cam.z, a = X(x), b = Y(y, h), u = 9 * cam.z;
  [['#f7d116', 0, .5], ['#1f4fa3', .5, .25], ['#ce1126', .75, .25]].forEach(([f, o, t]) => { cx.fillStyle = f; cx.fillRect(a, b + u * o, w, u * t + .5); });
}
const letra = (t, x, y, h, tam, f) => { cx.fillStyle = f; cx.font = `700 ${tam * cam.z}px "Passion One",sans-serif`; cx.textAlign = 'center'; cx.fillText(t, X(x), Y(y, h)); };

const LUGAR = {
  gobernacion(l) { caja(l.x, l.y, 56, 26, 34, -.12, '#f4efe2', '#d8cfb8'); for (let i = -2; i < 3; i++) for (const h of [6, 19]) { cx.fillStyle = '#5a7fa8'; cx.fillRect(X(l.x + i * 10 - 3), Y(l.y + 13 - i * 1.2, h + 8), 6 * cam.z, 8 * cam.z); } bandera(l.x, l.y, 58); },
  alcaldia(l) { caja(l.x, l.y, 46, 26, 20, -.12, '#f6c85f', '#b5442f', 11); for (let i = -1; i < 2; i++) { cx.fillStyle = '#7a3b2a'; cx.fillRect(X(l.x + i * 12 - 3), Y(l.y + 13 - i * 1.4, 13), 6 * cam.z, 13 * cam.z); } bandera(l.x - 20, l.y + 6, 42); },
  parque(l) { disco(l.x, l.y, l.r * .95, '#e6d3a5'); disco(l.x, l.y, l.r * .82, '#8db35c'); disco(l.x, l.y, l.r * .3, '#e6d3a5'); for (let i = 0; i < 6; i++) arbol(l.x + Math.cos(i * 1.05) * l.r * .66, l.y + Math.sin(i * 1.05) * l.r * .6, 15, i % 2); if (l.n === 'Parque Santander') S.estatua ? estatua(l.x, l.y) : (disco(l.x, l.y, 5, '#cfc6b2'), palo(l.x, l.y, 14, '#8a8578', 4)); },
  catedral(l) { caja(l.x + 6, l.y, 40, 22, 22, -.12, '#fbf6ea', '#b5442f', 13); caja(l.x - 17, l.y + 2, 13, 13, 42, -.12, '#fffaf0', '#b5442f'); pol(cx, [[X(l.x - 24), Y(l.y + 4, 42)], [X(l.x - 10), Y(l.y + 4, 42)], [X(l.x - 17), Y(l.y, 60)]], '#c4553a'); palo(l.x - 17, l.y, 70, '#5a4632', 1.8); cx.fillStyle = '#5a4632'; cx.fillRect(X(l.x - 21), Y(l.y, 67), 8 * cam.z, 2 * cam.z); },
  hospital(l) { caja(l.x, l.y, 58, 32, 24, -.1, '#ffffff', '#cfe3e6'); caja(l.x + 14, l.y - 2, 24, 22, 36, -.1, '#f2f8f8', '#b9d6da'); cx.fillStyle = '#1b77a8'; cx.fillRect(X(l.x - 20), Y(l.y + 17, 22), 15 * cam.z, 15 * cam.z); letra('H', l.x - 12.5, l.y + 17, 10, 14, '#fff'); },
  colegio(l) { caja(l.x, l.y - 8, 52, 16, 17, -.1, '#f2f0df', '#3f8a7a', 7); caja(l.x - 18, l.y + 9, 16, 26, 15, -.1, '#f2f0df', '#3f8a7a', 6); disco(l.x + 11, l.y + 11, 12, '#d9b27a'); bandera(l.x + 22, l.y + 6, 32); },
  estadio(l) { disco(l.x, l.y, 42, '#d8d2c4', 0); disco(l.x, l.y, 42, '#efe9da', 7); disco(l.x, l.y, 34, '#c98a55', 5); disco(l.x, l.y, 27, '#6fa04e', 4); cx.strokeStyle = '#fff'; cx.lineWidth = 1.2 * cam.z; cx.beginPath(); cx.ellipse(X(l.x), Y(l.y, 4), 8 * cam.z, 6 * cam.z, 0, 0, 7); cx.moveTo(X(l.x), Y(l.y - 26, 4)); cx.lineTo(X(l.x), Y(l.y + 26, 4)); cx.stroke(); },
  cementerio(l) { disco(l.x, l.y, 28, '#c9c39a'); for (let i = 0; i < 12; i++) { const x = l.x - 18 + i % 4 * 12, y = l.y - 12 + (i / 4 | 0) * 12; cx.fillStyle = '#f7f5ee'; cx.fillRect(X(x - 2), Y(y, 9), 4 * cam.z, 9 * cam.z); cx.fillRect(X(x - 4), Y(y, 7), 8 * cam.z, 2 * cam.z); } },
  muelle(l) { cx.strokeStyle = '#8a6544'; cx.lineWidth = 9 * cam.z; cx.beginPath(); cx.moveTo(X(l.x - 24), Y(l.y)); cx.lineTo(X(l.x + 72), Y(l.y + 26)); cx.stroke(); cx.strokeStyle = '#b98d62'; cx.lineWidth = 6 * cam.z; cx.stroke(); caja(l.x - 12, l.y - 12, 26, 16, 11, .1, '#f6e27f', '#4f8a86', 7); lancha(cx, l.x + 60, l.y + 4, '#fff', '#d63b4a'); lancha(cx, l.x + 40, l.y + 36, '#f2c230', '#1b77a8'); },
  cerro(l) { for (const [dx, dy, r, h] of [[-26, -8, 44, 34], [22, 4, 50, 54], [-4, 18, 34, 22]]) { const a = X(l.x + dx), b = Y(l.y + dy), R = r * cam.z, k = h * cam.z; cx.fillStyle = '#4d4648'; cx.beginPath(); cx.moveTo(a - R, b); cx.bezierCurveTo(a - R * .8, b - k * 1.2, a + R * .3, b - k * 1.5, a + R, b); cx.closePath(); cx.fill(); cx.fillStyle = '#6b6263'; cx.beginPath(); cx.moveTo(a - R * .9, b - 1); cx.bezierCurveTo(a - R * .8, b - k * 1.1, a - R * .1, b - k * 1.25, a + R * .15, b - 1); cx.closePath(); cx.fill(); } bandera(l.x + 18, l.y, 82); },
  aeropuerto(l) { caja(l.x, l.y, 54, 24, 15, -.45, '#e8eef0', '#7f97a3'); caja(l.x + 26, l.y - 16, 10, 10, 34, -.45, '#ffffff', '#3f6f8a'); },
  base(l) { for (let i = 0; i < 6; i++) caja(l.x - 24 + i % 3 * 24, l.y - 12 + (i / 3 | 0) * 24, 19, 12, 9, .15, '#b9b58c', '#5f6f45', 5); palo(l.x + 36, l.y, 40, '#5f6f45', 3); },
  energia(l) { caja(l.x - 10, l.y, 24, 20, 14, 0, '#d9d4c4', '#8f9ba3'); for (const d of [10, 24]) { palo(l.x + d, l.y, 40, '#6d7478', 2.4); cx.fillStyle = '#6d7478'; cx.fillRect(X(l.x + d - 8), Y(l.y, 36), 16 * cam.z, 2 * cam.z); } if (S.hechas.solar) for (let i = 0; i < 4; i++) { const x = l.x - 26 + i * 15; pol(cx, [[X(x), Y(l.y + 24)], [X(x + 12), Y(l.y + 24)], [X(x + 14), Y(l.y + 18, 7)], [X(x + 2), Y(l.y + 18, 7)]], '#23476e'); } },
  tanque(l) { for (const d of [-8, 8]) palo(l.x + d, l.y, 30, '#8a8f92', 3); const f = S.sis.agua < 35 ? '#a8794f' : S.sis.agua < 60 ? '#8aa7a5' : '#3f9ec4'; cx.fillStyle = f; cx.fillRect(X(l.x - 14), Y(l.y, 48), 28 * cam.z, 20 * cam.z); disco(l.x, l.y, 14, som('#d9e6ea', 1), 48, .4); },
  mercado(l) { const f = ['#d63b4a', '#f2c230', '#2f7f86', '#e8743b', '#8db35c', '#1b77a8']; for (let i = 0; i < 6; i++) caja(l.x - 20 + i % 3 * 20, l.y - 9 + (i / 3 | 0) * 19, 16, 12, 9, 0, '#f3e6c8', f[i], 5); },
  hotel(l) { caja(l.x, l.y, 28, 20, 34, -.1, '#f2b7a0', '#a9445a'); for (let i = -1; i < 2; i++) for (const h of [8, 20]) { cx.fillStyle = '#7a2f42'; cx.fillRect(X(l.x + i * 8 - 2), Y(l.y + 10 - i, h + 6), 4 * cam.z, 6 * cam.z); } },
  tienda(l) { const i = l.n.length, f = ['#d63b4a', '#2f7f86', '#e8743b', '#1b77a8', '#b03a76']; caja(l.x, l.y, 26, 18, 13, 0, MUROS[i % MUROS.length], '#a9b4b8'); const w = 26 * cam.z / 6; for (let k = 0; k < 6; k++) { cx.fillStyle = k % 2 ? '#fff' : f[i % f.length]; cx.fillRect(X(l.x - 13) + k * w, Y(l.y + 9, 10), w + .4, 5 * cam.z); } },
};
function estatua(x, y) { caja(x, y, 12, 10, 12, 0, '#d8cfb8', '#e9e2cf'); const g = cam.z; cx.fillStyle = '#8a5a2b'; cx.beginPath(); cx.ellipse(X(x), Y(y, 26), 10 * g, 5 * g, -.15, 0, 7); cx.fill(); for (const d of [-7, -3, 4, 8]) cx.fillRect(X(x + d), Y(y, 24), 2 * g, 11 * g); cx.fillRect(X(x + 7), Y(y, 38), 4 * g, 11 * g); cx.fillRect(X(x - 2), Y(y, 41), 5 * g, 12 * g); cx.beginPath(); cx.arc(X(x), Y(y, 44), 3.4 * g, 0, 7); cx.fill(); cx.fillRect(X(x - 6), Y(y, 47), 12 * g, 2 * g); }
function lancha(c, x, y, a, b) { const g = cam.z; c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(X(x) - 14 * g, Y(y) + 1 * g, 28 * g, 2 * g); c.fillStyle = a; c.beginPath(); c.moveTo(X(x) - 13 * g, Y(y) - 5 * g); c.lineTo(X(x) + 15 * g, Y(y) - 6 * g); c.lineTo(X(x) + 9 * g, Y(y) + 2 * g); c.lineTo(X(x) - 10 * g, Y(y) + 2 * g); c.fill(); c.fillStyle = b; c.fillRect(X(x) - 6 * g, Y(y) - 10 * g, 9 * g, 5 * g); }
function elefante(x, y) {
  const g = cam.z * 1.5, a = X(x), b = Y(y); disco(x + 4, y + 2, 26, 'rgba(40,20,30,.2)');
  cx.fillStyle = '#f7f4ee'; cx.strokeStyle = '#a89f98'; cx.lineWidth = 1.2 * g;
  for (const d of [-11, -4, 5, 11]) { cx.beginPath(); cx.rect(a + d * g - 2.5 * g, b - 11 * g, 5 * g, 11 * g); cx.fill(); cx.stroke(); }
  cx.beginPath(); cx.ellipse(a, b - 17 * g, 16 * g, 10 * g, 0, 0, 7); cx.fill(); cx.stroke();
  cx.beginPath(); cx.moveTo(a + 24 * g, b - 20 * g); cx.quadraticCurveTo(a + 28 * g, b - 4 * g, a + 21 * g, b - 3 * g); cx.lineWidth = 6 * g; cx.strokeStyle = '#a89f98'; cx.stroke(); cx.lineWidth = 4 * g; cx.strokeStyle = '#f7f4ee'; cx.stroke();
  cx.lineWidth = 1.2 * g; cx.strokeStyle = '#a89f98'; cx.beginPath(); cx.arc(a + 18 * g, b - 23 * g, 8 * g, 0, 7); cx.fill(); cx.stroke(); cx.beginPath(); cx.ellipse(a + 12 * g, b - 22 * g, 5 * g, 8 * g, .2, 0, 7); cx.fillStyle = '#e9ddd8'; cx.fill(); cx.stroke();
  cx.fillStyle = '#333'; cx.beginPath(); cx.arc(a + 21 * g, b - 24 * g, 1.3 * g, 0, 7); cx.fill();
}
const sitioObra = o => { if (o.proy === 'via') { const z = MAPA.zonas[o.zona]; return [z.x, z.y]; } if (o.proy === 'puente') return [590, 330]; const p = Motor.PROYECTOS.find(p => p.id === o.proy), l = MAPA.lugares.find(l => l.n === p.lugar), i = Motor.PROYECTOS.indexOf(p); return [l.x + (i % 2 ? 44 : -44), l.y + 26]; };
function andamio(o) {
  const [x, y] = sitioObra(o), g = cam.z, a = X(x), b = Y(y); disco(x, y, 26, '#c99a5e'); palo(x - 12, y, 62, '#f2a51e', 4);
  cx.fillStyle = '#f2a51e'; cx.fillRect(a - 26 * g, b - 62 * g, 58 * g, 4 * g); cx.fillStyle = '#333'; cx.fillRect(a + 22 * g, b - 58 * g, 1.4 * g, 22 * g); cx.fillStyle = '#8a8578'; cx.fillRect(a + 17 * g, b - 37 * g, 12 * g, 8 * g);
  caja(x + 6, y + 4, 26, 18, 4 + 18 * Math.min(1, o.av), 0, '#b9b0a2', '#d3cbbd');
  cx.fillStyle = 'rgba(30,15,25,.75)'; cx.fillRect(a - 22, b + 9 * g, 44, 7); cx.fillStyle = '#ffd23f'; cx.fillRect(a - 21, b + 9 * g + 1, 42 * Math.min(1, o.av), 5);
}

const trazo = (c, v) => { c.beginPath(); v.pt.forEach((p, i) => i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1]))); };
function pueblo() {
  const inv = S.invierno, z = cam.z; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx.fillStyle = inv ? '#9dbb62' : '#dcc47c'; cx.fillRect(0, 0, W, H);
  cx.fillStyle = inv ? '#8dae57' : '#d2b76b'; for (let i = 0; i < 90; i++) { const x = -1700 + (i * 977 % 2900), y = -1200 + (i * 613 % 2400); cx.beginPath(); cx.ellipse(X(x), Y(y), (60 + i % 7 * 16) * z, (22 + i % 5 * 6) * z, 0, 0, 7); cx.fill(); }
  cx.lineJoin = cx.lineCap = 'round';
  for (const p of agua) {
    cx.beginPath(); p.forEach((q, i) => i ? cx.lineTo(X(q[0]), Y(q[1])) : cx.moveTo(X(q[0]), Y(q[1]))); cx.closePath();
    cx.strokeStyle = inv ? '#7d8a52' : '#f1e0ac'; cx.lineWidth = (inv ? 34 : 44) * z; cx.stroke();
    if (inv) { cx.strokeStyle = '#6f9691'; cx.lineWidth = 22 * z; cx.stroke(); }
    cx.fillStyle = inv ? '#6f9691' : '#5aa3a8'; cx.fill();
  }
  letraRio('Río Orinoco', 830, 260, 1.2); letraRio('Río Meta', 330, -960, .45); 
  for (const v of vias) { trazo(cx, v); cx.strokeStyle = inv ? '#c9b273' : '#e9d6a2'; cx.lineWidth = 64 * z; cx.globalAlpha = .55; cx.stroke(); } cx.globalAlpha = 1;
  const b = MAPA.pista; for (const [f, w] of [['#b9b08f', 50], ['#6f7276', 34]]) { cx.strokeStyle = f; cx.lineWidth = w * z; cx.lineCap = 'butt'; cx.beginPath(); for (let i = 0; i < b.length; i += 2) i ? cx.lineTo(X(b[i]), Y(b[i + 1])) : cx.moveTo(X(b[i]), Y(b[i + 1])); cx.stroke(); }
  cx.strokeStyle = '#fff'; cx.lineWidth = 2 * z; cx.setLineDash([16 * z, 14 * z]); cx.stroke(); cx.setLineDash([]); cx.lineCap = 'round';
  for (const pasa of [0, 1]) for (const v of vias) {
    const q = S.vias[v.z], w = (v.p ? 19 : 12) * z; trazo(cx, v);
    if (!pasa) { cx.strokeStyle = q < 30 ? '#a9743f' : q < 58 ? '#8f8069' : '#e8e2d2'; cx.lineWidth = w + 3 * z; cx.stroke(); continue; }
    cx.strokeStyle = q < 30 ? '#cf9a5c' : q < 58 ? '#9a9186' : '#4a484d'; cx.lineWidth = w; cx.stroke();
    if (q >= 58) { cx.strokeStyle = '#ffd23f'; cx.lineWidth = 1.5 * z; cx.setLineDash([9 * z, 9 * z]); cx.stroke(); cx.setLineDash([]); }
    else for (let d = 14, k = 0; d < v.L; d += 18 + q * 1.3, k++) { const [x, y] = punto(v, d); cx.fillStyle = inv ? '#7a5a38' : '#8a5f35'; cx.beginPath(); cx.ellipse(X(x + (k % 3 - 1) * 3), Y(y + (k % 2) * 3 - 1), (3 + k % 3) * z, 2.2 * z, 0, 0, 7); cx.fill(); if (inv) { cx.fillStyle = '#a5c0bd'; cx.beginPath(); cx.ellipse(X(x + (k % 3 - 1) * 3), Y(y + (k % 2) * 3 - 1), (2 + k % 3) * z, 1.4 * z, 0, 0, 7); cx.fill(); } }
  }
  const extra = [...S.obras.map(o => ({ k: 'obra', o, y: sitioObra(o)[1] })), ...S.elefantes.map((e, i) => { const [x, y] = sitioObra(e); return { k: 'elef', x: x + 20, y: y + 10 }; })].sort((a, b) => a.y - b.y);
  let j = 0; const pinta = c => c.k === 'obra' ? andamio(c.o) : elefante(c.x, c.y);
  for (const c of cosas) {
    while (j < extra.length && extra[j].y < c.y) pinta(extra[j++]);
    const sx = X(c.x), sy = Y(c.y); if (sx < -90 || sx > W + 90 || sy < -60 || sy > H + 120) continue;
    if (c.k === 'casa') { caja(c.x, c.y, c.w, c.d, c.h, c.a, c.m, c.r, 6); if (S.sis.luz > 45 && z > .45) { cx.fillStyle = '#ffe58a'; cx.fillRect(sx - 1.5 * z, Y(c.y + c.d / 2, 6), 3 * z, 3 * z); } }
    else if (c.k === 'arbol') arbol(c.x, c.y, c.h, c.t); else if (c.k === 'palma') palma(c.x, c.y, c.h); else LUGAR[c.t](c);
  }
  while (j < extra.length) pinta(extra[j++]);
  rotulos();
}
function letraRio(t, x, y, a) { cx.save(); cx.translate(X(x), Y(y)); cx.rotate(a); cx.fillStyle = 'rgba(255,255,255,.75)'; cx.font = `italic 600 ${Math.max(15, 46 * cam.z)}px Cabin,sans-serif`; cx.textAlign = 'center'; cx.fillText(t, 0, 0); cx.restore(); }
function rotulos() {
  const puestos = [], fijo = ['Gobernación', 'Alcaldía', 'Muelle', 'Aeropuerto Germán Olano', 'Cerro de la Bandera', 'Hospital San Juan de Dios'];
  cx.textBaseline = 'middle'; cx.textAlign = 'center';
  const pon = (t, x, y, f, fondo, tinta) => { cx.font = f; const w = cx.measureText(t).width + 14, h = 21, r = [x - w / 2, y - h / 2, w, h]; if (x < -w || x > W + w || puestos.some(p => r[0] < p[0] + p[2] + 2 && r[0] + w + 2 > p[0] && r[1] < p[1] + p[3] + 1 && r[1] + h + 1 > p[1])) return; puestos.push(r); cx.fillStyle = fondo; cx.beginPath(); cx.roundRect(...r, 5); cx.fill(); cx.fillStyle = tinta; cx.fillText(t, x, y + 1); };
  if (cam.z < 1.1) for (const z of MAPA.zonas) pon(z.n, X(z.x), Y(z.y), '700 14px Cabin,sans-serif', '#3a1226', '#fff');
  for (const l of [...MAPA.lugares].sort((a, b) => fijo.includes(b.n) - fijo.includes(a.n))) if (cam.z > (fijo.includes(l.n) ? .5 : .85)) pon(l.n, X(l.x), Y(l.y + l.r * .7) + 9, '600 13px Cabin,sans-serif', 'rgba(255,255,255,.93)', '#2a1420');
  cx.textBaseline = 'alphabetic';
}
function punto(v, d) { let i = 1; while (i < v.l.length - 1 && v.l[i] < d) i++; const k = (d - v.l[i - 1]) / (v.l[i] - v.l[i - 1] || 1), a = v.pt[i - 1], b = v.pt[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, b[0] - a[0]]; }

// --- lo que se mueve
const largas = vias.filter(v => v.L > 170), CM = ['#d63b4a', '#1b77a8', '#f2c230', '#3f8a7a', '#fff', '#e8743b'];
const motos = Array.from({ length: 46 }, (_, i) => ({ v: largas[i * 7 % largas.length], d: rnd() * 200, s: rnd() < .5 ? 1 : -1, r: .8 + rnd() * .5, c: CM[i % 6], t: i % 3 }));
const botes = Array.from({ length: 5 }, (_, i) => ({ k: i / 5, r: .000022 + rnd() * .00002, c: CM[i] }));
const gotas = Array.from({ length: 130 }, () => [rnd(), rnd(), .6 + rnd() * .8]);
function vivo(dt, t) {
  ox.setTransform(dpr, 0, 0, dpr, 0, 0); ox.clearRect(0, 0, W, H); const g = cam.z, n = Math.round(12 + S.sis.empleo * .34);
  botes.forEach(b => { b.k = (b.k + b.r * dt) % 1; const a = -1.0 + b.k * 2.3; lancha(ox, 40 + Math.cos(a) * 880, 30 + Math.sin(a) * 900, '#fff', b.c); });
  motos.slice(0, n).forEach((m, i) => {
    const q = S.vias[m.v.z]; m.d += m.s * m.r * dt * (.012 + q * .0005); if (m.d > m.v.L) { m.d = m.v.L; m.s = -1; } if (m.d < 0) { m.d = 0; m.s = 1; }
    const [x, y, dx] = punto(m.v, m.d), br = q < 45 ? Math.abs(Math.sin(t * .012 + i)) * 2.4 : 0, a = X(x) + 3 * g * m.s, b = Y(y, br), f = dx * m.s >= 0 ? 1 : -1; if (a < -20 || a > W + 20 || b < -20 || b > H + 20) return;
    ox.fillStyle = 'rgba(30,15,25,.25)'; ox.fillRect(a - 8 * g, Y(y) - 1, 16 * g, 2.5 * g);
    if (!S.invierno && q < 35) { ox.fillStyle = 'rgba(214,170,110,.4)'; ox.beginPath(); ox.arc(a - 12 * g * f, b - 2 * g, 5 * g, 0, 7); ox.fill(); }
    ox.fillStyle = m.c; if (m.t) { ox.fillRect(a - 8 * g * f, b - 13 * g, 11 * g * f, 11 * g); ox.fillStyle = '#2a1420'; ox.fillRect(a - 6 * g * f, b - 10 * g, 7 * g * f, 4 * g); ox.fillStyle = m.c; ox.fillRect(a + 3 * g * f, b - 6 * g, 5 * g * f, 4 * g); } else { ox.fillRect(a - 6 * g, b - 5 * g, 12 * g, 3 * g); ox.fillStyle = '#2a1420'; ox.fillRect(a - 2 * g, b - 12 * g, 4 * g, 8 * g); }
    ox.fillStyle = '#1c1016'; ox.beginPath(); ox.arc(a - 5 * g, b - 1.5 * g, 2.3 * g, 0, 7); ox.arc(a + 5 * g, b - 1.5 * g, 2.3 * g, 0, 7); ox.fill();
  });
  if (S.invierno) { ox.fillStyle = 'rgba(40,60,80,.13)'; ox.fillRect(0, 0, W, H); if (!quieto) { ox.strokeStyle = 'rgba(235,245,250,.5)'; ox.lineWidth = 1.2; ox.beginPath(); for (const p of gotas) { p[1] = (p[1] + dt * .0011 * p[2]) % 1; const x = p[0] * W, y = p[1] * H; ox.moveTo(x, y); ox.lineTo(x - 3, y + 13 * p[2]); } ox.stroke(); } }
}
let ant = 0, prim = true;
function cuadro(t) {
  requestAnimationFrame(cuadro); if (!S || document.hidden || t - ant < 30) return; const dt = Math.min(80, t - ant); ant = t;
  if (sucio) { pueblo(); sucio = false; prim = true; }
  if (!quieto || prim) { vivo(quieto ? 0 : dt, t); prim = false; }
}
const topes = () => { const zm = Math.max(W / 2300, H / (2000 * T)); cam.z = Math.max(zm, Math.min(2.4, cam.z)); const mx = W / 2 / cam.z, my = H / 2 / cam.z / T; cam.x = Math.max(-1400 + mx, Math.min(900 - mx, cam.x)); cam.y = Math.max(-1000 + my, Math.min(1000 - my, cam.y)); sucio = true; };
function zoom(f, px = W / 2, py = H / 2) { const x = (px - W / 2) / cam.z + cam.x, y = (py - H / 2) / cam.z / T + cam.y; cam.z *= f; topes(); cam.x = x - (px - W / 2) / cam.z; cam.y = y - (py - H / 2) / cam.z / T; topes(); }

globalThis.Mapa = {
  montar(a, b, alTocar) {
    cv = a; ov = b; cx = a.getContext('2d'); ox = b.getContext('2d'); tocar = alTocar;
    const medir = () => { dpr = Math.min(2, devicePixelRatio || 1); W = b.clientWidth; H = b.clientHeight; for (const c of [a, b]) { c.width = W * dpr; c.height = H * dpr; } topes(); };
    medir(); cam.z = W < 700 ? .62 : .72; if (W < 700) { cam.x = 90; cam.y = 60; } topes();
    const vigia = new ResizeObserver(medir); vigia.observe(b);
    const ptr = new Map(); let mov = 0, dist = 0;
    b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.offsetX, e.offsetY]); if (ptr.size === 1) mov = 0; dist = 0; });
    b.addEventListener('pointermove', e => {
      const p = ptr.get(e.pointerId); if (!p) return; const n = [e.offsetX, e.offsetY];
      if (ptr.size === 1) { cam.x -= (n[0] - p[0]) / cam.z; cam.y -= (n[1] - p[1]) / cam.z / T; mov += Math.hypot(n[0] - p[0], n[1] - p[1]); topes(); }
      ptr.set(e.pointerId, n);
      if (ptr.size === 2) { const [u, v] = [...ptr.values()], d = Math.hypot(u[0] - v[0], u[1] - v[1]); if (dist) zoom(d / dist, (u[0] + v[0]) / 2, (u[1] + v[1]) / 2); dist = d; mov = 99; }
    });
    const suelta = e => { if (!ptr.delete(e.pointerId) || e.type !== 'pointerup' || mov > 8 || ptr.size) return; const x = (e.offsetX - W / 2) / cam.z + cam.x, y = (e.offsetY - H / 2) / cam.z / T + cam.y;
      if (enAgua(x, y)) return; let z = 0, d = 1e9; MAPA.zonas.forEach((q, i) => { const k = Math.hypot(q.x - x, q.y - y); if (k < d) { d = k; z = i; } }); tocar(z); };
    b.addEventListener('pointerup', suelta); b.addEventListener('pointercancel', suelta);
    b.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.13 : .885, e.offsetX, e.offsetY); }, { passive: false });
    document.fonts?.ready.then(() => sucio = true); requestAnimationFrame(cuadro);
  },
  usar(s) { S = s; sucio = true; }, repintar() { sucio = true; }, zoom,
  ir(z) { const q = MAPA.zonas[z]; cam.x = q.x; cam.y = q.y; topes(); },
};
}
