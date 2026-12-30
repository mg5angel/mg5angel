"""Convierte los datos reales en el mapa a escala del juego (datos/carreno.js).

El centro queda casi a tamaño real y las afueras se comprimen (r' = A*asinh(r/A)).
De calles paralelas muy juntas solo queda una, y de miles de casas quedan unas pocas.

Uso: python herramientas/escalar.py CARPETA_DATOS
"""
import json, math, sys, collections
import shapely, shapely.wkt as W
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import linemerge, transform, unary_union

D = sys.argv[1]
CX, CY, A = -67.4830, 6.1862, 0.42           # centro del pueblo y radio (km) que no se comprime
BB = box(-67.53, 6.14, -67.455, 6.225)
leer = lambda t: json.load(open(f'{D}/{t}.json'))
nombre = lambda r: (r.get('names') or {}).get('primary')

def pt(lon, lat):
    x, y = (lon - CX) * 110.67, (CY - lat) * 110.57
    r = math.hypot(x, y)
    k = A * math.asinh(r / A) / r if r else 1
    return x * k * 1000, y * k * 1000

def warp(g):
    g = shapely.segmentize(g, 0.0007)
    return transform(lambda xs, ys: tuple(zip(*[pt(a, b) for a, b in zip(xs, ys)])), g)

partes = lambda g: list(getattr(g, 'geoms', [g]))
red = lambda cs: [round(v) for p in cs for v in p[:2]]

# --- agua
rios = [W.loads(r['geometry']).intersection(BB) for r in leer('water') if r['subtype'] == 'river']
agua = unary_union([warp(p) for g in rios for p in partes(g) if p.geom_type == 'Polygon']).buffer(4).buffer(-4).simplify(3)

# --- pista
pista = None
for r in leer('infrastructure'):
    if r['class'] == 'runway':
        g = W.loads(r['geometry'])
        if g.geom_type != 'LineString':
            m = g.minimum_rotated_rectangle.exterior.coords
            lados = sorted([(math.dist(m[i], m[i+1]), i) for i in range(4)])
            a, b = lados[0][1], lados[1][1]
            med = lambda i: ((m[i][0]+m[i+1][0])/2, (m[i][1]+m[i+1][1])/2)
            g = LineString([med(a), med(b)])
        pista = warp(g).simplify(2)
franja = pista.buffer(26)

# --- calles: se unen por nombre y se descartan las paralelas pegadas
grupos = collections.defaultdict(list)
for i, r in enumerate(leer('segment')):
    if r['class'] in ('footway', 'path', 'service', 'pedestrian'):
        continue
    g = W.loads(r['geometry']).intersection(BB)
    for p in partes(g):
        if p.geom_type == 'LineString' and p.length:
            grupos[nombre(r) or f'_{r["class"]}'].append((p, r['class']))
cadenas = []
for n, ps in grupos.items():
    cls = collections.Counter(c for _, c in ps).most_common(1)[0][0]
    for g in partes(linemerge([p for p, _ in ps])):
        g = warp(g).simplify(1.5)
        if g.length > 45 and g.centroid.x < 640 and not (g.centroid.y < -520 and g.centroid.x > 420):
            cadenas.append((n, cls, g))
peso = {'trunk': 9000, 'secondary': 5000, 'unclassified': 900}
cadenas.sort(key=lambda c: -(peso.get(c[1], 0) + c[2].length))
def ang(g, d):
    a, b = g.interpolate(max(d-6, 0)), g.interpolate(min(d+6, g.length))
    return math.atan2(b.y-a.y, b.x-a.x) % math.pi
