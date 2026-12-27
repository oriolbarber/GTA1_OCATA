# El taller petit (t7) és un garatge a la planta baixa d'un edifici del carrer del Pintor Miquel Villà, sense pati.
# Ús: python3 garatge.py mapa.js (fes.sh el crida després de gen.py; es pot repetir)
# Escriu a llocs.t7: ed (planta de l'edifici), lot (gual), z (punt del carrer davant de la porta) i porta [x,y de l'eix del carrer davant de la porta, rumb d'entrada, rumb del carrer, distància de l'eix a la façana, amplada de la porta]
import sys,json,math,numpy as np
from shapely.geometry import LineString,Point,Polygon
s=open(sys.argv[1]).read();D=json.loads(s[s.index('{'):s.rindex('}')+1]);cap=s[:s.index('{')]
dec=lambda q:np.cumsum(np.array(q,float).reshape(-1,2),0)
def fl(c):
    c=[(round(x),round(y)) for x,y in c];r=[*c[0]]
    for a,b in zip(c,c[1:]):r+=[b[0]-a[0],b[1]-a[1]]
    return r
ED=[(18217,13658),(18235,13732),(18240,13731),(18247,13760),(18285,13752),(18345,13737),(18325,13634)] # entre les cases del costat, amb la façana alineada
P=Polygon(ED);F=LineString(ED[:2]);AMPLE=36
via=min((LineString(dec(e[6])) for i,e in enumerate(D['are']) if i not in D['tun']),key=lambda g:g.distance(F.centroid)+g.distance(Point(ED[0])))
t=via.project(F.centroid);q,b=via.interpolate(t),via.interpolate(t+5);c=math.atan2(b.y-q.y,b.x-q.x);n=c-math.pi/2
if (F.centroid.x-q.x)*math.cos(n)+(F.centroid.y-q.y)*math.sin(n)<0:n+=math.pi
d=q.distance(F);X=lambda u,v:(q.x+math.cos(n)*u+math.cos(c)*v,q.y+math.sin(n)*u+math.sin(c)*v)
D['llocs']['t7']=dict(z=[round(q.x),round(q.y)],lot=fl([X(15,-AMPLE/2-2),X(15,AMPLE/2+2),X(d+3,AMPLE/2+2),X(d+3,-AMPLE/2-2)]),ed=fl(ED[::-1]),c=D['llocs']['t7']['c'],porta=[round(q.x,1),round(q.y,1),round(n,4),round(c,4),round(d,1),AMPLE])
# El pati vell havia deixat una paret prima de la casa del nord: fora
for i,e in enumerate(D['edif']):
    p=dec(e[1:])
    if abs(p[:,0].min()-18207)<2 and abs(p[:,1].min()-13599)<2:D['edif'][i]=[e[0]]+fl([(18251,13599),(18261,13646),(18217,13656),(18207,13615)])
dins=P.buffer(3)
a=np.array(D['arb']).reshape(-1,3);k=np.array([not dins.contains(Point(x,y)) for x,y in a[:,:2]]);D['arb']=a[k].ravel().tolist();D['arh']=[h for h,v in zip(D['arh'],k) if v]
f=np.array(D['fan']).reshape(-1,3);G=LineString([X(0,-34),X(0,34)]).buffer(30);D['fan']=f[[not(dins.contains(Point(x,y)) or G.contains(Point(x,y))) for x,y in f[:,:2]]].ravel().tolist()
D['mur']=[fl(g.coords) for m in D['mur'] for l in [LineString(dec(m))] for r in [l.difference(dins) if l.intersects(dins) else l] for g in getattr(r,'geoms',[r]) if g.length>4 or g is l]
open(sys.argv[1],'w').write(cap+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n');print('garatge',D['llocs']['t7'],'arbres trets',int((~k).sum()))
