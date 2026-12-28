# Terra ferma fins on arriba el terra pintat: carrers, voreres, camins i zones del port que passaven de la línia de costa (s'hi queia a l'aigua trepitjant terra)
# Ús: python3 molls.py mapa.js (es pot repetir; després de qualsevol guió que toqui carrers o voreres vora el mar)
import sys,json,numpy as np
from shapely.geometry import LineString,Polygon,box
from shapely.ops import unary_union
s=open(sys.argv[1]).read();D=json.loads(s[s.index('{'):s.rindex('}')+1]);cap=s[:s.index('{')]
dec=lambda q:np.cumsum(np.array(q,float).reshape(-1,2),0)
def fl(c):
    c=[(round(x),round(y)) for x,y in c];r=[*c[0]]
    for a,b in zip(c,c[1:]):r+=[b[0]-a[0],b[1]-a[1]]
    return r
def poli(r):
    if len(r[0])<6:return Polygon()
    return Polygon(dec(r[0]),[dec(q) for q in r[1:] if len(q)>5]).buffer(0)
R=D['terra'][0];assert len(D['terra'])==1 and len(R)==1
T=Polygon(dec(R[0]));M=box(0,0,D['W'],D['H']).difference(T);tun=set(D['tun'])
P={'calçada':[poli(r) for r in D['calc']],'vorera':[poli(r) for r in D['vor']],'peu':[LineString(dec(q)).buffer(12) for q in D['peu'] if len(q)>3],
 'carrer':[LineString(dec(e[6])).buffer(e[4]+4) for i,e in enumerate(D['are']) if i not in tun and e[2]!='s']}
L=[]
for k,l in P.items():
    f=[g for g in l if g.intersects(M) and g.intersection(M).area>20];print(k,len(f),[(round(g.intersection(M).area),*map(round,g.intersection(M).centroid.coords[0])) for g in f][:14]);L+=f
F=unary_union(L).intersection(M)
F=unary_union([g for g in getattr(F,'geoms',[F]) if g.area>20])
N=T.union(F.buffer(3,join_style=2)).buffer(2,join_style=2).buffer(-2,join_style=2);N=max(getattr(N,'geoms',[N]),key=lambda g:g.area).intersection(box(0,0,D['W'],D['H']))
f=[h for h in N.interiors if Polygon(h).area>900];print('nova terra',round(N.area-T.area),'punts',len(T.exterior.coords),'->',len(N.exterior.coords),'forats',len(N.interiors),[round(Polygon(h).area) for h in f])
if '-n' not in sys.argv and F.area>100:
    c=N.simplify(.7);D['terra']=[[fl(c.exterior.coords[:-1])]];open(sys.argv[1],'w').write(cap+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n')
