# On hi ha botigues, bars i serveis oberts al públic, per saber on passeja més gent.
# Ús: python3 get.py places/place && python3 comerc.py    (cal pyarrow, numpy i shapely; llegeix place.parquet, d'Overture Maps)
# Escriu la constant COMERC d'index.html: una graella de 320 unitats (40 m) amb una xifra per casella, de 0 (cap botiga) a 9 (carrer comercial).
import math,numpy as np,pyarrow.parquet as pq
from shapely import wkb
LON,LAT,E=2.2950,41.4960,8;K=111320*math.cos(math.radians(41.48)) # iguals que a gen.py
W,H,PAS=27889,23155,320
PES={'food_and_drink':1,'shopping':1,'lifestyle_services':.6,'health_care':.35,'arts_and_entertainment':.35,'community_and_government':.35,'lodging':.35,'travel_and_transportation':.25}
nx,ny=W//PAS+2,H//PAS+2;gx,gy=np.meshgrid(np.arange(nx)*PAS,np.arange(ny)*PAS);D=np.zeros((ny,nx))
for r in pq.read_table('place.parquet').to_pylist():
    p=PES.get(((r.get('taxonomy')or{}).get('hierarchy')or['?'])[0])
    if not p or r['confidence']<.4 or r.get('operating_status')=='permanently_closed':continue
    lo,la=wkb.loads(r['geometry']).coords[0];x,y=(lo-LON)*K*E,(LAT-la)*111320*E
    if -900<x<W+900 and -900<y<H+900:D+=p*np.exp(-((gx-x)**2+(gy-y)**2)/(2*300**2))
N=np.rint(9*(1-np.exp(-D/4))).astype(int)
print('const COMERC={pas:%d,nx:%d,d:\''%(PAS,nx)+''.join(map(str,N.ravel()))+"'};")
