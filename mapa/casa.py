# La casa inicial (carrer Josep Irla): cases en filera amb el garatge a peu de carrer, un pati estret i la casa al darrere, com al plànol 1:1000.
# Ús: python3 casa.py mapa.js (fes.sh el crida després de garatge.py; es pot repetir)
# Escriu a llocs.casa: ed (cos del garatge), cos (la casa del darrere), lot (gual), z (punt per entrar-hi) i porta (com a garatge.py); i refà les cases del costat, que l'aparcament vell havia tret
import sys,json,math,numpy as np
from shapely.geometry import LineString,Point,Polygon
from shapely.ops import unary_union
s=open(sys.argv[1]).read();D=json.loads(s[s.index('{'):s.rindex('}')+1]);cap=s[:s.index('{')]
dec=lambda q:np.cumsum(np.array(q,float).reshape(-1,2),0)
def fl(c):
    c=[(round(x),round(y)) for x,y in c];r=[*c[0]]
    for a,b in zip(c,c[1:]):r+=[b[0]-a[0],b[1]-a[1]]
    return r
O=(18767.03,11264.59);U=lambda l:[(O[0]+x*.36164,O[1]+y*.36164) for x,y in l] # de píxels del plànol (dg.py 18947 11444.6 180) a unitats
# la casa és la segona de la filera començant pel sud-oest (corregit el 2026-12-27: 4 m a l'est); el seu garatge és 1,2 m més ample que al plànol perquè hi passi un cotxe
A,B,A2,B2=(225,482),(296,418),(316,582),(387,519)
GAR=U([B,B2,A2,A]);COS=U([(500,487),(687,662),(587,767),(400,592)])
VEINS=[(U(p),h) for p,h in [([(520,155),(632,235),(546,350),(436,264)],0),([(406,301),(505,395),(458,450),(360,355)],0),([(360,355),(458,450),B2,B],0),([A,A2,(236,650),(155,543)],0),
 ([(635,330),(838,487),(775,578),(569,407)],1),([(569,407),(775,578),(687,662),(500,487)],1),([(400,592),(587,767),(425,902),(270,695)],1)]]
VELL=Polygon([(19043,11418),(19106,11480),(18987,11601),(18924,11539)]);VLOT=Polygon([(18936,11321),(18824,11435),(18926,11534),(19038,11420)]) # casa i aparcament d'abans
AMPLE=25.5;FONS=26
F=LineString([GAR[3],GAR[0]])
via=min((LineString(dec(e[6])) for i,e in enumerate(D['are']) if i not in D['tun']),key=lambda g:g.distance(F.centroid))
m=F.centroid;t=via.project(m);q=via.interpolate(t);c=math.atan2(GAR[0][1]-GAR[3][1],GAR[0][0]-GAR[3][0]);n=c+math.pi/2
if (m.x-q.x)*math.cos(n)+(m.y-q.y)*math.sin(n)<0:n-=math.pi
# el rumb d'entrada és perpendicular a la façana: el punt de l'eix és on hi arriba des del mig de la porta
L=LineString([(m.x,m.y),(m.x-math.cos(n)*200,m.y-math.sin(n)*200)]).intersection(via);q=min(getattr(L,'geoms',[L]),key=m.distance);d=q.distance(m)
X=lambda u,v:(q.x+math.cos(n)*u+math.cos(c)*v,q.y+math.sin(n)*u+math.sin(c)*v)
D['llocs']['casa']=dict(z=[round(v) for v in X(d*.5,0)],lot=fl([X(18,-AMPLE/2-2),X(18,AMPLE/2+2),X(d+3,AMPLE/2+2),X(d+3,-AMPLE/2-2)]),ed=fl(GAR[::-1]),cos=fl(COS[::-1]),c=D['llocs']['casa']['c'],porta=[round(q.x,1),round(q.y,1),round(n,4),round(c,4),round(d,1),AMPLE,FONS])
W=unary_union([Polygon(p) for p in [GAR,COS]+[v for v,_ in VEINS]])
# cases del costat: primer es fan servir els llocs dels trossos que n'havien quedat, perquè la resta no canviï d'ordre ni de color
lliures=[i for i,e in enumerate(D['edif']) for P in [Polygon(dec(e[1:])).buffer(0)] if P.distance(W)<1 and P.intersection(W).area>.3*P.area]
teula=min(range(len(D['pal'])),key=lambda i:sum(abs(int(D['pal'][i][1+2*k:3+2*k],16)-v) for k,v in enumerate((190,110,80))))
for p,alt in VEINS:
    e=[3 if alt else 1]+fl(p if Polygon(p).exterior.is_ccw==Polygon(dec(D['edif'][0][1:])).exterior.is_ccw else p[::-1]);x=[92 if alt else 44,teula+(32 if len(p)==4 else 0),75]
    if lliures:i=lliures.pop(0);D['edif'][i]=e;D['edx'][i*3:i*3+3]=x
    else:D['edif'].append(e);D['edx']+=x
