# Retocs de mapa.js: comissaria de la Policia Local al seu lloc, via del tren tancada de punta a punta i cap fanal a la calçada
# Ús: python3 arranja.py mapa.js (es pot repetir; va després de passatge.py)
import sys,json,math,numpy as np,shapely
from shapely.geometry import LineString,MultiLineString,Point,Polygon,box
from shapely.ops import unary_union,nearest_points
s=open(sys.argv[1]).read();D=json.loads(s[s.index('{'):s.rindex('}')+1]);cap=s[:s.index('{')]
dec=lambda q:np.cumsum(np.array(q,float).reshape(-1,2),0)
def fl(c):
    c=[(round(x),round(y)) for x,y in c];r=[*c[0]]
    for a,b in zip(c,c[1:]):r+=[b[0]-a[0],b[1]-a[1]]
    return r
def poli(r):
    if len(r[0])<6:return Polygon()
    p=Polygon(dec(r[0]),[dec(q) for q in r[1:] if len(q)>5]);return p if p.is_valid else p.buffer(0)
ps=lambda g:[q for q in getattr(g,'geoms',[g]) if not q.is_empty]
# ---------- comissaria: carrer de Joan Miró, 150 (l'edifici solt amb aparcament del plànol). On era fins ara hi ha un jardí
U=lambda l:[(19650+x/1.8,11350+y/1.8) for x,y in l]
def lloc(id,ED,LOT,Z,carrer,llindar=.6):
    P=Polygon(ED);L=Polygon(LOT).buffer(3,join_style=2)
    for i,e in enumerate(D['edif']): # els cossos del plànol queden a dins de l'edifici nou: es fan minúsculs per no moure la numeració
        q=Polygon(dec(e[1:])).buffer(0)
        if q.intersection(P).area>llindar*q.area:
            x,y=P.representative_point().coords[0];D['edif'][i]=[1]+fl([(x,y),(x+4,y),(x+4,y+4),(x,y+4)][::1 if Polygon(dec(D['edif'][0][1:])).exterior.is_ccw else -1]);D['edx'][i*3]=4;print('cos',id,i)
    M=[]
    for q in D['mur']:
        g=LineString(dec(q))
        if g.intersects(L):
            for r in ps(g.difference(L)):
                if r.length>6:M.append(fl(r.coords))
        else:M.append(q)
    D['mur']=M;T=[]
    for z in D['tanca']:
        r=[dec(q) for q in z];q=Polygon(r[0],r[1:])
        if not q.intersects(L):T.append(z);continue
        for g in ps(q.buffer(0).difference(L)):
            if g.area>200:T.append([fl(o.coords[:-1]) for o in [g.exterior,*g.interiors]])
    D['tanca']=T;a=np.array(D['arb']).reshape(-1,3);k=shapely.contains_xy(L.union(P.buffer(4)),a[:,0],a[:,1]);D['arb']=a[~k].ravel().tolist();D['arh']=[h for h,t in zip(D['arh'],k) if not t]
    D['llocs'][id]=dict(z=[round(q) for q in Z],lot=fl(LOT),ed=fl(ED),c=carrer)
if D['llocs']['comi']['c']!='Carrer de Joan Miró':
    v=Polygon(dec(D['llocs']['comi']['ed'])).union(Polygon(dec(D['llocs']['comi']['lot']))).buffer(-14)
    lloc('comi',U([(417,459),(593,458),(595,639),(523,639),(523,612),(432,612),(419,603)]),U([(425,364),(590,294),(600,456),(425,456)]),U([(512,432)])[0],'Carrer de Joan Miró')
    r=np.random.default_rng(5);x0,y0,x1,y1=v.bounds;p=[]
    while len(p)<13:
        q=(r.uniform(x0,x1),r.uniform(y0,y1))
        if v.contains(Point(q)) and all(math.dist(q,o)>29 for o in p):p.append(q)
    for q in p:D['arb']+=[round(q[0]),round(q[1]),0];D['arh'].append(int(r.uniform(45,85)))
