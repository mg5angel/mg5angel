{
const M = Motor, $ = q => document.querySelector(q), esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const plata = v => '$' + Math.round(v).toLocaleString('es-CO'), fecha = m => `año ${Math.floor(m / 12) + 1}`;
const NOM = { agua: 'Agua', luz: 'Luz', salud: 'Salud', empleo: 'Empleo', vias: 'Vías', poder: 'Poder', exp: 'Expediente', caja: 'Caja', caleta: 'Caleta', vacuna: 'Vacuna' };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, leer = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const album = Object.assign({ finales: {}, medallas: {}, historias: {} }, leer('carreno-album')), gusto = Object.assign({ sonido: true, afan: true }, leer('carreno-gustos'));
let S = null, vel = 1, hoja = null, acum = 0, ult = 0, reloj = 0, plazo = 0, sost = null, hablando = 0, enCarta = false;

// --- sonido: robar suena bien, hacer lo correcto casi no suena
let au; const nota = (f, t, d = .12, tipo = 'triangle', g = .07) => { if (!gusto.sonido) return; try { au ||= new AudioContext(); const o = au.createOscillator(), v = au.createGain(), c = au.currentTime + t; o.type = tipo; o.frequency.value = f; v.gain.setValueAtTime(g, c); v.gain.exponentialRampToValueAtTime(.0001, c + d); o.connect(v).connect(au.destination); o.start(c); o.stop(c + d); } catch {} };
const suena = { facil: () => [988, 1319, 1568].forEach((f, i) => nota(f, i * .07, .22)), dura: () => nota(130, 0, .5, 'sine', .1), golpe: () => [196, 156].forEach((f, i) => nota(f, i * .18, .35, 'sawtooth', .04)), obra: () => [523, 659].forEach((f, i) => nota(f, i * .1)) };
function billetes() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 14; i++) { const b = document.createElement('i'); b.className = 'billete'; b.style.left = 20 + Math.random() * 60 + '%'; b.style.top = '55%'; document.body.append(b);
    b.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.random() * 260 - 130}px,${-180 - Math.random() * 220}px) rotate(${Math.random() * 500}deg)`, opacity: 1, offset: .5 }, { transform: `translate(${Math.random() * 320 - 160}px,260px) rotate(${Math.random() * 900}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.5,1)' }).onfinish = () => b.remove(); }
}
function decir(t, quien = 'Radio Chigüiro') { const r = $('#radio'); r.innerHTML = `<b>${esc(quien)}:</b> ${esc(t)}`; r.hidden = false; hablando = performance.now() + 7500; }

// --- barra de arriba
const ico = { 0: '<path d="M4 3h4v12H4zM10 3h4v12h-4z"/>', 1: '<path d="M5 3l10 6-10 6z"/>', 3: '<path d="M2 3l7 6-7 6zM9 3l7 6-7 6z"/>' };
function hud() {
  const p = M.progreso(S), b = (n, v, meta, mal) => `<div class="dato ${mal ? 'peligro' : ''}"><span>${n}<b>${Math.round(v)}</b></span><div class="barra"><i style="width:${v}%"></i>${meta ? `<u style="left:${meta}%"></u>` : ''}</div></div>`;
  $('#hud').innerHTML = `<div class="fecha"><div><b>${MESES[S.mes % 12]}, año ${Math.floor(S.mes / 12) + 1}</b><small>${S.invierno ? 'Invierno: todo se daña' : 'Verano: se puede construir'}</small></div>
  <div class="vel">${[[0, 'Pausa'], [1, 'Velocidad normal'], [3, 'Rápido']].map(([v, n]) => `<button id="vel${v}" data-a="vel" data-v="${v}" aria-label="${n}" aria-pressed="${vel === v}"><svg viewBox="0 0 18 18">${ico[v]}</svg></button>`).join('')}</div></div>
  <div class="datos">${b('Progreso', p, M.META)}${b('Poder', S.poder, 0, S.poder < 20)}${b('Expediente', S.exp, 0, S.exp > 65)}<div class="dato"><span>Caja</span><b class="num">${plata(S.caja)}</b></div><div class="dato cal"><span>Caleta</span><b class="num">${plata(S.caleta)}</b></div></div>`;
}

