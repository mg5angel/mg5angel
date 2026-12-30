"""Baja de Overture Maps (S3 público) los datos de un municipio.

Uso: python herramientas/descargar.py CARPETA_SALIDA [lon_min lat_min lon_max lat_max]
Requiere: pip install pyarrow shapely
"""
import json, os, sys
from concurrent.futures import ThreadPoolExecutor
import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs, shapely.wkb as wkb

VERSION = '2026-12-16.0'  # Overture solo guarda las versiones recientes: actualízala si falla
salida = sys.argv[1]
x0, y0, x1, y1 = map(float, sys.argv[2:6]) if len(sys.argv) > 5 else (-67.53, 6.14, -67.455, 6.225)
s3 = fs.S3FileSystem(anonymous=True, region='us-west-2', proxy_options=os.environ.get('HTTPS_PROXY'))
CAPAS = [('transportation', 'segment'), ('base', 'water'), ('base', 'infrastructure'), ('buildings', 'building')]

def bajar(capa):
    tema, tipo = capa
    d = ds.dataset(f'overturemaps-us-west-2/release/{VERSION}/theme={tema}/type={tipo}/', filesystem=s3, format='parquet')
    b = lambda k: pc.field('bbox', k)
    filas = d.to_table(filter=(b('xmin') < x1) & (b('xmax') > x0) & (b('ymin') < y1) & (b('ymax') > y0)).to_pylist()
    for f in filas:
        f['geometry'] = wkb.loads(f['geometry']).wkt
    with open(f'{salida}/{tipo}.json', 'w') as h:
        json.dump(filas, h, default=str)
    return tipo, len(filas)

os.makedirs(salida, exist_ok=True)
with ThreadPoolExecutor(4) as p:
    for r in p.map(bajar, CAPAS):
        print(*r)
