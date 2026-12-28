# Esculleres del port: zones 'r' (roca) de mapa.js, resseguides damunt l'ortofoto de l'ICGC. Fora d'aquí, el terra del port és paviment
# Ús: python3 roques.py mapa.js (es pot repetir; després de molls.py, que diu on hi ha terra)
import sys,json,numpy as np
from shapely.geometry import Polygon
s=open(sys.argv[1]).read();D=json.loads(s[s.index('{'):s.rindex('}')+1]);cap=s[:s.index('{')]
dec=lambda q:np.cumsum(np.array(q,float).reshape(-1,2),0)
def fl(c):
    c=[(round(x),round(y)) for x,y in c];r=[*c[0]]
    for a,b in zip(c,c[1:]):r+=[b[0]-a[0],b[1]-a[1]]
    return r
# Píxels de l'ortofoto de 2720 x 1800 que va de (8500, 16000) a (15300, 20500). El costat del mar passa de llarg: el retalla la costa
W=[(212,985),(236,1030),(258,1090),(276,1140),(292,1192),(313,1262),(346,1311),(390,1335),(457,1333),(605,1292),(790,1234),(930,1195),(1080,1152),(1185,1130),(1215,1122),(1229,1095),(1232,1062),(1320,1040),(1320,1200),(460,1480),(180,1380),(180,1000)]
E=[(2422,245),(2412,330),(2408,480),(2398,540),(2362,614),(2312,682),(2245,735),(2160,771),(2010,820),(1880,861),(1748,903),(1740,917),(1708,962),(1638,1050),(1545,1182),(1508,1172),(1400,1300),(1290,1400),(1000,1500),(860,1480),(800,1700),(1300,1720),(1900,1200),(2420,770),(2472,600),(2478,560),(2470,480),(2458,400),(2468,330),(2470,250),(2455,215)]
T=Polygon(dec(D['terra'][0][0])).buffer(0)
Z=[z for z in D['zones'] if z[0]!='r']
for P in(W,E):
    g=Polygon([(8500+2.5*x,16000+2.5*y) for x,y in P]).buffer(0).intersection(T);g=max(getattr(g,'geoms',[g]),key=lambda q:q.area)
    Z.append(['r',fl(g.exterior.coords[:-1])]);print('roca',round(g.area),len(g.exterior.coords),[round(v) for v in g.bounds])
D['zones']=Z;open(sys.argv[1],'w').write(cap+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n')