// --- hojas
const barra = (v, c = '') => `<div class="medida"><i class="${c}" style="width:${Math.max(0, Math.min(100, v))}%"></i></div>`;
const seg = () => M.sosten(S).toFixed(1).replace('.', ',');
const HOJAS = {
  obras() {
    const proy = p => { const oc = M.ocupada(S, p.id); return `<button class="fila" data-a="abrir" data-v="contrato:${p.id}:0" ${oc ? 'disabled' : ''}><b>${p.n}</b><em>${oc ? 'En obra' : plata(M.cotizar(S, p.costo, 'honesta').costo)}</em><small>${p.sis === 'vacuna' ? 'Baja la vacuna' : 'Sube ' + NOM[p.sis].toLowerCase()} · ${p.meses} meses</small></button>`; };
    return `<h2>Obras</h2>|<p class="nota">La plata sale de la caja. El Concejo cobra su parte de la caleta, y sin eso no aprueba nada. En invierno todo va más lento.</p>
    ${S.obras.length ? '<h3>Andando</h3>' + S.obras.map(o => `<div class="fila"><b>${o.n}</b><em>${Math.round(o.av * 100)} %</em>${barra(o.av * 100)}</div>`).join('') : ''}
    ${S.elefantes.length ? '<h3>Elefantes blancos</h3>' + S.elefantes.map((e, i) => `<div class="fila"><b>${e.n}</b><em>${e.cinta ? 'Ya inaugurado' : ''}</em></div><div class="par"><button class="op facil chico" data-a="cinta" data-v="${i}" ${e.cinta ? 'disabled' : ''}><strong>Inaugurarlo así</strong></button><button class="op dura chico" data-s="rescate" data-v="${i}" ${S.caja < e.costo * .5 ? 'disabled' : ''}><strong>Terminarlo, ${plata(e.costo * .5)}</strong></button></div>`).join('') : ''}
    <h3>Vías por barrio</h3>${MAPA.zonas.map((z, i) => `<button class="fila" data-a="abrir" data-v="barrio:${i}"><b>${z.n}</b><em>${M.ocupada(S, 'via', i) ? 'En obra' : M.huecos(S, i) + ' huecos'}</em>${barra(S.vias[i], S.vias[i] < 30 ? 'mal' : '')}</button>`).join('')}
    <h3>Servicios</h3>${M.PROYECTOS.filter(p => !p.rumbo).map(proy).join('')}`;
  },
  barrio(z) {
    const h = (k, n) => { const v = M.horas(S, k, z); return `<div class="fila"><b>${n}</b><em>${v} h al día</em>${barra(v / .24, v < 8 ? 'mal' : '')}</div>`; };
    return `<h2>${MAPA.zonas[z].n}</h2>|${h('agua', 'Agua')}${h('luz', 'Luz')}<div class="fila"><b>Huecos</b><em>${M.huecos(S, z)}, contados por los niños</em>${barra(S.vias[z], S.vias[z] < 30 ? 'mal' : '')}</div>
    <p class="nota" style="margin-top:10px">La red de agua y la de luz llegan primero al Centro y de últimas a Las Parcelas.</p>${contratar('via', z)}`;
  },
  contrato(p, z) { const n = M.PROYECTOS.find(x => x.id === p); return `<h2>${n.n}</h2>|<p class="nota">${n.meses} meses, si no llueve.</p>${contratar(p, +z)}`; },
  rumbos() {
    return `<h2>Rumbos</h2>|<p class="nota">Escoja de qué va a vivir Carreño. Puede ir por uno o mezclar. Lo que crece se conecta a la misma red de agua y luz.</p>` + Object.entries(RUMBOS).map(([k, r]) => {
      const nv = M.nivel(S, k), sig = M.PROYECTOS.find(p => p.rumbo === k && p.nivel === nv + 1), oc = sig && M.ocupada(S, sig.id), nec = nv ? true : r.necesita(S), quebro = k === 'aire' && S.aire?.quebro;
      return `<h3>${r.n}</h3><p class="nota">${r.d}</p>${barra(nv / .03)}${quebro ? '<p>Quebró. Ratena mandó una corona de flores.</p>' : sig ? `<button class="fila" data-a="abrir" data-v="contrato:${sig.id}:0" ${oc || nec !== true ? 'disabled' : ''}><b>${sig.n}</b><em>${oc ? 'En obra' : plata(M.cotizar(S, sig.costo, 'honesta').costo)}</em>${nec !== true ? `<small>${nec}</small>` : ''}</button>` : '<p><b>Completo.</b></p>'}${k === 'aire' && S.aire && !quebro ? '<button class="op facil chico" data-a="abrir" data-v="aire"><strong>Entrar a la aerolínea</strong></button>' : ''}`; }).join('');
  },
  aire() {
    const a = S.aire; if (!a || a.quebro) return HOJAS.rumbos();
    return `<h2>Aerochigüiro</h2>|<p class="nota">${a.vencida ? 'Ratena se fue. El precio lo pone usted, y nadie más.' : a.guerra ? `Guerra de precios: Ratena vende bajo costo. Le quedan unos ${a.guerra} meses de aguante.` : 'Si le quita más de la mitad de los pasajeros a Ratena, se pone brava.'}</p>
    <div class="fila"><b>Su tiquete</b><em>${plata(a.tarifa)} mil</em></div><div class="par"><button class="op dura chico" data-a="tarifa" data-v="-20"><strong>Bajar $20 mil</strong></button><button class="op dura chico" data-a="tarifa" data-v="20"><strong>Subir $20 mil</strong></button></div>
    ${a.vencida ? '' : `<div class="fila" style="margin-top:12px"><b>Ratena</b><em>${plata(a.ratena)} mil</em></div>`}
    <div class="fila"><b>Sus pasajeros</b><em>${a.pax} al mes</em>${barra(a.cuota * 100)}<small>${Math.round(a.cuota * 100)} % del mercado</small></div>
    <div class="fila"><b>Fama</b><em>${Math.round(a.fama)}</em>${barra(a.fama)}</div>
    <div class="fila"><b>El mes pasado</b><em class="${a.neto < 0 ? 'menos' : 'mas'}">${a.neto < 0 ? 'Perdió ' : 'Ganó '}${plata(Math.abs(a.neto))}</em></div>
    <div class="fila"><b>Fondo</b><em class="${a.fondo < 0 ? 'menos' : ''}">${a.fondo < 0 ? '−' : ''}${plata(Math.abs(a.fondo))}</em><small>Quiebra si debe $900. Lo que pase de $900 va a la caja pública.</small></div>
    <button class="op facil chico" data-a="inyectar" ${S.caja < 200 ? 'disabled' : ''}><strong>Meterle $200 de la caja pública</strong></button>`;
  },
  movidas() {
    const M2 = Object.entries(M.MOVIDAS).map(([k, m]) => { const c = M.costoMovida(S, k), no = S.caleta < c ? 'disabled' : ''; return `<button class="op ${m.bien ? 'dura' : 'facil'} chico" ${m.bien ? 'data-s' : 'data-a'}="movida" data-v="${k}" ${no}><strong>${m.n}, ${plata(c)}</strong><span class="mal">${m.d}</span>${m.bien ? `<span class="sos">Sostenga ${seg()} s</span>` : ''}</button>`; }).join('');
    return `<h2>Movidas</h2>|<p class="nota">Todo esto se paga de la caleta. El cariño y el silencio suben de precio cada vez.</p>${M2}
    <h3>Su tajada: ${S.tajada} %</h3><p class="nota">Lo que le saca a cada giro, tres veces al año y una de ñapa. Venía en 10 cuando usted llegó. Sube el expediente.</p>
    <div class="par"><button class="op facil chico" data-a="tajada" data-v="5" ${S.tajada >= 40 ? 'disabled' : ''}><strong>Coger más</strong></button><button class="op dura chico" data-s="tajada" data-v="-5" ${S.tajada <= 0 ? 'disabled' : ''}><strong>Coger menos</strong><span class="sos">Sostenga ${seg()} s</span></button></div>`;
  },
  pueblo() {
    const g = S.giro, q = [['gobernacion', 'La Gobernación'], ['alcaldia', 'La Alcaldía'], ['estudios', '“Estudios”'], ['usted', 'Usted']];
    return `<h2>El pueblo</h2>|${g ? `<h3>El último giro: ${plata(g.n)}</h3>${q.map(([k, n]) => `<div class="fila"><b>${n}</b><em>${plata(g[k])}</em>${barra(g[k] / g.n * 100, k === 'usted' ? 'plata' : 'mal')}</div>`).join('')}<div class="fila"><b>Llegó a Carreño</b><em>${plata(g.queda)}</em>${barra(g.queda / g.n * 100)}</div>` : '<p class="nota">Todavía no ha llegado el primer giro.</p>'}
    <h3>Quién gobierna</h3><div class="fila"><b>Alcaldía</b><em>${M.GOBIERNOS[S.alcaldia].n}</em></div><div class="fila"><b>Gobernación</b><em>${M.GOBIERNOS[S.gobernacion].n}</em></div><p class="nota">Elecciones en ${((45 - S.mes % 48) + 48) % 48 || 48} meses.</p>
    <h3>Cómo está Carreño</h3>${[['Vías', M.mediaVias(S)], ...M.SIS.map(k => [NOM[k], S.sis[k]])].map(([n, v]) => `<div class="fila"><b>${n}</b><em>${Math.round(v)}</em>${barra(v, v < 30 ? 'mal' : '')}</div>`).join('')}
    <div class="fila"><b>Vacuna</b><em>${Math.round(S.vacuna)} %</em>${barra(S.vacuna, 'mal')}<small>Negocios que le pagan a El Cobrador para poder abrir. Se come el empleo.</small></div>`;
  },
  libreta() {
    const h = Object.keys(album.historias).length, t = CARTAS.length + Object.keys(FACTURAS).length;
    return `<h2>Libreta</h2>|<div class="fila"><b>Callo</b><em>${Math.round(S.callo)}</em>${barra(S.callo, 'plata')}<small>Entre más alto, menos le duele: lo malo cambia de nombre y lo correcto exige sostener más.</small></div>
    <div class="fila"><b>Ha robado</b><em>${plata(S.robado)} millones</em></div><div class="fila"><b>De eso usó para el pueblo</b><em>${plata(S.devuelto)} millones</em></div>
    <h3>Lo que ha firmado</h3><ul class="firmas">${S.libro.slice(-14).reverse().map(l => `<li class="${l.tipo}"><time>${MESES[l.m % 12].slice(0, 3)}, ${fecha(l.m)}</time>${esc(l.t)}</li>`).join('') || '<li>Nada, todavía.</li>'}</ul>
    <h3>Álbum</h3><p class="nota">Historias vistas en todas sus partidas: ${h} de ${t}.</p>${verAlbum()}
    <h3>Ajustes</h3><button class="fila" data-a="gusto" data-v="afan"><b>Reloj en las decisiones</b><em>${gusto.afan ? 'Sí' : 'No'}</em></button><button class="fila" data-a="gusto" data-v="sonido"><b>Sonido</b><em>${gusto.sonido ? 'Sí' : 'No'}</em></button><button class="fila" data-a="otra"><b>${otra ? '¿Seguro? Toque otra vez' : 'Empezar otra partida'}</b><em></em></button>
    <p class="nota" style="margin-top:14px">Sátira. Personajes, cifras y barrios inventados. Mapa a escala con datos de <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> y <a href="https://overturemaps.org">Overture Maps</a>.</p>`;
  },
};
let otra = 0;
const verAlbum = () => `<div class="album">${Object.entries(FINALES).map(([k, f]) => `<span class="${album.finales[k] ? 'si' : ''}">${album.finales[k] ? f.t : 'Final sin descubrir'}</span>`).join('')}</div><div class="album">${MEDALLAS.map(([k, n]) => `<span class="${album.medallas[k] ? 'si' : ''}">${album.medallas[k] ? n : '?'}</span>`).join('')}</div>`;
function contratar(proy, zona) {
  const D = { amigo: 'Le devuelve comisión y le suma poder. Usa más arena que cemento.', barato: 'Barato. A veces no vuelve.', honesta: 'Queda bien hecho. Sus socios se molestan y el Concejo cobra el doble.' };
  return Object.keys(M.CONTRATISTAS).map(c => { const z = M.cotizar(S, M.baseDe(proy), c), no = M.puedeObra(S, proy, zona, c), h = c === 'honesta';
    return `<button class="op ${h ? 'dura' : 'facil'}" ${h ? 'data-s' : 'data-a'}="contratar" data-v="${proy}:${zona}:${c}" ${no ? 'disabled' : ''}><strong>${z.n}</strong><span class="mal">${D[c]}</span><span class="fx"><span>Caja −${plata(z.costo)}</span><span>Concejo −${plata(z.peaje)}</span>${z.com ? `<span>Para usted +${plata(z.com)}</span>` : ''}</span>${no ? `<span class="mal">${no}</span>` : h ? `<span class="sos">Sostenga ${seg()} s</span>` : ''}</button>`; }).join('');
}
function pintarHoja() {
  const h = $('#hoja'); h.hidden = !hoja; document.querySelectorAll('#menu button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === hoja?.split(':')[0]));
  if (!hoja || sost) return;
  const [k, ...a] = hoja.split(':'), [t, c] = HOJAS[k](...a).split('|'), y = h.dataset.h === hoja ? h.scrollTop : 0, foco = h.contains(document.activeElement) && document.activeElement.dataset.v;
  h.innerHTML = `<header>${t}<button data-a="cerrar" aria-label="Cerrar">×</button></header>${c}`; h.dataset.h = hoja; h.scrollTop = y;
  if (foco) [...h.querySelectorAll('button')].find(b => b.dataset.v === foco)?.focus({ preventScroll: true });
}
const pintar = () => { hud(); pintarHoja(); Mapa.repintar(); };

// --- decisiones
const flecha = (k, v) => k === 'caja' || k === 'caleta' ? `${NOM[k]} ${v > 0 ? '+' : '−'}${plata(Math.abs(v))}` : `${NOM[k]} ${(v > 0 ? '▲' : '▼').repeat(Math.abs(v) > 7 ? 2 : 1)}`;
const efectos = ef => `<span class="fx">${Object.entries(ef).filter(([k]) => NOM[k]).map(([k, v]) => `<span>${flecha(k, v)}</span>`).join('')}</span>`;
const VOTO = {
  obediente: ['El obediente', 'Firma sin leer. Roba su parte y le deja robar la suya.', 1], muertos: ['Que voten los del cementerio', 'Gana su obediente, gratis. 1.900 votos muy puntuales.', 1],
  capaz: ['La persona capaz', 'Roba poco y las obras andan. Un día puede voltearse contra usted.', 0], yuleidy: ['Yuleidy', 'La ingeniera de la beca. No le va a dejar tajada, y usted lo sabe.', 0],
  chiguiro: ['El Chigüiro', 'Va primero en las encuestas. No habla, no firma y no roba.', 0], pueblo: ['No meterse', 'Que decida el pueblo. Entre peor esté Carreño, más opción tiene El Tigre Mocho.', 0],
};
function mostrarCarta() {
  const c = S.cola[0], v = $('#velo'), el = $('#carta'); enCarta = true; plazo = 0; v.hidden = false; v.scrollTop = 0;
  if (c.voto) {
    const alc = c.voto === 'alcaldia', chig = M.opcionesVoto(S, c.voto).includes('chiguiro');
    el.innerHTML = `<div class="quien">${chig ? CHIGUIRO : cara(GENTE.secre)}<div><h2>Elecciones: ${alc ? 'Alcaldía' : 'Gobernación'}</h2><p>Usted no se lanza. Usted lanza.</p></div></div><div class="cuerpo"><p class="dice">Hoy gobierna: <b>${M.GOBIERNOS[S[c.voto]].n}</b>. ¿A quién ponemos los próximos cuatro años?</p>` +
      M.opcionesVoto(S, c.voto).map(t => { const [n, d, f] = VOTO[t], $c = M.costoVoto(S, t), no = S.caleta < $c; return `<button class="op ${f ? 'facil' : 'dura'}" ${f ? 'data-a' : 'data-s'}="votar" data-v="${t}" ${no ? 'disabled' : ''}><strong>${n}${$c ? `, ${plata($c)}` : ''}</strong><span class="mal">${no ? 'No le alcanza la caleta. ' : ''}${d}</span>${f || no ? '' : `<span class="sos">Sostenga ${seg()} s</span>`}</button>`; }).join('') + '</div>';
  } else {
    const d = M.buscar(c), g = GENTE[d.q], su = S.callo >= 45 ? 1 : 0; album.historias[c.id] = 1; guardar('carreno-album', album);
    if (c.f) suena.golpe();
    el.innerHTML = `<div class="quien ${c.f ? 'golpe' : ''}">${cara(g)}<div><h2>${g.n}</h2><p>${g.o}</p></div></div><div class="reloj"><i style="width:100%"></i></div><div class="cuerpo"><p class="dice">${esc(M.texto(S, c))}</p>
      <button class="op facil" data-a="decidir" data-v="facil"><strong>${su ? d.facil.suave : d.facil.crudo}</strong><span class="mal">${d.facil.mal[su]}</span>${efectos(d.facil.ef)}</button>
      <button class="op dura" data-s="decidir" data-v="dura"><strong>${d.dura.t}</strong><span class="mal">${d.dura.mal}</span>${efectos(d.dura.ef)}<span class="sos">Sostenga ${seg()} s</span></button><p class="calla" hidden>Si no decide a tiempo, se va por lo fácil. El que calla, otorga.</p></div>`;
    if (gusto.afan && Object.keys(S.dec).length > 1) { plazo = reloj = 32000; el.querySelector('.calla').hidden = false; } else el.querySelector('.reloj').hidden = true;
  }
  el.tabIndex = -1; el.focus({ preventScroll: true });
}
const foto = () => ({ poder: S.poder, exp: S.exp, caja: S.caja, caleta: S.caleta, vias: M.mediaVias(S), vacuna: S.vacuna, ...S.sis, muertos: S.muertos });
function decidir(lado) {
  const c = S.cola[0], d = M.buscar(c), a = foto(), antes = S.callo; plazo = 0;
  const di = M.resolver(S, lado), b = foto(), g = GENTE[d.q];
  suena[lado](); if (lado === 'facil' && d.facil.ef.caleta > 0) billetes();
  const mal = { exp: 1, vacuna: 1 }, dif = Object.keys(NOM).map(k => [k, Math.round(b[k] - a[k])]).filter(x => x[1]);
  $('#velo').scrollTop = 0;
  $('#carta').innerHTML = `<div class="quien">${cara(g)}<div><h2>${g.n}</h2><p>${g.o}</p></div></div><div class="cuerpo"><p class="dice">${esc(di)}</p><div class="cambios">${dif.map(([k, v]) => `<span class="${(v > 0) !== !!mal[k] ? 'mas' : 'menos'}">${NOM[k]} ${v > 0 ? '+' : '−'}${k === 'caja' || k === 'caleta' ? plata(Math.abs(v)) : Math.abs(v)}</span>`).join('') || 'Nada cambió. Por ahora.'}</div>
  ${b.muertos > a.muertos ? '<p>Alguien no alcanzó a llegar. Queda anotado en su libreta.</p>' : ''}${antes < 45 && S.callo >= 45 ? '<p><b>Ya no le suena tan feo.</b> Desde ahora lo malo va a tener mejores nombres.</p>' : antes >= 45 && S.callo < 45 ? '<p><b>Volvió a dolerle.</b> Las cosas recuperan su nombre.</p>' : ''}<button class="seguir" data-a="seguir">Seguir</button></div>`;
  $('.seguir').focus({ preventScroll: true }); pintar(); salvar();
}
function seguir() {
  if (S.fin) return final();
  if (S.cola.length) return mostrarCarta();
  enCarta = false; $('#velo').hidden = true; pintar();
}

// --- principio y final
function inicio() {
  const g = leer('carreno-partida'), hay = g && g.v === 1 && !g.fin && g.mes; enCarta = true; $('#velo').hidden = false;
  $('#carta').innerHTML = `<div class="afiche"><h1>El Doctor de Carreño</h1>${cara(GENTE.doctor)}</div><div class="cuerpo"><p class="dice">Usted nunca ha ganado una elección. Nunca la ha necesitado. Alcaldes, gobernadores y contratistas: todos le deben el puesto. Ahora le dio por sacar adelante a Puerto Carreño.</p>
  <ul class="reglas"><li><b>Robar es un toque.</b> Lo correcto hay que sostenerlo, y cada vez cuesta más.</li><li><b>Sin robar no avanza.</b> Si roba de más, tampoco.</li><li><b>Gana</b> con el progreso en ${M.META} durante seis meses. La gracia es en cuántos años.</li></ul>
  ${hay ? `<button class="op facil" data-a="continuar"><strong>Seguir donde iba, ${fecha(g.mes)}</strong></button><button class="op dura" data-a="nueva"><strong>Empezar de nuevo</strong></button>` : '<button class="op facil" data-a="nueva"><strong>Aceptar el encargo</strong></button>'}</div>`;
}
function jugar(s) {
  S = globalThis.PARTIDA = s; enCarta = false; acum = 0; vel = 1; hoja = null; $('#velo').hidden = true; for (const q of ['#hud', '#zoom', '#menu']) $(q).hidden = false;
  $('#menu').innerHTML = [['obras', 'Obras'], ['rumbos', 'Rumbos'], ['movidas', 'Movidas'], ['pueblo', 'Pueblo'], ['libreta', 'Libreta']].map(([k, n]) => `<button data-a="hoja" data-v="${k}" aria-pressed="false">${n}</button>`).join('');
  Mapa.usar(S); pintar(); if (S.fin) final(); else if (S.cola.length) mostrarCarta();
}
let resumen = '';
function final() {
  enCarta = true; const k = finalDe(S), f = FINALES[k]; album.finales[k] = 1; const med = MEDALLAS.filter(m => m[2](S)); med.forEach(m => album.medallas[m[0]] = 1); guardar('carreno-album', album); guardar('carreno-partida', null);
  const an = Math.floor(S.mes / 12), me = S.mes % 12, dura = `${an ? an + (an > 1 ? ' años' : ' año') : ''}${an && me ? ' y ' : ''}${me ? me + (me > 1 ? ' meses' : ' mes') : ''}`, top = Object.keys(RUMBOS).map(r => [r, M.nivel(S, r)]).sort((a, b) => b[1] - a[1])[0];
  const feos = S.libro.filter(l => l.tipo === 'mal' && l.t.includes('. ')), bien = S.libro.filter(l => l.tipo === 'bien' && l.t.includes('. '));
  resumen = `El Doctor de Carreño: “${f.t}”. ${dura}. Robé ${plata(S.robado)} millones y dejé el progreso en ${Math.round(M.progreso(S))}. ${med.length ? 'Logros: ' + med.map(m => m[1].toLowerCase()).join(', ') + '.' : ''}`;
  $('#velo').hidden = false; $('#velo').scrollTop = 0;
  $('#carta').innerHTML = `<div class="afiche fin"><h1>${f.t}</h1>${k === 'chiguiro' ? CHIGUIRO : cara(k === 'cacique' || k === 'santo' ? GENTE.mocho : k === 'carcel' ? GENTE.lupa : GENTE.doctor)}</div><div class="cuerpo"><p class="dice">${f.d}</p>${f.gana && top[1] ? `<p style="margin-top:8px">Hoy Carreño vive de: <b>${RUMBOS[top[0]].n.toLowerCase()}</b>.</p>` : ''}
  <div class="cifras"><div><b>${dura}</b><span>mandando</span></div><div><b>${plata(S.robado)}</b><span>millones robados</span></div><div><b>${S.muertos}</b><span>${S.muertos === 1 ? 'persona que no alcanzó a verlo' : 'personas que no alcanzaron a verlo'}</span></div></div>
  <h3>Lo que firmó, sin maquillaje</h3><ul class="firmas">${feos.slice(-9).map(l => `<li>${esc(l.t)}</li>`).join('') || '<li>Nada. Y por eso duró lo que duró.</li>'}</ul>${bien.length ? `<h3 style="margin-top:16px">Lo que sostuvo</h3><ul class="firmas">${bien.slice(-5).map(l => `<li class="bien">${esc(l.t)}</li>`).join('')}</ul>` : ''}
  <h3 style="margin-top:16px">Álbum</h3>${verAlbum()}<button class="op dura chico" data-a="copiar"><strong>Copiar mi resultado</strong></button><button class="seguir" data-a="nueva">Volver a intentarlo</button></div>`;
}
const salvar = () => { if (S && !S.fin) guardar('carreno-partida', S); };

// --- qué hace cada botón
const listo = ok => { if (ok !== false) suena.obra(); pintar(); salvar(); };
const HACE = {
  vel: v => { vel = +v; hud(); }, zoom: v => Mapa.zoom(+v), hoja: v => { hoja = hoja === v ? null : v; otra = 0; pintarHoja(); }, abrir: v => { hoja = v; if (v.startsWith('barrio')) Mapa.ir(+v.split(':')[1]); pintarHoja(); }, cerrar: () => { hoja = null; pintarHoja(); },
  contratar: v => { const [p, z, c] = v.split(':'), com = M.cotizar(S, M.baseDe(p), c).com; if (M.contratar(S, p, +z, c)) { if (com) { suena.facil(); billetes(); } hoja = 'obras'; listo(!com ? 1 : false); } },
  cinta: i => { M.elefante(S, +i, 'cinta'); decir('Cortaron la cinta. Detrás de la cinta no había nada.'); listo(); }, rescate: i => listo(M.elefante(S, +i, 'terminar')),
  movida: v => { M.movida(S, v); if (S.fin) return final(); listo(); }, tajada: v => { M.fijarTajada(S, S.tajada + +v); if (+v > 0) suena.facil(); listo(false); }, tarifa: v => { M.tarifa(S, S.aire.tarifa + +v); listo(false); }, inyectar: () => listo(M.inyectar(S)),
  decidir, seguir, votar: v => { const cargo = S.cola[0].voto, t = M.votar(S, cargo, v); if (!t) return; suena[v === 'obediente' || v === 'muertos' ? 'facil' : 'dura'](); decir(`${cargo === 'alcaldia' ? 'Alcaldía' : 'Gobernación'}: ganó ${{ obediente: 'el obediente', capaz: 'alguien capaz', rival: 'el candidato del Tigre Mocho', chiguiro: 'el Chigüiro, y no dio discurso', yuleidy: 'Yuleidy' }[t]}.`, 'Resultados'); salvar(); seguir(); },
  nueva: () => { guardar('carreno-partida', null); jugar(M.nuevo()); decir('Toque Obras para empezar, o un barrio en el mapa.', 'Doña Mireya'); }, continuar: () => jugar(leer('carreno-partida')),
  gusto: v => { gusto[v] = !gusto[v]; guardar('carreno-gustos', gusto); pintarHoja(); }, otra: () => { if (otra) { otra = 0; HACE.nueva(); } else { otra = 1; pintarHoja(); } },
  copiar: () => { const b = $('[data-a=copiar] strong'); (navigator.clipboard?.writeText(resumen) ?? Promise.reject()).then(() => b.textContent = 'Copiado', () => b.textContent = resumen); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) HACE[b.dataset.a](b.dataset.v); });
