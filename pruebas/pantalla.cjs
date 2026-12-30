// Prueba la interfaz en un navegador de verdad.  Uso: node pruebas/pantalla.cjs [carpeta para capturas]
const { chromium } = require('playwright'), assert = require('assert'), path = require('path'), O = process.argv[2];
(async () => {
  const b = await chromium.launch(), errores = [];
  const abrir = async (w, h) => { const c = await b.newContext({ viewport: { width: w, height: h } }), p = await c.newPage(); p.on('pageerror', e => errores.push(e.message)); await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(400); return p; };
  const foto = async (p, n) => { if (O) { await p.waitForTimeout(250); await p.screenshot({ path: `${O}/t_${n}.png` }); } };
  const poner = (p, f) => p.evaluate(`(()=>{const s=Motor.nuevo(5);s.oidas=Object.fromEntries(RADIO.map((_,i)=>[i,1]));(${f})(s);localStorage.setItem('carreno-partida',JSON.stringify(s))})()`).then(() => p.reload()).then(() => p.waitForTimeout(300)).then(() => p.click('[data-a=continuar]')).then(() => p.waitForTimeout(300));
  const sostener = async (p, sel, ms) => { await p.locator(sel).scrollIntoViewIfNeeded(); const r = await p.locator(sel).boundingBox(); await p.mouse.move(r.x + 40, r.y + 20); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); await p.waitForTimeout(120); };
  await Promise.all([
    (async () => {                                              // sostener, soltar antes, teclado, y el que calla otorga
      const p = await abrir(390, 780);
      await poner(p, s => { s.mes = 5; s.cola = [{ id: 'beca' }]; });
      await sostener(p, '[data-s=decidir]', 400); assert(await p.isVisible('[data-s=decidir]'), 'soltar antes no debe decidir');
      await sostener(p, '[data-s=decidir]', 1700); assert(await p.isVisible('.seguir')); assert.equal(await p.evaluate(() => PARTIDA.dec.beca), 'dura');
      await poner(p, s => { s.mes = 5; s.callo = 70; s.cola = [{ id: 'censo' }]; }); assert.match(await p.textContent('.op.facil strong'), /Actualizar la base/); await foto(p, 'callo');
      await p.focus('[data-s=decidir]'); await p.keyboard.down('Enter'); await p.waitForTimeout(4200); await p.keyboard.up('Enter'); assert.equal(await p.evaluate(() => PARTIDA.dec.censo), 'dura', 'teclado');
    })(),
    (async () => {                                              // elecciones con todos los candidatos
      const p = await abrir(390, 780);
      await poner(p, s => { s.mes = 45; s.caleta = 900; s.fama = 1; s.dec = { censo: 'facil', yuleidy: 'dura' }; s.cola = [{ voto: 'alcaldia' }, { voto: 'gobernacion' }]; }); await foto(p, 'votos');
      assert.equal(await p.locator('#carta .op').count(), 6); await sostener(p, '[data-v=chiguiro]', 1700); assert.equal(await p.evaluate(() => PARTIDA.alcaldia), 'chiguiro');
      await p.click('[data-v=obediente]'); assert.equal(await p.isVisible('#velo'), false);
    })(),
    (async () => {                                              // partida avanzada en invierno, todas las hojas
      const p = await abrir(1280, 800);
      await poner(p, s => { s.mes = 77; s.invierno = true; s.prox = 999; s.estatua = 1; s.caja = 9000; s.caleta = 900; s.vias = [82, 70, 45, 66, 22, 90, 14]; s.sis = { agua: 52, luz: 66, salud: 48, empleo: 60 }; s.hechas = { com1: 1, air1: 1, tur1: 1, solar: 1 }; s.aire = { tarifa: 300, ratena: 120, fondo: -200, fama: 60, guerra: 4, paz: 0, ganadas: 0, pax: 340, cuota: .4, neto: -45, aguanta: 1 };
        s.elefantes = [{ proy: 'dotacion', zona: 0, n: 'Quirófano y equipos', costo: 2200, m: 75 }]; s.obras = [{ proy: 'via', zona: 6, c: 'amigo', q: .45, dur: 9, av: .5, muere: 0, n: 'Vías de Las Parcelas', costo: 900 }, { proy: 'potable', c: 'honesta', q: .9, dur: 12, av: .3, muere: 0, n: 'Planta de agua potable', costo: 900 }]; });
      await p.click('[data-a=vel][data-v="0"]');
      for (const h of ['obras', 'rumbos', 'movidas', 'pueblo', 'libreta']) { await p.click(`#menu [data-v=${h}]`); assert(!/undefined|NaN|null/.test(await p.textContent('#hoja')), h); await foto(p, h); }
      await p.click('#menu [data-v=rumbos]'); await p.click('[data-v=aire]'); await p.click('[data-a=tarifa][data-v="20"]'); assert.equal(await p.evaluate(() => PARTIDA.aire.tarifa), 320); await foto(p, 'aire'); await p.click('[data-a=cerrar]');
      await p.mouse.click(640, 420); await p.waitForTimeout(150); assert(await p.isVisible('#hoja'), 'tocar el mapa abre el barrio'); await foto(p, 'barrio');
      const antes = await p.evaluate(() => PARTIDA.obras.length), dis = p.locator('[data-a=contratar]:not([disabled])').first(); if (await dis.count()) { await dis.click(); assert.equal(await p.evaluate(() => PARTIDA.obras.length), antes + 1); }
    })(),
    (async () => {                                              // finales
      const p = await abrir(390, 780);
      await poner(p, s => { s.mes = 150; s.alcaldia = 'chiguiro'; s.chig = 1; s.robado = 5400; s.muertos = 3; s.hechas = { tur1: 1, tur2: 1 }; s.prox = 999; s.racha = 5; s.sis = { agua: 90, luz: 90, salud: 90, empleo: 90 }; s.vias.fill(90); s.libro = [{ m: 9, tipo: 'mal', t: 'Censar a los muertos. 1.900 difuntos con derecho a voto' }, { m: 30, tipo: 'bien', t: 'Dársela a Yuleidy. El Concejo se la cobra' }]; });
      await p.click('[data-a=vel][data-v="3"]'); await p.waitForSelector('.fin', { timeout: 6000 }); await foto(p, 'final'); assert.match(await p.textContent('.fin'), /chigüiro/);
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.click('.seguir'); assert.equal(await p.evaluate(() => PARTIDA.mes), 0);
      // nueve meses sin hacer nada tiene consecuencias
      assert(await p.evaluate(() => { const s = Motor.nuevo(3); s.poder = 100; while (s.mes < 30 && !s.vistas.invisible) { s.poder = 80; if (s.cola.length) Motor.resolver(s, 'dura'); else Motor.tick(s); } return s.vistas.invisible >= 9; }), 'invisible');
    })(),
  ]);
  await b.close(); assert.deepEqual(errores, []); console.log('Interfaz correcta');
})().catch(e => { console.error(e); process.exit(1); });
