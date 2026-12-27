# El passatge d'escales entre els carrers Josep Irla i Joan Miró: trams de graons i replans de rajola, com al plànol 1:1000 de l'ICGC
# Ús: python3 passatge.py mapa.js (es pot repetir). Escriu MASNOU.passatge: esc (trams, com `esc`), terra ([mena, polígon]) i murs ([tipus, línia]; 7 pedra, 8 barana, 9 arc de bardissa)
import sys,json,numpy as np
from shapely.geometry import LineString,Point,Polygon
s=open(sys.argv[1]).read();D=json.loads(s[s.index('{'):s.rindex('}')+1]);cap=s[:s.index('{')]
dec=lambda q:np.cumsum(np.array(q,float).reshape(-1,2),0)
def fl(c,k=1):
    c=[(round(x*k),round(y*k)) for x,y in c];r=[*c[0]]
    for a,b in zip(c,c[1:]):r+=[b[0]-a[0],b[1]-a[1]]
    return r
U=lambda l:[(18560+x*.46232,11480+y*.46232) for x,y in l] # de píxels del plànol a unitats
ESQ=U([(293,100),(300,120),(335,220),(347,260),(383,350),(415,452),(455,572)]);DRE=U([(325,84),(332,103),(387,243),(420,335),(462,436),(505,545)])
BAIX=U([(455,572),(500,700),(525,780),(550,855),(540,890),(628,862),(545,617),(517,535),(505,545)])
CAMI=Polygon(ESQ+DRE[::-1]).buffer(0).union(Polygon(BAIX).buffer(0)).buffer(.6)
SORRA=U([(307,623),(455,572),(500,700),(525,780),(553,860),(535,912),(420,950)])
# trams de dalt a baix: quatre cantonades (esquerra i dreta de dalt, esquerra i dreta de baix) i nombre de graons
def punt(L,y): # punt d'una vora del passatge a l'alçada y del plànol
    return (float(np.interp(y,[p[1] for p in L],[p[0] for p in L])),y)
E=[((383,350),(424,336),(399,396),(442,381),8),((405,415),(450,400),(419,460),(468,443),8),((431,495),(486,480),(454,569),(508,549),12),((520,768),(597,744),(533,810),(613,786),7),((541,828),(619,804),(541,889),(637,860),9)]
esc=[]
for a,b,c,d,n in E:
    q=[]
    for i in range(n+1):
        t=i/n;q+=[(a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t),(b[0]+(d[0]-b[0])*t,b[1]+(d[1]-b[1])*t)]
    esc.append(fl(U(q),4))
murs=[[7,U([(500,700),(525,780),(550,857),(535,910),(422,948)])],[8,U([(505,545),(468,443),(424,336)])],[8,U([(612,824),(545,622)])],[9,U([(452,560),(503,543)])]]
D['passatge']=dict(esc=esc,terra=[['terra',fl(SORRA)],['rajola',fl(CAMI.simplify(.3).exterior.coords[:-1])]],murs=[[t,fl(l)] for t,l in murs])
# el que hi havia: trams vells, la casa que hi passava per sobre i les tanques
n=len(D['esc']);D['esc']=[q for q in D['esc'] if not CAMI.contains(Point((dec(q)/4).mean(0)))];n-=len(D['esc'])
for i,e in enumerate(D['edif']):
    P=Polygon(dec(e[1:])).buffer(0)
    if P.intersection(CAMI).area<25:continue
    if P.contains(Point(18700,11650)):N=[(18714,11702),(18684,11613),(18720,11600),(18752,11689)]
    else:
        g=P.difference(CAMI);g=max(getattr(g,'geoms',[g]),key=lambda q:q.area).simplify(1.2);N=g.exterior.coords[:-1]
        if g.exterior.is_ccw!=Polygon(dec(e[1:])).exterior.is_ccw:N=N[::-1]
    print('casa',i,round(P.area),round(Polygon(N).area),len(N));D['edif'][i]=[e[0]]+fl(N)
def fora(l):
    g=LineString(dec(l));z=CAMI.buffer(4);return g.intersects(z) and g.intersection(z).length>.6*g.length
vell=len(D['mur']);PED=LineString(murs[0][1]).buffer(14);D['mur']=[q for q in D['mur'] if not(LineString(dec(q)).distance(CAMI)<60 and LineString(dec(q)).intersection(PED).length>.6*LineString(dec(q)).length)]
T=[]
for z in D['tanca']:
    r=[dec(q) for q in z];P=Polygon(r[0],r[1:])
    if P.is_valid and P.intersection(CAMI).area<1 or P.distance(CAMI)>0:T.append(z);continue
    for g in getattr(P.buffer(0).difference(CAMI.buffer(1,join_style=2)),'geoms',None) or [P.buffer(0).difference(CAMI.buffer(1,join_style=2))]:
        if g.area>200:T.append([fl(q.coords[:-1]) for q in [g.exterior,*g.interiors]])
print('tanques',len(D['tanca']),len(T));D['tanca']=T
# arbres: el pi gros al sauló, i cap tronc a l'escala
a=np.array(D['arb']).reshape(-1,3);h=np.array(D['arh']);S=Polygon(SORRA);k=np.array([abs(x-18780)<90 and abs(y-11800)<130 and (S.contains(Point(x,y)) or CAMI.buffer(4).contains(Point(x,y))) for x,y in a[:,:2]])
g=(np.hypot(a[:,0]-18810,a[:,1]-11708.7)<3);a[g,:2]=(18834,11712);h[g]=45 # l'arbre del jardí del costat tapava un tram
print('arbres',int(g.sum()),a[k].tolist(),h[k].tolist());PI=(18762,11856,0);AL=(18740,11778,0)
D['arb']=a[~k].ravel().tolist()+[*PI,*AL];D['arh']=h[~k].tolist()+[100,45]
open(sys.argv[1],'w').write(cap+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n');print('trams vells',n,'murs',vell-len(D['mur']))