// sostener: dedo, ratón o tecla. Si suelta antes, no pasó nada
const agarrar = b => { if (!b || b.disabled || sost) return; sost = { b, t: 0, d: M.sosten(S) * 1000 }; }, soltar = () => { if (!sost) return; sost.b.style.removeProperty('--k'); sost = null; };
document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-s]'); if (b && e.button === 0) { e.preventDefault(); b.focus({ preventScroll: true }); agarrar(b); } });
for (const n of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(n, soltar);
document.addEventListener('contextmenu', e => e.target.closest('[data-s]') && e.preventDefault());
document.addEventListener('keydown', e => { const b = e.target.closest?.('[data-s]'); if (b && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) agarrar(b); } else if (e.key === 'Escape' && !enCarta) HACE.cerrar(); });
document.addEventListener('keyup', e => (e.key === ' ' || e.key === 'Enter') && soltar());

function cuadro(t) {
  requestAnimationFrame(cuadro); const dt = Math.min(100, t - ult); ult = t; if (!S || document.hidden) return;
  if (sost) { sost.t += dt; sost.b.style.setProperty('--k', Math.min(100, sost.t / sost.d * 100) + '%'); if (sost.t >= sost.d) { const b = sost.b; sost = null; HACE[b.dataset.s](b.dataset.v); } }
  if (hablando && t > hablando) { $('#radio').hidden = true; hablando = 0; }
  if (plazo && !sost) { reloj -= dt; const i = $('.reloj i'); if (i) i.style.width = reloj / plazo * 100 + '%'; if (reloj <= 0) decidir('facil'); }
  if (enCarta || S.fin || !vel || sost) return;
  acum += dt * vel; if (acum < 3600) return; acum = 0;
  M.tick(S); if (S.radio) { decir(S.radio); S.radio = null; } if (S.aviso) { decir(S.aviso, 'Doña Mireya'); suena.obra(); S.aviso = null; }
  pintar(); salvar(); if (S.fin) final(); else if (S.cola.length) mostrarCarta();
}
Mapa.montar($('#pueblo'), $('#vivo'), z => { if (S && !enCarta) { hoja = 'barrio:' + z; pintarHoja(); } });
const arrancar = d => { Mapa.usar(M.nuevo(7)); if (d?.S) jugar(d.S); else inicio(); requestAnimationFrame(cuadro); };
globalThis.claude?.hot?.snapshot?.(() => ({ S }));
if (globalThis.claude?.hot?.ready) globalThis.claude.hot.ready(arrancar); else arrancar(globalThis.claude?.hot?.data);
}