assert not lliures
# el cos del costat tenia el pati a dins: es queda només amb la part que dona al carrer, i amb teulada
PATI=Polygon(U([(192,595),(238,652),(272,697),(-60,905),(-60,850),(85,757),(219,667)]))
for i,e in enumerate(D['edif']):
    P=Polygon(dec(e[1:])).buffer(0)
    if P.distance(W)<12 and P.intersection(PATI).area>300 and P.intersection(W).area<50:
        R=max(getattr(P.difference(PATI),'geoms',[P.difference(PATI)]),key=lambda g:g.area).simplify(1.5);cc=R.exterior.coords[:-1]
        if not R.exterior.is_ccw==Polygon(dec(D['edif'][0][1:])).exterior.is_ccw:cc=cc[::-1]
        print('costat',i,D['edx'][i*3:i*3+3],round(P.area),round(R.area),len(cc));D['edif'][i]=[1]+fl(cc);D['edx'][i*3:i*3+2]=[44,teula+32]
D['mao']=[i for i,e in enumerate(D['edif']) for P in [Polygon(dec(e[1:])).buffer(0)] if P.distance(W)<1 and P.intersection(W).area>.3*P.area] # façanes de maó
# tanques: fora les de l'aparcament vell; les del plànol entre jardins i els murs entre garatge i garatge
MU=[U(l) for l in [[(406,301),(436,264)],[(687,662),(857,828)],[(775,578),(945,730)],[(587,767),(770,912)],[(425,905),(520,1000)]]]
vella=unary_union([VELL.exterior,VLOT.exterior]).buffer(6);nous=unary_union([LineString(l) for l in MU]).buffer(2)
def treu(l):return any(l.intersection(z).length>.8*l.length for z in(vella,nous)) and l.distance(W)<130
D['mur']=[q for q in D['mur'] if not treu(LineString(dec(q)))]+[fl(l) for l in MU]
T=Polygon(U([(525,150),(436,264),(406,301),(286,428),(236,473),(150,545),(270,695),(425,905),(620,965),(860,830),(945,730),(838,487),(632,235)]));tq=[fl(T.exterior.coords[:-1])]
if tq not in D['tanca']:D['tanca'].append(tq)
a=np.array(D['arb']).reshape(-1,3);pas=LineString([X(0,0),X(d,0)]).buffer(30,cap_style=2);tr=unary_union([W.buffer(3),pas]);k=np.array([not tr.contains(Point(x,y)) for x,y in a[:,:2]]);D['arb']=a[k].ravel().tolist();D['arh']=[h for h,v in zip(D['arh'],k) if v]
f=np.array(D['fan']).reshape(-1,3);D['fan']=f[[not tr.contains(Point(x,y)) for x,y in f[:,:2]]].ravel().tolist()
open(sys.argv[1],'w').write(cap+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n');print('casa',D['llocs']['casa'],'arbres trets',int((~k).sum()))
