# Baixa per trossos la cartografia 1:1000 de l'ICGC (SVG vectorial) i l'ortofoto
import subprocess,sys
from concurrent.futures import ThreadPoolExecutor
import os
U='https://geoserveis.icgc.cat/icc_ct1m/wms/service';O='https://geoserveis.icgc.cat/servei/catalunya/orto-territorial/wms'
j=[]
for x in range(441000,445000,500):
  for y in range(4591000,4594500,500):
    q=f'bbox={x},{y},{x+500},{y+500}&srs=EPSG:25831&version=1.1.1&service=WMS&request=GetMap&styles='
    for l in('V22_LN','V22_PN','V22_TX'):j.append((f'ct/{l}_{x}_{y}.svg',f'{U}?{q}&layers={l}&width=1400&height=1400&format=image/svg%2Bxml'))
    j.append((f'orto/{x}_{y}.jpg',f'{O}?{q}&layers=ortofoto_color_vigent&width=2000&height=2000&format=image/jpeg'))
    j.append((f'orto/ir_{x}_{y}.jpg',f'{O}?{q}&layers=ortofoto_infraroig_vigent&width=1000&height=1000&format=image/jpeg'))
os.makedirs('orto',exist_ok=True)
def f(a):
    if os.path.exists(a[0]) and os.path.getsize(a[0])>3000:return
    for _ in range(3):
        r=subprocess.run(['curl','-sSf','-m','60',a[1],'-o',a[0]],capture_output=True,text=True)
        if r.returncode==0:return
    print('ERR',a[0],r.stderr)
with ThreadPoolExecutor(6) as e:list(e.map(f,j))