vias = []
for n, cls, g in cadenas:
    m = max(int(g.length // 12), 2)
    pegados = 0
    for k in range(m):
        d = (k + .5) * g.length / m
        p, a = g.interpolate(d), ang(g, d)
        for _, _, h in vias:
            if h.distance(p) < 52:
                da = abs(a - ang(h, h.project(p)))
                if min(da, math.pi - da) < .5:
                    pegados += 1
                    break
    if pegados / m < .45 and g.intersection(franja).length < .4 * g.length:
        vias.append((n, cls, g))

# --- lugares (posición real; los comercios llevan nombre de parodia)
L = [
 ('gobernacion', 'Gobernación', -67.4818, 6.1850, 34), ('alcaldia', 'Alcaldía', -67.4828, 6.1863, 32),
 ('parque', 'Parque Santander', -67.4824, 6.1855, 34), ('catedral', 'Catedral', -67.4824, 6.1845, 30),
 ('hospital', 'Hospital San Juan de Dios', -67.4849, 6.1851, 36), ('colegio', 'Normal Superior', -67.4804, 6.1949, 32),
 ('colegio', 'Colegio José Eustasio Rivera', -67.4816, 6.1867, 30), ('colegio', 'SENA', -67.4850, 6.1836, 28),
 ('estadio', 'Estadio', -67.4825, 6.1935, 44), ('cementerio', 'Cementerio', -67.4834, 6.1896, 30),
 ('muelle', 'Muelle', -67.4745, 6.1841, 30), ('cerro', 'Cerro de la Bandera', -67.4797, 6.1805, 60),
 ('aeropuerto', 'Aeropuerto Germán Olano', -67.4900, 6.1836, 34), ('base', 'Base militar', -67.5107, 6.1728, 36),
 ('energia', 'La electrificadora', -67.4812, 6.1902, 28), ('parque', 'Parque Villavenancio', -67.4869, 6.1927, 26),
 ('tanque', 'Tanque del acueducto', -67.4782, 6.1815, 22), ('mercado', 'Plaza de mercado', -67.4788, 6.1848, 30),
 ('tienda', 'Asadero El Chigüiro Arrepentido', -67.4861, 6.1901, 20), ('tienda', 'Panadería El Buñuelo Fiscal', -67.4845, 6.1908, 20),
 ('hotel', 'Hotel La Tonina', -67.4768, 6.1830, 24), ('tienda', 'Empanadas Doña Marucha', -67.4857, 6.1822, 20),
 ('tienda', 'Celulares El Rebusque', -67.4806, 6.1855, 20), ('tienda', 'Boutique La Pinta', -67.4803, 6.1838, 20),
 ('tienda', 'Droguería La Última Esperanza', -67.4800, 6.1866, 20), ('tienda', 'Motos La Espichada', -67.4866, 6.1862, 20),
 ('tienda', 'Banco de la Paciencia', -67.4836, 6.1853, 22), ('tienda', 'Pizzería El Mico', -67.4852, 6.1868, 20),
 ('tienda', 'Discoteca El Contrato', -67.4790, 6.1887, 20), ('tienda', 'Ferretería El Sobrecosto', -67.4935, 6.1892, 22),
]
fijos = {'muelle', 'cerro', 'estadio', 'base'}
lug = [dict(t=t, n=n, x=pt(a, b)[0], y=pt(a, b)[1], r=r) for t, n, a, b, r in L]
troncales = unary_union([g for n, c, g in vias if c in ('trunk', 'secondary')])
for _ in range(300):
    for i, a in enumerate(lug):
        for b in lug[i+1:]:
            dx, dy = b['x']-a['x'], (b['y']-a['y'])
            d = math.hypot(dx, dy) or 1
            falta = (a['r'] + b['r']) * 1.02 - d
            if falta > 0:
                for o, s in ((a, -1), (b, 1)):
                    if o['t'] not in fijos:
                        o['x'] += s*dx/d*falta*.3; o['y'] += s*dy/d*falta*.3
        if a['t'] not in fijos:
            p = Point(a['x'], a['y'])
            for obst, m in ((franja, a['r']), (agua, a['r']), (troncales, a['r']*.6)):
                if obst.distance(p) < m:
                    q = shapely.ops.nearest_points(obst, p)[0]
                    dx, dy = p.x-q.x, p.y-q.y
                    d = math.hypot(dx, dy)
                    if d: a['x'] += dx/d*2; a['y'] += dy/d*2
                    else: a['y'] += 3
bloq = unary_union([Point(o['x'], o['y']).buffer(o['r']*.95) for o in lug] + [franja, agua.buffer(10)])

# las calles menores no atraviesan los edificios importantes
finales = []
for n, c, g in vias:
    if c not in ('trunk', 'secondary'):
        g = g.difference(unary_union([Point(o['x'], o['y']).buffer(o['r']*.62) for o in lug]))
    for p in partes(g):
        if p.length > 40:
            finales.append((n, c, p.simplify(1.5)))
red_vial = unary_union([g for _, _, g in finales])

# --- barrios (nombres descriptivos: hay que ponerles los de verdad)
Z = [('centro', 'Centro', 0, 20), ('muelle', 'El Muelle', 430, 90), ('cerro', 'El Cerro', 190, 400), ('norte', 'El Norte', 40, -470),
     ('estacion', 'Detrás de la pista', -370, 400), ('avenida', 'La Avenida', -440, -170), ('parcelas', 'Las Parcelas', -900, 60)]
zona = lambda p: min(range(len(Z)), key=lambda i: math.hypot(p.x-Z[i][2], p.y-Z[i][3]))

# --- casas: muestreo de las reales, pegadas a una vía
casas, pts = [], []
for r in leer('building'):
    p = warp(W.loads(r['geometry'])).centroid
    d = red_vial.distance(p)
    if not 13 < d < 46 or p.x > 640 or (p.y < -520 and p.x > 420) or bloq.distance(p) < 12:
        continue
    if any(abs(p.x-q.x) < 34 and abs(p.y-q.y) < 34 and p.distance(q) < 33 for q in pts):
        continue
    pts.append(p)
    casas.append([round(p.x), round(p.y), zona(p)])
casas.sort(key=lambda c: c[1])

mapa = dict(
    vias=[dict(n='' if n[0] == '_' else n, p=int(c in ('trunk', 'secondary')), z=zona(g.centroid), c=red(g.coords)) for n, c, g in finales],
    agua=[red(p.exterior.coords) for p in partes(agua) if p.area > 900],
    pista=red(pista.coords), casas=casas,
    lugares=[dict(t=o['t'], n=o['n'], x=round(o['x']), y=round(o['y']), r=o['r'], z=zona(Point(o['x'], o['y']))) for o in lug],
    zonas=[dict(id=i, n=n, x=x, y=y) for i, n, x, y in Z])
with open('datos/carreno.js', 'w') as h:
    h.write('// Generado por herramientas/escalar.py. © OpenStreetMap contributors, Overture Maps Foundation (ODbL).\n')
    h.write('globalThis.MAPA=' + json.dumps(mapa, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('vías', len(finales), 'casas', len(casas), 'lugares', len(lug), collections.Counter(Z[v['z']][0] for v in mapa['vias']), 'agua', len(mapa['agua']))
