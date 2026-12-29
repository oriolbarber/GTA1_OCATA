# La corba de Bob Marley (carrer Navarra), com al plànol 1:1000 de l'ICGC: el talús amb arbres entre el tram de dalt i el de baix, i el mur que separa Navarra d'Alfons XIII
# Ús: python3 corba.py mapa.js (fes.sh el crida després de roques.py; un sol cop: si ja hi és, no fa res). Es basa en l'índex dels carrers 598 i 599 i ho comprova
import sys,json,numpy as np
from shapely.geometry import LineString,Point,Polygon,box
from shapely.ops import unary_union
s=open(sys.argv[1]).read();D=json.loads(s[s.index('{'):s.rindex('}')+1]);cap=s[:s.index('{')]
if D.get('corba'):print('corba: ja hi és');sys.exit()
dec=lambda q:np.cumsum(np.array(q,float).reshape(-1,2),0)
def fl(c):
    c=[(round(x),round(y)) for x,y in c];c=[p for i,p in enumerate(c) if not i or p!=c[i-1]];r=[*c[0]]
    for a,b in zip(c,c[1:]):r+=[b[0]-a[0],b[1]-a[1]]
    return r
U=lambda l:[(7280+x/5,15230+y/5) for x,y in l] # de píxels del plànol ampliat a unitats
A8,N13=D['are'][598],D['are'][599];assert D['noms'][A8[5]]=='Carrer Navarra' and 'Alfons XIII' in D['noms'][N13[5]]
# Talús: vorada del tram de baix, punta i vorada del tram de dalt; al sud s'ajunta amb el verd que ja hi havia
OEST=[(480,1590),(530,1430),(620,1310),(740,1150),(860,1010),(1010,850),(1190,680),(1300,570),(1380,520),(1470,505)]
EST=[(1540,522),(1590,560),(1612,610),(1600,650),(1560,700),(1400,850),(1270,960),(1150,1080),(1010,1230),(890,1350),(852,1400)]
A=Polygon(U(OEST+EST+[(800,1480),(640,1500)])).buffer(0)
PEU=[(560,1540),(640,1400),(760,1250),(900,1060),(1100,890),(1290,720),(1455,570)] # mur de pedra del peu del talús
DALT=[(845,1385),(985,1230),(1130,1075),(1250,950),(1385,830),(1545,680),(1562,620),(1545,575),(1455,555)] # barana de dalt
DINS=Polygon(U(PEU+[(1520,575),(1552,620),(1535,675),(1380,820),(1240,940),(1120,1065),(975,1220),(850,1360),(800,1440),(700,1500)])).buffer(0)
# Mur entre Navarra i Alfons XIII: al joc és més prim que el de debò, perquè hi passin els dos sentits d'Alfons XIII
EIX=U([(1262,222),(1200,280),(1110,370),(970,530),(810,710),(680,870),(500,1080),(395,1202)]);B=LineString(EIX).buffer(6.5,join_style=2)
B=unary_union([B,Polygon(U([(1180,200),(1270,205),(1290,225),(1200,300)]))]).buffer(1).buffer(-1)
T=unary_union([A,B]);J=[]
def rings(g):return [[fl(q.coords[:-1]) for q in [p.exterior,*p.interiors]] for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>6]
def treu(l):
    o=[]
    for z in l:
        r=[dec(q) for q in z]
        if len(r[0])<3 or not box(*r[0].min(0),*r[0].max(0)).intersects(T):o.append(z);continue
        o+=rings(Polygon(r[0],[q for q in r[1:] if len(q)>2]).buffer(0).difference(T))
    return o
v0=unary_union([Polygon(dec(z[0]),[dec(q) for q in z[1:] if len(q)>5]).buffer(0) for z in D['vor'] if len(z[0])>5])
D['calc']=treu(D['calc']);D['vor']+=rings(A.difference(DINS).difference(v0))+rings(B.difference(v0))
C=unary_union([Polygon(dec(z[0]),[dec(q) for q in z[1:] if len(q)>5]).buffer(0) for z in D['calc'] if len(z[0])>5 and Polygon(dec(z[0])).distance(T)<80])
vo=[]
for q in D['vora']:
    g=LineString(dec(q))
    if not g.intersects(T):vo.append(q);continue
    g=g.difference(T.buffer(.6));vo+=[fl(p.coords) for p in getattr(g,'geoms',[g]) if p.length>3]
K=T.boundary.intersection(C.buffer(1.5))
from shapely.ops import linemerge
K=linemerge(K) if K.geom_type!='LineString' else K
D['vora']=vo+[fl(p.coords) for p in getattr(K,'geoms',[K]) if p.length>3]
D['zones'].append(['b',fl(DINS.exterior.coords[:-1])])
# El talús entre el tram de dalt i Sant Jordi també és verd, no enrajolat
V=Polygon([(6950+x/1.5,15050+y/1.5) for x,y in [(860,772),(1078,522),(1098,430),(1128,440),(1155,462),(1085,580),(1005,690),(962,745)]]).difference(C.buffer(2)).difference(v0)
D['zones']+=[['b',*r] for r in rings(V) if abs(Polygon(dec(r[0])).area)>200]
D['tanca']+=rings(DINS)+rings(B.buffer(-1))
D['passatge']['murs']+=[[7,fl(U(PEU))],[8,fl(U(DALT))],[7,fl(EIX)]]
# Navarra passa entre el mur i el talús
P=dec(A8[6]);i=int(np.argmin(np.hypot(P[:,0]-7580,P[:,1]-15292)))
N=[tuple(P[0]),(7325,15549),(7366,15502),(7406,15453),(7437,15416),(7463,15386),(7497,15351),(7525,15323),(7546,15304),*map(tuple,P[i-1:])]
A8[6]=fl(N);A8[4]=26;L=LineString(N)
D['pas']=[v for k,t in zip(D['pas'][::2],D['pas'][1::2]) for v in(k,t if k!=598 or t<100 else round(L.project(Point(7535,15314))))]
# Aparcaments, arbres i fanals
q=np.array(D['park']).reshape(-1,3);k=np.array([Point(x,y).distance(T)>14 and min(np.hypot(x-7607,y-15318),np.hypot(x-7522,y-15455))>5 and not(L.distance(Point(x,y))<14) for x,y in q[:,:2]]);print('aparcaments trets',q[~k].tolist());D['park']=q[k].ravel().tolist()
a=np.array(D['arb']).reshape(-1,3);k=np.array([T.distance(Point(x,y))>1 for x,y in a[:,:2]]);AR=[(1420,630,45),(1310,745,50),(1160,880,55),(990,1090,60),(1240,850,35),(1060,1030,40),(850,1240,45),(1110,375,35),(945,560,40),(735,800,35),(545,1025,40),(430,1990,40)]
X=[(round(x),round(y)) for x,y in U([t[:2] for t in AR])];print('arbres trets',int((~k).sum()))
D['arb']=a[k].ravel().tolist()+[v for x,y in X for v in(x,y,0)];D['arh']=[h for h,z in zip(D['arh'],k) if z]+[t[2] for t in AR]
f=np.array(D['fan']).reshape(-1,3);print('fanals a la calçada',[x.tolist() for x in f if Point(x[0],x[1]).distance(T)<60 and C.contains(Point(x[0],x[1]))])
D['corba']=1;open(sys.argv[1],'w').write(cap+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n');print('corba feta',round(A.area/64),'m2 de talús')
