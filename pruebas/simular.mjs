// Juega partidas con jugadores automáticos para revisar el equilibrio.  Uso: node pruebas/simular.mjs [partidas]
import assert from 'node:assert';
await import('../datos/carreno.js'); await import('../js/cartas.js'); await import('../js/sagas.js'); await import('../js/motor.js'); await import('../js/rumbos.js');
const M = Motor, N = +(process.argv[2] || 300);

const peor = s => {                       // la obra que más le sirve al progreso por peso gastado
  const op = s.vias.map((v, z) => ({ proy: 'via', zona: z, val: .04 * Math.max(0, 94 - v) / M.VIA_COSTO }));
  for (const p of M.PROYECTOS.filter(p => p.sis !== 'vacuna' && M.disponible(s, p) && (!p.rumbo || !s.rumbo || p.rumbo === s.rumbo))) op.push({ proy: p.id, val: .18 * Math.min(100 - s.sis[p.sis], p.gana * (s.hechas[p.id] ? .6 : 1)) / p.costo });
  return op.filter(o => !M.ocupada(s, o.proy, o.zona)).sort((a, b) => b.val - a.val);
};
const obrar = (s, c) => {
  if (s.vacuna > 40 && !M.puedeObra(s, 'policia', 0, c)) return M.contratar(s, 'policia', 0, c);
  if (s.aire && !s.aire.quebro) { M.tarifa(s, s.aire.guerra ? 200 : 300); if (s.aire.fondo < -500) M.inyectar(s); }
  for (const o of peor(s).slice(0, 4)) if (!M.puedeObra(s, o.proy, o.zona, c)) return M.contratar(s, o.proy, o.zona, c); };
const BOTS = {
  santo: { taj: 0, carta: () => 'dura', voto: () => 'pueblo', turno: s => obrar(s, 'honesta') },
  ladron: { taj: 40, carta: () => 'facil', voto: () => 'obediente', turno: s => { obrar(s, 'amigo'); if (s.exp > 75) M.movida(s, 'carpeta'); if (s.poder < 25) M.movida(s, 'mercados'); } },
  // roba lo justo: ensucia las manos cuando le falta poder y se limpia cuando el expediente sube
  azaroso: { taj: 12, carta: () => Math.random() < .5 ? 'facil' : 'dura', voto: (s, c) => { const o = M.opcionesVoto(s, c); return o[Math.floor(Math.random() * o.length)]; },
    turno: s => { if (s.poder < 25) M.movida(s, 'mercados'); if (s.exp > 70) M.movida(s, 'carpeta'); obrar(s, ['amigo', 'honesta', 'barato'][Math.floor(Math.random() * 3)]); } },
  equilibrista: { taj: 14,
    carta: (s, d) => {
      const nota = o => { const e = o.ef; let v = 0; for (const k of M.SIS) v += (e[k] || 0) * .9; v += (e.vias || 0) * 1.4 + (e.caja || 0) / 130 + (e.caleta || 0) / 90;
        v += (e.poder || 0) * (s.poder < 30 ? 1.6 : .4) - (e.exp || 0) * (s.exp > 55 ? 1.4 : .3) - (e.muertos || 0) * 4 - (o.factura && o.crudo ? 6 : 0); return v; };
      return nota(d.facil) > nota(d.dura) ? 'facil' : 'dura'; },
    voto: s => s.poder > 25 ? 'capaz' : 'obediente',
    turno: s => { s.tajada = s.exp > 55 ? 5 : s.caleta < 200 ? 25 : 12; if (s.poder < 22) M.movida(s, 'mercados'); if (s.exp > 60) M.movida(s, 'carpeta'); if (s.caleta > 750) M.movida(s, 'devolver'); obrar(s, 'honesta'); } },
};
// todo diálogo tiene remate y toda factura citada existe
for (const [id, c] of [...CARTAS.map(c => [c.id, c]), ...Object.entries(FACTURAS)]) {
  assert(REMATES[id]?.length === 2, 'sin remate: ' + id); assert(GENTE[c.q], 'sin personaje: ' + id);
  for (const l of ['facil', 'dura']) for (const f of [c[l].factura || []].flatMap(f => Array.isArray(f[0]) ? f : f.length ? [f] : [])) assert(FACTURAS[f[0]], f[0]);
}
// el Concejo siempre cobra, y la obra honesta cuesta el doble de soborno
for (const p of ['via', ...M.PROYECTOS.map(p => p.id)]) { const [a, h] = ['amigo', 'honesta'].map(c => M.cotizar(M.nuevo(1), M.baseDe(p), c)); assert(a.peaje >= 50 && h.peaje >= 1.8 * a.peaje && a.com > a.peaje, 'cobros de ' + p); }
const vistas = new Set(), finales = {};
// jugador que decide al azar: sirve para recorrer todas las ramas
for (const k of ['turismo', 'comercio', 'campo', 'aire']) BOTS['rumbo ' + k] = { ...BOTS.equilibrista, rumbo: k };
const res = {};
for (const [n, b] of Object.entries(BOTS)) {
  const fin = {}, an = [], prog = [], rob = [], mu = []; let cartas = 0;
  for (let i = 0; i < N; i++) {
    const s = M.nuevo(i * 7919 + 1); s.tajada = b.taj; if (b.rumbo) s.rumbo = b.rumbo;
    while (!s.fin) {
      if (s.cola.length) {
        const c = s.cola[0]; cartas++;
        if (c.voto) M.votar(s, c.voto, b.voto(s, c.voto)) || M.votar(s, c.voto, 'pueblo'); else vistas.add(c.id), assert(!/[{}]/.test(M.texto(s, c)), c.id), M.resolver(s, b.carta(s, M.buscar(c)));
      } else { b.turno(s); M.tick(s); }
      for (const k of ['caja', 'caleta', 'poder', 'exp']) assert(Number.isFinite(s[k]) && s[k] >= 0, k);
    }
    finales[finalDe(s)] = 1; assert(FINALES[finalDe(s)]); fin[s.fin] = (fin[s.fin] || 0) + 1; if (s.fin === 'gana') an.push(s.mes / 12);
    prog.push(M.progreso(s)); rob.push(s.robado); mu.push(s.mes / 12);
  }
  const med = a => a.length ? +a.sort((x, y) => x - y)[a.length >> 1].toFixed(1) : null;
  res[n] = { fin, gana: (fin.gana || 0) / N, 'años al ganar': med(an), 'años jugados': med(mu), progreso: med(prog), robado: med(rob), cartas: Math.round(cartas / N) };
}
for (const k in res) console.log(k.padEnd(16), JSON.stringify(res[k]));
const todas = [...CARTAS.map(c => c.id), ...Object.keys(FACTURAS)];
console.log('historias', vistas.size, 'de', todas.length, '| sin ver:', todas.filter(x => !vistas.has(x)).join(' ') || 'ninguna', '| finales:', Object.keys(finales).join(' '));
assert(res.santo.gana < .02, 'ser santo no debería alcanzar'); assert(res.ladron.gana < .02, 'robar todo no debería alcanzar');
assert(res.equilibrista.gana > .6 && res.equilibrista.gana < .97, 'jugar bien debería ganar seguido, no siempre');
for (const k of ['turismo', 'comercio', 'campo', 'aire']) assert(res['rumbo ' + k].gana > .4, 'rumbo sin salida: ' + k);
console.log('Equilibrio correcto');
