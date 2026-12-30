// Reglas del juego, sin nada de pantalla: las usan js/ui.js y pruebas/simular.mjs.
// La plata va en millones de pesos de juego.
{
const SIS = ['agua', 'luz', 'salud', 'empleo'];
const PROYECTOS = [
  { id: 'red', sis: 'agua', n: 'Red de acueducto', costo: 1500, gana: 22, meses: 9, lugar: 'Tanque del acueducto' },
  { id: 'potable', sis: 'agua', n: 'Planta de agua potable', costo: 2300, gana: 34, meses: 12, lugar: 'Tanque del acueducto' },
  { id: 'redes', sis: 'luz', n: 'Redes eléctricas nuevas', costo: 1400, gana: 22, meses: 8, lugar: 'La electrificadora' },
  { id: 'solar', sis: 'luz', n: 'Parque solar', costo: 2500, gana: 36, meses: 12, lugar: 'La electrificadora' },
  { id: 'lanchas', sis: 'salud', n: 'Lanchas ambulancia', costo: 800, gana: 13, meses: 5, lugar: 'Muelle' },
  { id: 'dotacion', sis: 'salud', n: 'Quirófano y equipos', costo: 2200, gana: 36, meses: 11, lugar: 'Hospital San Juan de Dios' },
  { id: 'policia', sis: 'vacuna', n: 'Puesto de policía y alumbrado', costo: 1100, gana: -36, meses: 6, lugar: 'Plaza de mercado' },
  { id: 'tur1', rumbo: 'turismo', nivel: 1, sis: 'empleo', n: 'Muelle y malecón', costo: 1300, gana: 16, meses: 8, lugar: 'Muelle' },
  { id: 'tur2', rumbo: 'turismo', nivel: 2, sis: 'empleo', n: 'Ruta de toninas y pesca', costo: 1200, gana: 16, meses: 6, lugar: 'Hotel La Tonina' },
  { id: 'tur3', rumbo: 'turismo', nivel: 3, sis: 'empleo', n: 'Hotel flotante', costo: 2300, gana: 26, meses: 11, lugar: 'Muelle' },
  { id: 'com1', rumbo: 'comercio', nivel: 1, sis: 'empleo', n: 'Plaza de mercado nueva', costo: 1100, gana: 15, meses: 7, lugar: 'Plaza de mercado' },
  { id: 'com2', rumbo: 'comercio', nivel: 2, sis: 'empleo', n: 'Calle de los locales', costo: 1300, gana: 17, meses: 8, lugar: 'Boutique La Pinta' },
  { id: 'com3', rumbo: 'comercio', nivel: 3, sis: 'empleo', n: 'Centro comercial de frontera', costo: 2200, gana: 25, meses: 11, lugar: 'Celulares El Rebusque' },
  { id: 'cam1', rumbo: 'campo', nivel: 1, sis: 'empleo', n: 'Vivero de marañón', costo: 900, gana: 11, meses: 9, lugar: 'Ferretería El Sobrecosto' },
  { id: 'cam2', rumbo: 'campo', nivel: 2, sis: 'empleo', n: 'Planta de marañón', costo: 1600, gana: 21, meses: 9, lugar: 'Ferretería El Sobrecosto' },
  { id: 'cam3', rumbo: 'campo', nivel: 3, sis: 'empleo', n: 'Exportación por el río', costo: 2000, gana: 27, meses: 10, lugar: 'Muelle' },
  { id: 'air1', rumbo: 'aire', nivel: 1, sis: 'empleo', n: 'Una avioneta y mucha fe', costo: 1200, gana: 15, meses: 5, lugar: 'Aeropuerto Germán Olano' },
  { id: 'air2', rumbo: 'aire', nivel: 2, sis: 'empleo', n: 'Un avión de verdad', costo: 1700, gana: 22, meses: 7, lugar: 'Aeropuerto Germán Olano' },
  { id: 'air3', rumbo: 'aire', nivel: 3, sis: 'empleo', n: 'Tres rutas diarias', costo: 2200, gana: 31, meses: 9, lugar: 'Aeropuerto Germán Olano' },
];
const CONTRATISTAS = {
  amigo: { n: 'Don Próspero, el amigo', precio: 1.45, q: .45, vel: 1.15, peaje: 1, poder: 3, exp: 6, com: .13, falla: .2 },
  barato: { n: 'El más barato', precio: .75, q: .33, vel: .9, peaje: 1, poder: 0, exp: 1, com: 0, falla: .3 },
  honesta: { n: 'Clara Plomada, la ingeniera', precio: 1, q: .94, vel: .9, peaje: 2, poder: -5, exp: 0, com: 0, falla: .02 },
};
const GOBIERNOS = {
  obediente: { n: 'Obediente', mordida: 20, vel: .9, toma: 1 },
  capaz: { n: 'Capaz', mordida: 7, vel: 1.2, toma: .5 },
  rival: { n: 'Del Tigre Mocho', mordida: 34, vel: .65, toma: 0 },
  chiguiro: { n: 'El Chigüiro', mordida: 0, vel: .85, toma: 0 },
  yuleidy: { n: 'Yuleidy', mordida: 3, vel: 1.25, toma: 0 },
};
// perillas de equilibrio: se prueban con pruebas/simular.mjs
const AJ = globalThis.AJUSTE = { giro: 1030, empleo: 9, cae: .16, llueve: .5, seca: .14, olvido: -.4, tajExp: .12, enfria: -.62, golpe: .7, rumbo: 40, carga: .022, concejo: 25, voto: .03 };
const VIA_COSTO = 850, META = 70, MAX_ANIOS = 24;
const lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));

