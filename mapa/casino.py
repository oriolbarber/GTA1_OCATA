# El mur del Casino, de més de 4 m, que tanca la parcel·la pel nord, per l'est (Tomàs Vives) i per l'oest (la placeta de Bassegoda).
# Ús: python3 casino.py mapa.js (fes.sh el crida després de placa.py; es pot repetir)
# Escriu `casino` a mapa.js: {m:[{p: punts, tr:[de, a]}], z: contorn del pati}. tr: tram que es pot trencar, en unitats des del primer punt (missió 'mur' de missions.js)
# Treu els murs baixos que hi havia al mateix lloc i el cos estret de la banda oest, que de fet és el mur; i deixa el pati fora de les tanques, perquè quan hi hagi un forat s'hi pugui entrar
import sys,json,numpy as np
from shapely.geometry import LineString,Point,Polygon
from shapely.ops import unary_union
s=open(sys.argv[1]).read();D=json.loads(s[s.index('{'):s.rindex('}')+1]);cap=s[:s.index('{')]
dec=lambda q:np.cumsum(np.array(q,float).reshape(-1,2),0).tolist()
def fl(p):
    p=[[round(a) for a in q] for q in p];return [*p[0],*[p[i][k]-p[i-1][k] for i in range(1,len(p)) for k in(0,1)]]
# Punts sobre l'ortofoto de l'ICGC. La cantonada nord-est és el primer punt de les dues primeres parets
NE=(16095,14407)
NORD=[NE,(16053,14409),(16008,14415),(15915,14430),(15868,14437),(15789,14449),(15700,14460),(15614,14472),(15539,14513),(15493,14538),(15459,14550)]
EST=[NE,(16108,14469),(16104,14516),(16039,14873)]
OEST=[(15459,14550),(15544,14718),(15547,14731)]
PARETS=[(NORD,(0,78)),(EST,(0,410)),(OEST,(36,184))]
# Per la banda de sud, el pati acaba a la nau i al Mas Vell
PATI=Polygon([*NORD[::-1],*EST[1:],(16011,14830),(15773,14881),(15721,14684),(15582,14721),(15547,14731)])
W=unary_union([LineString(p) for p,_ in PARETS])
D['casino']={'m':[{'p':fl(p),'tr':t} for p,t in PARETS],'z':fl(PATI.exterior.coords[:-1])}
n=len(D['mur']);D['mur']=[q for q in D['mur'] if max(W.distance(Point(p)) for p in dec(q))>17]
i=[i for i,e in enumerate(D['edif']) if Polygon(dec(e[1:])).buffer(0).contains(Point(15509,14609))]
for i in i:
    print('cos estret',i,D['edx'][i*3:i*3+3]);del D['edif'][i];del D['edx'][i*3:i*3+3];D['mao']=[k-(k>i) for k in D['mao'] if k!=i]
T=[]
for z in D['tanca']:
    P=Polygon(dec(z[0]),[dec(r) for r in z[1:]])
    if not P.intersects(PATI):T.append(z);continue
    R=P.buffer(0).difference(PATI.buffer(4,join_style=2));l=[g for g in getattr(R,'geoms',[R]) if g.area>1500 and g.buffer(-6).area>0]
    print('tanca',round(P.area),'->',[round(g.area) for g in l])
    for g in l:
        g=g.simplify(1);T.append([fl(r.coords[:-1]) for r in(g.exterior,*g.interiors)])
D['tanca']=T
open(sys.argv[1],'w').write(cap+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n');print('murs trets',n-len(D['mur']))
