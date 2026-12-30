// Rumbos económicos, la aerolínea y su guerra con Ratena, y la vacuna.
// Ratena, los cobradores y todos los personajes son inventados.
{
const F = (s, id) => s.dec[id] === 'facil', D = (s, id) => s.dec[id] === 'dura', n = (s, r) => Motor.nivel(s, r);
Object.assign(GENTE, {
  marucha: { n: 'Doña Marucha', o: 'Empanadas', piel: '#b37a52', pelo: '#54433c', mono: 1, big: 1, cam: '#e8743b' },
  cobrador: { n: 'El Cobrador', o: 'Dice que presta seguridad', piel: '#c99468', pelo: '#1a1413', gafas: 2, som: 'gorra', cam: '#2b2b33' },
  ratena: { n: 'Capitán Turbulencia', o: 'Gerente de Ratena', piel: '#e0b08a', pelo: '#3b2f2a', bigote: 1, som: 'capitan', cam: '#24406e' },
  piloto: { n: 'Capitana Nubia Alta', o: 'Su única piloto', piel: '#93603f', pelo: '#17110f', largo: 1, som: 'capitan', cam: '#f7f1e3' },
});

globalThis.RUMBOS = {
  turismo: { n: 'Turismo', d: 'Toninas, pesca y atardeceres. Rinde más en verano y necesita agua limpia.', necesita: s => s.sis.agua >= 25 || 'Sin agua no hay hotel: suba el agua a 25' },
  comercio: { n: 'Comercio', d: 'Locales, plaza y frontera. Da empleo rápido y atrae a los que cobran vacuna.', necesita: s => s.sis.luz >= 25 || 'Sin nevera no hay negocio: suba la luz a 25' },
  campo: { n: 'Marañón', d: 'Lento y seguro. Depende de que haya por dónde sacarlo.', necesita: s => Motor.mediaVias(s) >= 22 || 'No hay por dónde sacar la carga: suba las vías a 22' },
  aire: { n: 'Aerolínea', d: 'Su propia aerolínea, contra Ratena. Puede dar mucho o dejarlo en la calle.', necesita: s => progresoMin(s, 27) || 'Nadie le fía un avión a este pueblo: suba el progreso a 27' },
};
const progresoMin = (s, v) => Motor.progreso(s) >= v;

CARTAS.push(
  // --- la vacuna
  { id: 'vacuna1', pri: 1, q: 'marucha', si: s => s.vacuna > 24,
    t: 'Vinieron dos muchachos muy educados, doctor. Que 200.000 semanales por seguridad. Les pregunté que seguridad contra quién. Me dijeron que contra ellos.',
    facil: { crudo: 'Decirle que pague', suave: 'Recomendarle prudencia', mal: ['La semana entrante van donde el vecino', 'Costo operativo'], ef: { empleo: -2, callo: 6, vacuna: 14 } },
    dura: { t: 'Ir con ella a poner la denuncia', mal: 'Los dos quedan anotados en una lista', ef: { poder: -5, vacuna: -10 }, factura: ['toldo', 2, 5] } },
  { id: 'vacuna2', pri: 1, q: 'cobrador', si: s => s.vacuna > 46 && s.vistas.vacuna1 !== undefined,
    t: 'Doctor, usted y yo somos colegas. Usted cobra impuestos y yo cobro vacuna. La diferencia es que a mí sí me pagan. Juntemos las bases de datos.',
    facil: { crudo: 'Darle la lista de los comerciantes', suave: 'Celebrar un convenio de recaudo', mal: ['Ahora saben el nombre y la dirección de todos', 'Intercambio de información'], ef: { caleta: 320, poder: 7, exp: 8, vacuna: 20, empleo: -4, callo: 8, robo: 320 } },
    dura: { t: 'Negarse y pedir refuerzos', mal: 'Esa noche le apagan el carro. Con candela', ef: { caja: -300, caleta: -150, poder: -6, vacuna: -16 } } },
  { id: 'vacuna3', pri: 1, q: 'lider', si: s => s.vacuna > 68 && s.vistas.vacuna2 !== undefined,
    t: 'Hoy no abrió nadie, doctor. Ni la panadería. Mandaron un papelito: o pagamos todos el doble, o seguimos cerrados. La gente espera a ver qué hace usted.',
    facil: { crudo: 'Pagarles con plata del municipio', suave: 'Financiar un plan de convivencia', mal: ['El pueblo entero paga vacuna, por factura', 'Cuota de sostenibilidad'], ef: { caja: -500, exp: 7, vacuna: -14, poder: 3, robo: 500 } },
    dura: { t: 'Abrir todos a la misma hora, con usted adelante', mal: 'No todos van a llegar a la noche', ef: { muertos: 1, vacuna: -38, empleo: 4, poder: -3, callo: -12 } } },
  { id: 'hojavida', pri: 1, q: 'cobrador', si: s => s.vacuna < 9 && s.vistas.vacuna1 !== undefined,
    t: 'Doctor, vengo por la vacante. Con la gente denunciando, el negocio se dañó. Le traje la hoja de vida. Experiencia: ocho años en cobranza. Referencias: ninguna quiso hablar.',
    facil: { crudo: 'Ponerlo a cobrar el predial', suave: 'Reincorporar talento', mal: ['El recaudo sube y nadie pregunta cómo', 'Cultura de pago'], ef: { caja: 500, vacuna: 16, exp: 4, poder: -2, callo: 5 } },
    dura: { t: 'Mandarlo al SENA, y que empiece de cero', mal: 'La gente no perdona tan rápido', ef: { poder: -6, empleo: 3, callo: -6 } } },
  // --- la aerolínea
  { id: 'colchones', q: 'concejal', r: 1, si: s => n(s, 'aire') >= 1,
    t: 'Doctor, qué orgullo su aerolínea. El Concejo aprobó que los concejales viajen gratis. Y los primos. Y los colchones de los primos, que en Bogotá son más baratos.',
    facil: { crudo: 'Darles las sillas gratis', suave: 'Crear una tarifa institucional', mal: ['Medio avión lleno de colchones', 'Ocupación del 100 %'], ef: { poder: 6, exp: 2 }, haz: s => { s.aire.fondo -= 220; } },
    dura: { t: 'Que paguen como todos', mal: 'De pronto aparece un impuesto a los aviones pequeños', ef: { poder: -6, caja: -120 } } },
  { id: 'gasavion', q: 'piloto', r: 1, si: s => n(s, 'aire') >= 1,
    t: 'Doctor, el único que vende combustible de avión triplicó el precio. También le vende a Ratena, y a Ratena no se lo subió. Pero don Próspero dice que tiene "uno parecido".',
    facil: { crudo: 'Volar con el parecido', suave: 'Diversificar proveedores', mal: ['Combustible de lancha en un avión', 'Eficiencia energética'], ef: { caleta: 120, exp: 5, callo: 4 }, factura: ['avenida', 2, 5] },
    dura: { t: 'Pagar el bueno al triple', mal: 'Se come la ganancia de meses', ef: { poder: -1 }, haz: s => { s.aire.fondo -= 380; } } },
  { id: 'camilla', q: 'doctora', r: 1, si: s => n(s, 'aire') >= 1,
    t: 'Necesito una camilla en el vuelo de hoy. Ocupa seis sillas y van vendidas: es la ministra con su comitiva. El paciente no tiene con qué pagar ni una.',
    facil: { crudo: 'Dejar al paciente y llevar a la ministra', suave: 'Respetar las reservas', mal: ['El próximo vuelo es el jueves. Él no', 'Política comercial'], ef: { poder: 6, caja: 200, muertos: 1, callo: 6 } },
    dura: { t: 'Bajar a la ministra del avión', mal: 'La ministra nunca lo olvida', ef: { poder: -9, salud: 4, callo: -5 }, haz: s => { s.aire.fama = Math.min(100, s.aire.fama + 8); } } },
  { id: 'monopolio', pri: 1, q: 'piloto', si: s => s.aire?.vencida,
    t: 'Doctor, Ratena se fue. Dejaron el mostrador y una maleta que nadie reclama. Ahora somos la única aerolínea. La gente celebró… y después se quedó mirándolo a usted.',
    facil: { crudo: 'Subir el tiquete a $1.200.000', suave: 'Reflejar el valor del servicio', mal: ['Usted ya es Ratena', 'Reposicionamiento de marca'], ef: { caleta: 500, poder: -5, salud: -5, empleo: -4, exp: 4, callo: 9, robo: 500 }, haz: s => { s.aire.tarifa = 1200; s.aire.fama = 15; } },
    dura: { t: 'Dejar el tiquete barato, por escrito', mal: 'Sus socios preguntan entonces para qué ganaron', ef: { poder: -5, empleo: 6, callo: -8 }, haz: s => { s.aire.tarifa = Math.min(s.aire.tarifa, 280); s.aire.fama = 95; } } },
  // --- uno por rumbo
  { id: 'tonina', q: 'lider', si: s => n(s, 'turismo') >= 2,
    t: 'Los turistas pagan el doble si ven toninas. Las toninas no siempre quieren. Un muchacho se ofrece a ponerse un traje rosado y nadar por ahí, a 30.000 la hora.',
    facil: { crudo: 'Contratar al muchacho-tonina', suave: 'Garantizar la experiencia', mal: ['Un gringo le tiró un pescado y él se lo comió', 'Avistamiento asegurado'], ef: { empleo: 4, caja: 200, exp: 2 }, factura: ['toninafamosa', 5, 9] },
    dura: { t: 'Decirles que el río no es un televisor', mal: 'Tres reseñas de una estrella', ef: { empleo: -3, agua: 2, poder: -2 } } },
  { id: 'chicles', q: 'marucha', si: s => n(s, 'comercio') >= 2,
    t: 'Doctor, abrieron un local al lado del mío: "Empanadas Doña Marucha Original". La Original soy yo. La dueña de esa es la esposa del concejal Votofijo.',
    facil: { crudo: 'Cerrarle a Marucha por "ruido de aceite"', suave: 'Ordenar el espacio comercial', mal: ['Cierran a la de verdad', 'Control urbano'], ef: { poder: 6, empleo: -2, callo: 6, exp: 2 } },
    dura: { t: 'Cerrar la falsa', mal: 'El Concejo amanece con hambre y sin votos', ef: { poder: -7, empleo: 3 } } },
  { id: 'certificado', q: 'bogota', si: s => n(s, 'campo') >= 2,
    t: 'Para exportar marañón necesita un sello que certifica que no se usaron niños. La visita vale 300. El sello sin visita vale 100. Y sin preguntas, 90.',
    facil: { crudo: 'Comprar el sello de 90', suave: 'Agilizar la certificación', mal: ['Hay niños pelando marañón, con sello', 'Trámite virtual'], ef: { caleta: -90, empleo: 5, exp: 4, salud: -3, callo: 6 } },
    dura: { t: 'Pagar la visita y mandar a los niños al colegio', mal: 'Se pierde la cosecha de este año', ef: { caja: -300, empleo: -5, salud: 4, poder: -3 } } },
);

Object.assign(FACTURAS, {
  toldo: { q: 'marucha', t: 'Me quemaron el toldo anoche, doctor. Con las ollas adentro. Usted me dijo que denunciáramos. Yo le hice caso.', golpe: { empleo: -2 },
    facil: { crudo: 'Decirle que lo siente mucho', suave: 'Expresar solidaridad', mal: ['Los demás ya aprendieron a no denunciar', 'Acompañamiento'], ef: { vacuna: 16, callo: 7 } },
    dura: { t: 'Pagarle el toldo y sentarse a vender con ella', mal: 'Le sale caro y lo dejan en la mira', ef: { caleta: -150, poder: 3, vacuna: -14, callo: -8 } } },
  avenida: { q: 'piloto', t: 'Aterrizamos, doctor. En la avenida. Nadie herido. Un motocarro me pitó por no poner direccional. El combustible "parecido" era de lancha.', golpe: {},
    facil: { crudo: 'Decir que es una ruta nueva', suave: 'Lanzar el servicio puerta a puerta', mal: ['Ya hay gente esperando avión en el semáforo', 'Innovación'], ef: { exp: 6, poder: 2, callo: 4 }, haz: s => { s.aire.fama = Math.max(0, s.aire.fama - 18); } },
    dura: { t: 'Parar los vuelos y revisar todo', mal: 'Un mes sin volar, y Ratena feliz', ef: { poder: -3, callo: -4 }, haz: s => { s.aire.fondo -= 350; s.aire.fama = Math.min(100, s.aire.fama + 6); } } },
  guerra: { q: 'ratena', t: 'Doctor, por puro amor al Vichada, Ratena baja su tiquete a $120.000. Eso no paga ni el maní. ¿Cuánto aguanta usted? Nosotros, lo que aguante el Gobierno.', golpe: {},
    facil: { crudo: 'Pagar para que les encuentren un nido en la turbina', suave: 'Solicitar una inspección preventiva', mal: ['Dejan a 40 pasajeros tirados en la pista', 'Seguridad aérea'], ef: { caleta: -220, exp: 8, callo: 4 }, haz: s => { s.aire.guerra = 0; s.aire.paz = 10; } },
    dura: { t: 'Aguantar la guerra de precios', mal: 'Va a perder plata todos los meses', ef: { poder: 2 }, haz: s => { s.aire.aguanta = 1; } } },
  toninafamosa: { q: 'casimiro', t: 'Salió en un documental, doctor. "La única tonina que usa chanclas". Un científico quiere llevarse al muchacho para estudiarlo.', golpe: { poder: -2 },
    facil: { crudo: 'Decir que es una especie nueva', suave: 'Aportar a la ciencia', mal: ['Tonina de chancla: ya tiene nombre en latín', 'Biodiversidad'], ef: { empleo: 4, exp: 3 } },
    dura: { t: 'Admitirlo y volverlo guía de río', mal: 'Nos demandan dos gringos', ef: { caja: -150, empleo: 3, agua: 2 } } },
});

Object.assign(ECOS, {
  colchones: [[s => F(s, 'colchones'), 'Los concejales mandan pedir otro avión: en este ya no caben ellos, por los colchones.']],
  camilla: [[s => D(s, 'camilla'), 'Otra camilla, doctor. En el aeropuerto ya les dicen a los ministros que lleven silla plegable, por si acaso. ¿La subimos?']],
  gasavion: [[s => F(s, 'gasavion'), 'Volvieron a subir el combustible. Don Próspero trajo otro "parecido". Este por lo menos no huele a pescado.']],
  arena: [[s => n(s, 'turismo') >= 1, 'Una empresa quiere sacar arena del Bita, por donde pasean sus turistas. Sesenta empleos y trescientos para usted. A los turistas les decimos que son dunas.']],
  aguacafe: [[s => n(s, 'turismo') >= 1, 'El agua salió mala, doctor, y los hoteles están llenos. Si publico el informe se van todos. Si no lo publico, también se van, pero en ambulancia.']],
  bloqueo: [[s => n(s, 'comercio') >= 2, 'Nueve días sin luz, doctor. Con tantos locales nuevos prendidos, la red no da. Se dañó la comida de todos y bloqueamos la avenida. ¿Qué fecha nos da?']],
});
Object.assign(REMATES, {
  vacuna1: ['Bueno, doctor. Entonces la empanada sube a 3.000. Mil son de ellos.', 'Me tiembla la mano, doctor. Pero firmé.'],
  vacuna2: ['Un gusto. Le mando recibo, nosotros sí damos recibo.', 'Qué pesar. Tan bonito carro.'],
  vacuna3: ['Mandaron las gracias. En papel membrete.', 'Abrimos ciento doce locales a las siete en punto. Don Hernán abrió primero.'],
  hojavida: ['¿Y si no me pagan el predial, qué les hago? … ¿Una carta? Ah.', 'Quedé en panadería, doctor. Madrugan más que nosotros.'],
  colchones: ['El 14A pide que no reclinen el colchón.', 'Uno compró tiquete. Lo tenemos enmarcado.'],
  gasavion: ['Prendió. Tosió, pero prendió.', 'Volamos caro, pero volamos.'],
  camilla: ['El paciente dijo que tranquilo, que él entendía.', 'El paciente mandó decir que nunca había viajado en primera.'],
  monopolio: ['Anoche alguien le pintó una cola de rata al avión.', 'Una señora viajó por primera vez en su vida. A conocer a la nieta.'],
  tonina: ['Hoy hizo tres saltos y un dolor de espalda.', 'Apareció una de verdad, apenas se fueron.'],
  chicles: ['Me voy con mis ollas. La receta también se va.', 'Le regalo una empanada, doctor. Una. No se acostumbre.'],
  certificado: ['Sello puesto. Muy bonita la foto de los niños. ¿Qué niños?', 'Hoy fueron 31 a clase por primera vez. Llevaban las manos manchadas.'],
  toldo: ['Gracias, doctor. Con eso frío las empanadas.', 'Usted fríe horrible. Pero hoy se vendió todo.'],
  avenida: ['Próxima parada: la panadería.', 'Gracias. Tengo hijos, ¿sabe?'],
  guerra: ['¿Un nido? ¿En la turbina? ¡Si acabamos de lavarla!', 'Perfecto. Traiga maní.'],
  toninafamosa: ['Inia chancletensis. Suena finísimo.', 'Resultó el mejor guía. Claro: conoce el río por debajo.'],
});
RADIO.push(
  [s => s.aire?.guerra > 0, 'Volar a Bogotá está más barato que el motocarro al aeropuerto. Aprovechen, que esto es pelea.'],
  [s => F(s, 'guerra'), 'Encontraron un nido en un avión de Ratena. El pájaro tenía contrato con El Doctor.'],
  [s => F(s, 'avenida'), 'Movilidad: hoy hay pico y placa para aviones en la avenida.'],
  [s => s.aire?.vencida && F(s, 'monopolio'), 'El tiquete subió a un millón doscientos. Incluye la vista de Ratena riéndose.'],
  [s => s.vacuna > 40, 'Consejo comercial: si dos muchachos muy educados le ofrecen seguridad, ya no está seguro.'],
  [s => D(s, 'vacuna3'), 'Esta mañana abrieron todos. Radio Chigüiro también abre el micrófono: gracias, don Hernán.'],
  [s => F(s, 'tonina'), 'Avistan tonina rosada tomando gaseosa en el muelle.'],
  [s => n(s, 'turismo') >= 3, 'No hay cama en Carreño. Se alquila hamaca con vista a otra hamaca.'],
  [s => n(s, 'campo') >= 3, 'El marañón de Carreño ya se vende en Europa. Aquí toca traerlo de Europa.'],
  [s => n(s, 'comercio') >= 3, 'Hay trancón en el centro. Repetimos, no es error: trancón.'],
);
MEDALLAS.push(
  ['ratena', 'Le ganó la guerra a Ratena', s => s.aire?.vencida], ['serratena', 'Se convirtió en Ratena', s => F(s, 'monopolio')],
  ['avenida', 'Aterrizó un avión en la avenida', s => s.dec.avenida], ['abrir', 'Abrió el pueblo contra la vacuna', s => D(s, 'vacuna3')],
  ['chancla', 'Descubrió la tonina de chancla', s => F(s, 'toninafamosa')], ['cobrador', 'Contrató al Cobrador', s => F(s, 'hojavida')],
);
}