function azar(s) {
  s.rng = (s.rng + 0x6D2B79F5) | 0;
  let t = Math.imul(s.rng ^ s.rng >>> 15, 1 | s.rng);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
const entre = (s, a, b) => a + Math.floor(azar(s) * (b - a + 1));

function nuevo(semilla = Date.now() % 1e9) {
  const s = {
    v: 1, rng: semilla | 0, mes: 0, caja: 1400, caleta: 180, poder: 55, exp: 10, callo: 0, tajada: 10,
    sis: { agua: 28, luz: 32, salud: 27, empleo: 30 }, vias: [], qvia: [], obras: [], elefantes: [], hechas: {},
    alcaldia: 'obediente', gobernacion: 'obediente', electos: {}, cola: [], facturas: [], vistas: {}, prox: 1,
    libro: [], robado: 0, devuelto: 0, muertos: 0, hist: [], racha: 0, giro: null, dec: {}, oidas: {}, tocadas: {}, usos: {}, contratos: 0, vacuna: 12, aire: null, invierno: false, fin: null,
  };
  for (let i = 0; i < 7; i++) { s.vias.push(10 + entre(s, 0, 16)); s.qvia.push(.4); }
  s.vias[0] = 34;
  return s;
}
const nivel = (s, r) => PROYECTOS.filter(p => p.rumbo === r && s.hechas[p.id]).length;
const niveles = s => PROYECTOS.filter(p => p.rumbo && s.hechas[p.id]).length;
const mediaVias = s => s.vias.reduce((a, b) => a + b, 0) / s.vias.length;
const progreso = s => .28 * mediaVias(s) + .18 * SIS.reduce((a, k) => a + s.sis[k], 0);
const esInvierno = m => m % 12 >= 3 && m % 12 <= 10;           // abril a noviembre
const sosten = s => 1.1 + s.callo * .034;                       // segundos para hacer lo correcto

function aplicar(s, ef = {}) {
  for (const k in ef) {
    const v = ef[k];
    if (SIS.includes(k)) s.sis[k] = lim(s.sis[k] + v);
    else if (k === 'vias') s.vias = s.vias.map(x => lim(x + v));
    else if (k === 'caja' || k === 'caleta') s[k] = Math.max(0, s[k] + v);
    else if (k === 'vacuna') s.vacuna = lim(s.vacuna + v);
    else if (k === 'robo') s.robado += v;
    else if (k === 'muertos') s.muertos += v;
    else s[k] = lim(s[k] + v);
  }
}
const anotar = (s, tipo, t) => s.libro.push({ m: s.mes, tipo, t });
const facturar = (s, id, a, b, ctx) => s.facturas.push({ id, m: s.mes + entre(s, a, b), ctx });

// --- obras
const costoClima = s => s.invierno ? 1.15 : 1;
const disponible = (s, p) => !p.rumbo || (!s.hechas[p.id] && nivel(s, p.rumbo) === p.nivel - 1 && !(p.rumbo === 'aire' && s.aire?.quebro));
function cotizar(s, base, c) {
  const k = CONTRATISTAS[c], costo = Math.round(base * k.precio * costoClima(s) / 10) * 10;
  return { ...k, costo, peaje: Math.round((AJ.concejo + base * AJ.voto) * k.peaje / 5) * 5, com: Math.round(costo * k.com / 5) * 5 };
}
const baseDe = (proy) => proy === 'via' ? VIA_COSTO : PROYECTOS.find(p => p.id === proy).costo;
const ocupada = (s, proy, zona) => s.obras.some(o => o.proy === proy && (proy !== 'via' || o.zona === zona)) ||
  s.elefantes.some(o => o.proy === proy && (proy !== 'via' || o.zona === zona));
const nombreObra = (proy, zona) => proy === 'via' ? 'Vías de ' + MAPA.zonas[zona].n : PROYECTOS.find(p => p.id === proy).n;

function puedeObra(s, proy, zona, c) {
  const z = cotizar(s, baseDe(proy), c);
  const pr = PROYECTOS.find(p => p.id === proy);
  if (ocupada(s, proy, zona)) return 'Ya hay una obra ahí';
  if (pr && !disponible(s, pr)) return 'Todavía no se puede';
  const nec = pr?.rumbo && pr.nivel === 1 ? RUMBOS[pr.rumbo].necesita(s) : true;
  if (nec !== true) return nec;
  if (s.obras.length >= 3) return 'Solo caben tres obras a la vez';
  if (s.caja < z.costo) return 'Falta plata en la caja';
  if (s.caleta < z.peaje) return 'Falta caleta para el Concejo';
  return '';
}
function contratar(s, proy, zona, c) {
  if (puedeObra(s, proy, zona, c)) return false;
  const z = cotizar(s, baseDe(proy), c), n = nombreObra(proy, zona);
  s.caja -= z.costo; s.caleta -= z.peaje; s.caleta += z.com; s.devuelto += z.peaje;
  s.robado += z.com + (c === 'amigo' ? Math.round(z.costo * .2) : 0);
  aplicar(s, { poder: z.poder, exp: z.exp + 1, callo: c === 'honesta' ? -2 : c === 'amigo' ? 3 : 1 });
  anotar(s, c === 'honesta' ? 'bien' : 'mal', c === 'honesta' ? `Sobornó al Concejo para que ${n} se hiciera bien` :
    c === 'amigo' ? `Le dio ${n} a don Próspero con sobrecosto` : `Le dio ${n} al más barato, sin mirar`);
  s.contratos++; if (proy === 'via') s.tocadas[zona] = 1;
  const dur = proy === 'via' ? 6 : PROYECTOS.find(p => p.id === proy).meses;
  const muere = azar(s) < z.falla ? .35 + azar(s) * .5 : 0;
  s.obras.push({ proy, zona, c, q: z.q, dur: dur / z.vel, av: 0, muere, n, costo: z.costo });
  return true;
}
function terminar(s, o) {
  let gan = 0;
  if (o.proy === 'via') {
    gan = Math.max(0, 30 + o.q * 68 - s.vias[o.zona]);
    s.vias[o.zona] = lim(s.vias[o.zona] + gan); s.qvia[o.zona] = o.q;
  } else {
    const p = PROYECTOS.find(x => x.id === o.proy), veces = s.hechas[o.proy] = (s.hechas[o.proy] || 0) + 1;
    gan = p.gana * (.3 + .7 * o.q) * (veces > 1 ? .6 : 1);
    if (p.sis === 'vacuna') { s.vacuna = lim(s.vacuna + gan); gan = 0; } else s.sis[p.sis] = lim(s.sis[p.sis] + gan);
    if (p.id === 'air1') s.aire = { tarifa: 320, ratena: 460, fondo: 300, fama: 50, guerra: 0, paz: 4, ganadas: 0, pax: 0, cuota: 0, neto: 0 };
  }
  aplicar(s, { poder: 3 });
  if (o.q < .6 && gan && azar(s) < .6) facturar(s, 'caida', 9, 20, { obra: o.n, proy: o.proy, zona: o.zona, pierde: gan * .7 });
}
function elefante(s, i, que) {
  const e = s.elefantes[i];
  if (que === 'cinta') {
    if (e.cinta) return false;
    e.cinta = 1; aplicar(s, { poder: 6, exp: 6, callo: 4 });
    anotar(s, 'mal', `Inauguró ${e.n} sin terminar`);
  } else {
    const c = Math.round(e.costo * .5 / 10) * 10;
    if (s.caja < c) return false;
    s.caja -= c; rescatar(s, i); aplicar(s, { callo: -3 });
    anotar(s, 'bien', `Terminó ${e.n}, que otro dejó tirado`);
  }
  return true;
}

function rescatar(s, i) { const [e] = s.elefantes.splice(i, 1); if (e.proy !== 'puente') terminar(s, { ...e, q: .8 }); }

// --- movidas
const MOVIDAS = {
  mercados: { n: 'Repartir mercados', d: 'La gente come una semana y lo recuerda un mes.', caleta: -150, ef: { poder: 7, callo: 2 }, l: 'Compró cariño con mercados' },
  carpeta: { n: 'Perder una carpeta', d: 'Los archivos se mojan. Pasa mucho en invierno.', caleta: -260, ef: { exp: -14, callo: 3 }, l: 'Desapareció pruebas' },
  devolver: { n: 'Donación anónima', d: 'Pasa plata de su caleta a la caja pública. Nadie se lo va a agradecer.', caleta: -200, ef: { caja: 200, exp: 1, callo: -2 }, l: 'Devolvió $200 millones sin decir nada', bien: 1 },
};
// el cariño y el silencio se encarecen cada vez que se compran
const costoMovida = (s, id) => Math.round(-MOVIDAS[id].caleta * (MOVIDAS[id].bien ? 1 : 1 + .16 * (s.usos[id] || 0)) / 10) * 10;
function movida(s, id) {
  const m = MOVIDAS[id];
  const c = costoMovida(s, id);
  if (s.caleta < c) return false;
  s.caleta -= c; aplicar(s, m.ef); s.usos[id] = (s.usos[id] || 0) + 1;
  if (m.bien) s.devuelto += c;
  anotar(s, m.bien ? 'bien' : 'mal', m.l);
  return true;
}
function fijarTajada(s, v) {
  v = lim(v, 0, 40);
  if (v > s.tajada) aplicar(s, { callo: 1 });
  s.tajada = v;
}

// --- cartas
const buscar = c => c.f ? FACTURAS[c.id] : CARTAS.find(x => x.id === c.id);
function texto(s, c) {
  const eco = !c.f && (ECOS[c.id] || []).find(e => e[0](s));
  return (eco ? eco[1] : buscar(c).t).replace(/\{(\w+)\}/g, (_, k) => c.ctx?.[k] ?? '');
}
function resolver(s, lado) {
  const c = s.cola.shift(), d = buscar(c), o = d[lado], facil = lado === 'facil';
  const ef = { callo: facil ? 3 : -2, ...o.ef };
  if (!facil && ef.poder < 0) ef.poder *= AJ.golpe;
  aplicar(s, ef);
  if (o.factura) for (const f of Array.isArray(o.factura[0]) ? o.factura : [o.factura]) facturar(s, ...f);
  s.dec[c.id] = lado;
  if (c.id === 'colchon' && facil) s.finca = 1;
  if (typeof o.haz === 'function') o.haz(s, c.ctx);
  if (o.haz === 'cero') s.tajada = 0;
  if (o.haz === 'doblar') s[c.ctx.k] = 'obediente';
  anotar(s, facil ? 'mal' : 'bien', `${facil ? o.crudo : o.t}. ${facil ? o.mal[0] : o.mal}`);
  revisar(s);
  return (REMATES[c.id] || [])[facil ? 0 : 1] || '';
}
function soltarCarta(s, c) {                                     // entra a la cola y pega el golpe inicial
  const d = buscar(c);
  if (c.f) {
    aplicar(s, d.golpe);
    if (c.id === 'caida' && c.ctx) {
      const p = PROYECTOS.find(x => x.id === c.ctx.proy);
      if (p) s.sis[p.sis] = lim(s.sis[p.sis] - c.ctx.pierde); else s.vias[c.ctx.zona] = lim(s.vias[c.ctx.zona] - c.ctx.pierde);
    }
  }
  s.cola.push(c);
}
function sacarCarta(s) {
  if (!Object.keys(s.vistas).length) { s.vistas.ambulancia = s.mes; return soltarCarta(s, { id: 'ambulancia' }); }   // la que explica el juego
  const p = CARTAS.filter(c => (!c.si || c.si(s)) && (s.vistas[c.id] === undefined || (c.r && s.mes - s.vistas[c.id] > 40)));
  if (!p.length) return;
  const nuevas = p.filter(c => s.vistas[c.id] === undefined), urg = nuevas.filter(c => c.pri), m = urg.length ? urg : nuevas.length && azar(s) < .75 ? nuevas : p;
  const c = m[Math.floor(azar(s) * m.length)];
  s.vistas[c.id] = s.mes;
  soltarCarta(s, { id: c.id, ctx: c.ctx?.(s) });
}

// --- elecciones
const costoVoto = (s, t) => ({ obediente: 300, capaz: 180, yuleidy: 120 })[t] || 0;
// quién se puede lanzar depende de lo que haya pasado antes
function opcionesVoto(s, cargo) {
  const o = ['obediente', 'capaz'];
  if (s.dec.censo === 'facil' && s.dec.difunto !== 'dura') o.push('muertos');
  if (cargo === 'alcaldia') {
    if (s.dec.yuleidy === 'dura') o.push('yuleidy');
    if (s.fama || s.elefantes.length >= 2 || s.callo > 65) o.push('chiguiro');
  }
  return [...o, 'pueblo'];
}
function votar(s, cargo, t) {
  if (s.caleta < costoVoto(s, t)) return false;
  s.cola.shift(); s.caleta -= costoVoto(s, t);
  if (t === 'pueblo') {
    const p = progreso(s) / 100;
    t = azar(s) < p ? 'capaz' : 'rival';
    aplicar(s, { callo: -4 });
    anotar(s, 'bien', `Dejó que el pueblo eligiera ${cargo === 'alcaldia' ? 'alcalde' : 'gobernador'}`);
  } else if (t === 'muertos') {
    t = 'obediente'; aplicar(s, { poder: 3, exp: 9, callo: 4 });
    anotar(s, 'mal', 'Ganó unas elecciones con 1.900 votos del cementerio');
  } else if (t === 'chiguiro' || t === 'yuleidy') {
    if (t === 'chiguiro') s.chig = 1;
    aplicar(s, { poder: t === 'chiguiro' ? -3 : -6, callo: -6 });
    anotar(s, 'bien', t === 'chiguiro' ? 'Dejó que ganara un chigüiro' : 'Apoyó a Yuleidy para la Alcaldía');
  } else {
    aplicar(s, t === 'capaz' ? { poder: -5, callo: -2 } : { poder: 5, exp: 5, callo: 3 });
    anotar(s, t === 'capaz' ? 'bien' : 'mal', t === 'capaz' ? 'Compró unos votos para que ganara alguien capaz' : 'Compró votos para poner a un obediente');
  }
  s[cargo] = t;
  revisar(s);
  return t;
}

// --- la aerolínea: usted pone la tarifa (miles de pesos) y Ratena responde
const CUPO = [0, 480, 1000, 1900];
function volar(s) {
  const a = s.aire, niv = nivel(s, 'aire');
  if (!a || !niv || a.quebro) return;
  const mercado = 420 + s.sis.empleo * 8 + nivel(s, 'turismo') * (s.invierno ? 90 : 230), alto = Math.max(.35, 1.45 - Math.min(a.tarifa, a.vencida ? 9999 : a.ratena) / 620);
  a.cuota = a.vencida ? 1 : 1 / (1 + Math.exp((a.tarifa - a.ratena) / 75 - (a.fama - 50) / 28));
  a.pax = Math.round(Math.min(CUPO[niv], mercado * alto * a.cuota));
  a.neto = Math.round(a.pax * a.tarifa / 1000 - 46 * niv - a.pax * .1);
  a.fondo += a.neto; a.fama = lim(a.fama + (a.tarifa <= 300 ? .7 : a.tarifa > 520 ? -1.4 : .1));
  if (a.fondo > 900) { s.caja += a.fondo - 900; a.giro = a.fondo - 900; a.fondo = 900; } else a.giro = 0;
  if (a.guerra > 0) {
    a.ratena = 120;
    if (--a.guerra === 0) { a.paz = 9; a.ratena = 420; if (a.aguanta) { a.ganadas++; a.aguanta = 0; s.aviso = a.ganadas >= 2 ? 'Ratena no aguantó otra guerra y se fue de Carreño.' : 'Usted aguantó. Ratena vuelve a subir el tiquete… por ahora.'; if (a.ganadas >= 2) a.vencida = 1; } }
  } else if (!a.vencida) {
    a.ratena += (Math.max(260, Math.min(480, a.tarifa + 70)) - a.ratena) * .25;
    if (a.paz > 0) a.paz--; else if (a.cuota > .5 && !s.cola.length) { a.guerra = 6 + entre(s, 0, 3); a.ratena = 120; soltarCarta(s, { id: 'guerra', f: 1 }); }
  }
  if (a.fondo < -900) {
    a.quebro = 1; aplicar(s, { empleo: -14, poder: -10 }); anotar(s, 'pasa', 'Quebró la aerolínea. Ratena mandó una corona de flores');
    s.aviso = 'Quebró su aerolínea. Ratena mandó una corona de flores.';
  }
}
const tarifa = (s, v) => { s.aire.tarifa = lim(v, 80, 1200); };
const inyectar = s => { if (s.caja < 200) return false; s.caja -= 200; s.aire.fondo += 200; return true; };

// --- servicios por barrio: la red llega primero al centro y de última a las parcelas
const TURNO = [0, 10, 18, 14, 26, 20, 38];
const horas = (s, k, z) => Math.round(24 * lim((s.sis[k] - TURNO[z] * .8 + (k === 'agua' && s.invierno ? 4 : 0)) / 62, 0, 1));
const huecos = (s, z) => Math.round(Math.max(0, 62 - s.vias[z]) * (s.invierno ? 5.3 : 4.1));

function girar(s) {
  const n = Math.round(AJ.giro + s.sis.empleo * AJ.empleo + niveles(s) * AJ.rumbo + (s.invierno ? 0 : nivel(s, 'turismo') * 90)), g = GOBIERNOS[s.gobernacion], a = GOBIERNOS[s.alcaldia];
  const toma = s.tajada * a.toma, pct = { gobernacion: g.mordida, alcaldia: a.mordida, estudios: 8, usted: toma };
  const r = {}; let queda = n;
  for (const k in pct) { r[k] = Math.min(queda, Math.round(n * pct[k] / 100)); queda -= r[k]; }
  s.caja += queda; s.caleta += r.usted; s.robado += r.usted;
  if (toma) aplicar(s, { exp: toma * AJ.tajExp, callo: toma * .03 });
  s.giro = { m: s.mes, n, queda, ...r };
}
function revisar(s) {
  if (s.fin) return;
  const p = progreso(s);
  if (s.exp >= 100) s.fin = 'carcel';
  else if (s.poder <= 0) s.fin = 'cacique';
  else if (p <= 9) s.fin = 'fantasma';
  else if (s.racha >= 6) s.fin = 'gana';
  else if (s.mes >= MAX_ANIOS * 12) s.fin = 'viejo';
}

function tick(s) {
  if (s.fin || s.cola.length) return;
  s.mes++; s.invierno = esInvierno(s.mes);
  if (s.mes % 3 === 0) girar(s); 
  const vel = (s.invierno ? .6 : 1.15) * GOBIERNOS[s.alcaldia].vel;
  s.obras = s.obras.filter(o => {
    o.av += vel / o.dur;
    if (o.muere && o.av >= o.muere) {
      s.elefantes.push({ proy: o.proy, zona: o.zona, n: o.n, costo: o.costo, m: s.mes });
      aplicar(s, { poder: -4 }); anotar(s, 'pasa', `${o.n}: el contratista se voló con el anticipo`);
      s.aviso = `${o.n}: el contratista se voló. Queda un elefante blanco.`;
      return false;
    }
    if (o.av >= 1) { terminar(s, o); s.aviso = `Terminada: ${o.n}`; return false; }
    return true;
  });
  const mv = mediaVias(s);
  s.vias = s.vias.map((v, i) => lim(v - (s.invierno ? AJ.llueve : AJ.seca) * (1.5 - s.qvia[i])));
  const carga = niveles(s) * AJ.carga;                            // lo que crece se conecta a la misma red
  for (const k of SIS) s.sis[k] = lim(s.sis[k] - AJ.cae - (k === 'luz' || k === 'agua' ? carga : 0));
  s.vacuna = lim(s.vacuna + .16 + nivel(s, 'comercio') * .16 + niveles(s) * .03);
  s.sis.empleo = lim(s.sis.empleo - s.vacuna * .0035);
  volar(s);
  if (s.sis.luz < 25) s.sis.empleo = lim(s.sis.empleo - .12);
  if (s.sis.agua < 25) s.sis.salud = lim(s.sis.salud - .12);
  if (mv < 22) s.sis.empleo = lim(s.sis.empleo - .1);
  if (mv > 60) s.sis.empleo = lim(s.sis.empleo + .1);
  const p = progreso(s), riv = (s.alcaldia === 'rival') + (s.gobernacion === 'rival');
  aplicar(s, { poder: AJ.olvido - riv * .3 - s.elefantes.length * .1 + Math.max(0, p - 28) * .011, exp: AJ.enfria });
  s.hist.push(Math.round(p * 10) / 10);
  s.racha = p >= META ? s.racha + 1 : 0;
  for (const k of ['alcaldia', 'gobernacion'])
    if (s[k] === 'capaz' && s.tajada > 4 && azar(s) < .014) soltarCarta(s, { id: 'volteado', f: 1, ctx: { k, cargo: k === 'alcaldia' ? 'la Alcaldía' : 'la Gobernación' } });
  if (s.mes % 48 === 45) s.cola.push({ voto: 'alcaldia' }, { voto: 'gobernacion' });
  if (s.mes % 2 === 1) {
    const i = RADIO.findIndex(([si], j) => !s.oidas[j] && si(s));
    if (i >= 0) { s.oidas[i] = 1; s.radio = RADIO[i][1]; }
  }
  const i = s.facturas.findIndex(f => f.m <= s.mes);
  if (i >= 0 && !s.cola.length) { const [f] = s.facturas.splice(i, 1); soltarCarta(s, { id: f.id, f: 1, ctx: f.ctx }); s.prox = Math.max(s.prox, s.mes + 2); }
  else if (s.mes >= s.prox && !s.cola.length) { sacarCarta(s); s.prox = s.mes + entre(s, 3, 5); }
  revisar(s);
}

globalThis.Motor = { nivel, niveles, disponible, horas, huecos, tarifa, inyectar, SIS, PROYECTOS, CONTRATISTAS, GOBIERNOS, MOVIDAS, META, nuevo, tick, progreso, mediaVias, sosten, resolver, votar, costoVoto, opcionesVoto, costoMovida, rescatar,
  cotizar, baseDe, puedeObra, contratar, elefante, movida, fijarTajada, buscar, texto, nombreObra, ocupada, VIA_COSTO };
}
