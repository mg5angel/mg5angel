# El Doctor de Carreño: guía para continuar

Sátira de administración de ciudad en Puerto Carreño (Vichada). Responder en español, con palabras sencillas.

## Estado
- Lo que hay aquí es un **prototipo web de las reglas y las historias**. Sirve para probar la mecánica.
- **El dueño del proyecto rechazó el aspecto visual**: se ve como "un juego hecho por IA". No reutilizar ese estilo, ni los retratos, ni la interfaz.
- El paso siguiente es rehacerlo en un motor de juegos. Propuesta: Unity 6 + Blender. Le pareció bien; **falta revisar su computador antes de instalar**. La investigación y los pasos están en `HERRAMIENTAS.md`.
- El dueño dirige; Claude programa y modela todo. No empezar a modelar ni a programar hasta que él lo diga.
- Personajes, lugares y rutinas conversados: `PERSONAJES.md`.

## Qué se conserva
- `js/cartas.js`, `js/sagas.js`, `js/rumbos.js`: personajes, decisiones, consecuencias y finales.
- `js/motor.js`: reglas y equilibrio (`AJUSTE`). No depende de la pantalla.
- `pruebas/simular.mjs`: al pasar las reglas al motor nuevo, comparar contra este simulador.
- `herramientas/` y `datos/carreno.js`: el mapa real de Carreño y cómo regenerarlo.

## Lo que no se negocia
- Robar es un toque; lo correcto hay que sostenerlo, y cuesta más entre más se ha robado.
- Sin robar no se avanza. Todo lo que se hace, y lo que no se hace, trae consecuencias.
- El jugador es quien manda sin lanzarse: pone alcaldes, gobernadores y contratistas.
- Mapa a escala reducida, sin omitir lugares importantes. Las vías empiezan dañadas.
- Rumbos libres: turismo, comercio, marañón, aerolínea contra Ratena. Existe la vacuna.
- Personajes, empresas y partidos inventados. Ningún político real reconocible.

## Cómo se ve y se juega (decidido con el dueño)
- **Vista desde arriba, como Tropico.** Al acercarse se ve a la gente con sus rutinas.
- **Puntos de interés:** solo en lugares escogidos se puede bajar a caminar y ver la vida del pueblo. Ejemplos del dueño: la playa, el Cerro de la Bandera y ver aterrizar el avión. No se camina por todo el mapa. Van después de que funcione la vista desde arriba.
- Referencias: Tropico (administrar y burlarse), Papers, Please y Reigns (decisiones que aprietan), Los Sims y Red Dead (rutinas).
- Lo que lo hace distinto: el jugador firma arriba y ve abajo a quién le dañó la vida, con nombre propio.
- Los chistes deben dar risa sin conocer el Vichada.

## Orden de trabajo
1. **Dirección de arte antes que código:** fotos reales de Carreño, paleta, materiales y tres imágenes de prueba para que el dueño escoja.
2. **Una sola esquina terminada:** el muelle, una calle con huecos, unas casas y el Cerro de la Bandera, con atardecer y lluvia. No seguir hasta que el dueño la apruebe.
3. Pasar las reglas y las historias.
4. Armar el resto del pueblo con las piezas ya aprobadas.

## Reglas para que no se vea genérico
- Modelar lo propio de Carreño; los paquetes gratuitos solo para relleno, con sus materiales cambiados.
- No mezclar estilos. Todo modelo pasa por la misma paleta, escala y materiales.
- Revisar cada avance con capturas dentro del juego, no solo leyendo el código.
- Anotar el origen y la licencia de cada recurso.

## Pendiente de preguntar
Computador (tarjeta gráfica y RAM), nombres reales de los barrios, fotos propias y anécdotas o dichos de Carreño.
