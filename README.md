# El Doctor de Carreño

Juego satírico de administración de ciudad, para navegador y celular, en Puerto Carreño (Vichada).
Usted es El Doctor: nunca se lanza, pero pone alcaldes, gobernadores y contratistas. Quiere sacar adelante al pueblo con una maquinaria hecha para robárselo.

Para jugar, abra `index.html`. No necesita instalar nada.

## La idea central

- **Robar es un toque; lo correcto hay que sostenerlo.** Entre más roba, más hay que sostener y mejor nombre recibe lo malo.
- **El Concejo no aprueba nada sin soborno,** y la obra honesta cuesta el doble. Sin robar no se avanza.
- **Todo vuelve.** Cada decisión puede traer una factura meses o años después.

## Archivos

| Archivo | Qué tiene |
|---|---|
| `js/cartas.js` | Personajes, decisiones y facturas. Es el mejor sitio para agregar historias |
| `js/sagas.js` | Historias encadenadas, diálogos según el pasado, remates, radio, finales y logros |
| `js/rumbos.js` | Turismo, comercio, marañón, aerolínea contra Ratena y la vacuna |
| `js/motor.js` | Reglas. `AJUSTE` tiene las perillas de dificultad |
| `js/mapa.js`, `js/caras.js`, `js/ui.js` | Dibujo del pueblo, retratos e interfaz |
| `datos/carreno.js` | Mapa a escala, generado desde datos reales |

## Pruebas

```
node pruebas/simular.mjs     # juega cientos de partidas y revisa el equilibrio
node pruebas/pantalla.cjs    # prueba la interfaz (necesita Playwright)
```

## Hacer el mapa de otro municipio

```
pip install pyarrow shapely
python herramientas/descargar.py /tmp/datos LON_MIN LAT_MIN LON_MAX LAT_MAX
python herramientas/escalar.py /tmp/datos
```

En `escalar.py` hay que cambiar el centro, el rectángulo, los barrios y los lugares. Los barrios de Carreño tienen nombres descriptivos: faltan los de verdad.

## Créditos

Mapa: © OpenStreetMap contributors (ODbL), Overture Maps Foundation, Google Open Buildings y Microsoft.
Es sátira: los personajes, los comercios, las empresas y las cifras son inventados.