# ---------- Mossos d'Esquadra: la comissaria és a Premià de Mar (torrent d'en Malet), fora del mapa; surt a l'extrem est, a la mateixa alçada
if 'mossos' not in D['llocs']:
    e=[(27675,8648),(27865,8598),(27865,8990),(27768,9015)];g=min((LineString(dec(a[6])) for a in D['are'] if a[2]=='t'),key=lambda g:g.distance(Point(27530,8830)))
    p,q=(np.array(g.interpolate(g.project(Point(27530,y))).coords[0]) for y in(8960,8700));u=(q-p)/math.dist(p,q);n=np.array((-u[1],u[0]));n=n if n[0]>0 else -n;h=34+13
    lloc('mossos',e,[tuple(p+n*h),tuple(q+n*h),(27672,8660),(27750,8985)],tuple((p+q)/2+n*(h+55)),'Carretera de Teià')
# ---------- via del tren: els passos vells queden tancats. La tanca és contínua; a peu se salta (index.html)
t0=[poli([r]) for g in D['tren'] for r in ([g] if not isinstance(g[0],list) else g)];T=unary_union(t0).buffer(18,join_style=2).buffer(-18,join_style=2)
if len(t0)>1:D['tren']=[[fl(o.coords[:-1]) for o in [g.exterior]] for g in ps(T)]
print('via',len(t0),'->',len(D['tren']))
VI=T.buffer(-5);D['mur']=[q for q in D['mur'] if len(q)<4 or not (g:=LineString(dec(q))).intersects(VI) or g.intersection(VI).length<.7*g.length] # cap bardissa damunt dels rails
W=T.buffer(5);n=[]
for q in D['peu']:
    g=LineString(dec(q))
    if g.intersects(T):
        for r in ps(g.difference(W)):
            if r.length>10:n.append(fl(r.coords))
    else:n.append(q)
print('camins',len(D['peu']),'->',len(n));D['peu']=n
# ---------- fanals: els de dins la calçada van a la vora de la vorera; si no hi ha lloc a prop o ja n'hi ha un altre, fora
tun=set(D['tun']);IL=unary_union([Point(*D['illa'][i:i+2]).buffer(D['illa'][i+2]+2) for i in range(0,len(D['illa']),3)])
C=unary_union([poli(r) for r in D['calc']]+[LineString(dec(e[6])).buffer(e[4]-1,cap_style=2) for i,e in enumerate(D['are']) if e[2] in 'ptr' and i not in tun]+[LineString(dec(D['are'][i][6])).buffer(D['are'][i][4]+8) for i in tun]).difference(IL)
E=unary_union([Polygon(dec(e[1:])).buffer(0) for e in D['edif']]+[Polygon(dec(l[k])).buffer(0) for l in D['llocs'].values() for k in('ed','cos') if k in l])
mal=unary_union([C,E.buffer(-3),T.buffer(-6)]);no=unary_union([C.buffer(1.5),E.buffer(1),T]);V=C.buffer(4).boundary
for g in(mal,no):shapely.prepare(g)
f=np.array(D['fan'],float).reshape(-1,3);k=shapely.contains_xy(mal,f[:,0],f[:,1]);bo=[tuple(q) for q in f[~k]];arb=shapely.STRtree(shapely.points(np.array(D['arb'],float).reshape(-1,3)[:,:2]));B=shapely.STRtree(shapely.points(f[~k][:,:2]));mou=0;nous=[]
for x,y,a in f[k]:
    p=Point(x,y)
    if not C.contains(p):continue
    q=nearest_points(V,p)[0]
    if q.distance(p)>34 or shapely.contains_xy(no,q.x,q.y) or len(B.query(q.buffer(70),predicate='intersects')) or any(math.dist((q.x,q.y),o[:2])<70 for o in nous) or len(arb.query(q.buffer(7),predicate='intersects')):continue
    c=nearest_points(C,q)[0];nous.append((round(q.x),round(q.y),round(math.atan2(c.y-q.y,c.x-q.x)*100)));mou+=1
D['fan']=[int(v) for o in bo+nous for v in o];print('fanals dolents',int(k.sum()),'moguts',mou,'trets',int(k.sum())-mou)
open(sys.argv[1],'w').write(cap+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n')
