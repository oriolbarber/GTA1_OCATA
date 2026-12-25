# Genera mapa.js per al joc a partir d'Overture Maps (OSM, IGN, Microsoft)
import pyarrow.parquet as pq,math,json,random,collections as C
from shapely import wkb,affinity as A
from shapely.geometry import box,Point,LineString,Polygon,MultiPolygon
from shapely.ops import unary_union,substring,nearest_points
from shapely.strtree import STRtree
random.seed(8)
LON,LAT,E=2.2950,41.4960,8;K=111320*math.cos(math.radians(41.48))
W,H=round((2.3368-LON)*K*E),round((LAT-41.4700)*111320*E);BX=box(0,0,W,H);print('mon',W,H)
R=lambda n:pq.read_table(n+'.parquet').to_pylist()
X=lambda lo,la:((lo-LON)*K*E,(LAT-la)*111320*E)
def G(r):
    from shapely.ops import transform
    return transform(lambda x,y,z=None:((x-LON)*K*E,(LAT-y)*111320*E),wkb.loads(r['geometry']))
nm=lambda r:(r.get('names')or{}).get('primary')
def parts(g,t):
    if g.is_empty:return []
    if g.geom_type==t:return [g]
    return [p for q in getattr(g,'geoms',[]) for p in parts(q,t)]
def fix(s): # noms de carrer endreçats
    if not s:return ''
    s=s.split(' (')[0].replace('C. de ','Carrer de ')
    s=s[0].upper()+s[1:]
    return s
# ---------- Carrers
CL={'primary':'p','secondary':'t','tertiary':'t','residential':'r','unclassified':'r','living_street':'l','service':'s'}
HW={'p':40,'t':46,'r':42,'l':38,'s':30}
seg=R('segment');dr=[];mot=[];rail=[];foot=[];track=[];ped=[]
for r in seg:
    g=G(r)
    if not g.intersects(BX) or g.geom_type!='LineString':continue
    c=r['class']
    fl=[f['values'] for f in r.get('road_flags')or[]]
    if r['subtype']=='rail':
        if c=='standard_gauge':rail.append(g)
        continue
    if c=='motorway':mot.append(g);continue
    if c in('footway','path','steps','cycleway'):foot.append(g);continue
    if c=='track':track.append(g);continue
    if c=='pedestrian':ped.append(g);continue
    if c not in CL:continue
    if c=='service' and g.length<250:continue
    h=[(a.get('when')or{}).get('heading') for a in r.get('access_restrictions')or[] if a.get('access_type')=='denied' and (a.get('when')or{}).get('heading') and not (a['when'].get('mode'))]
    dr.append(dict(g=g,c=CL[c],n=fix(nm(r)),o=(1 if 'backward' in h else -1 if 'forward' in h else 0),k=r['connectors']))
use=C.Counter()
for d in dr:
    for k in d['k']:use[k['connector_id']]+=1
nodes={};NL=[];ed=[]
def node(key,p):
    if key not in nodes:nodes[key]=len(NL);NL.append((p[0],p[1]))
    return nodes[key]
for d in dr:
    ks=sorted(d['k'],key=lambda k:k['at']);ks=[k for i,k in enumerate(ks) if i in(0,len(ks)-1) or use[k['connector_id']]>1]
    for a,b in zip(ks,ks[1:]):
        g=substring(d['g'],a['at'],b['at'],normalized=True)
        if g.length<1:continue
        for q in parts(g.intersection(BX.buffer(-20)),'LineString'):
            c=list(q.coords)
            ka=a['connector_id'] if Point(c[0]).distance(Point(g.coords[0]))<1 else 'x%d,%d'%c[0]
            kb=b['connector_id'] if Point(c[-1]).distance(Point(g.coords[-1]))<1 else 'x%d,%d'%c[-1]
            if d['o']==-1:c,ka,kb=c[::-1],kb,ka
            ed.append(dict(c=c,a=ka,b=kb,cl=d['c'],n=d['n'],o=abs(d['o'])))
# nusos molt junts es fonen
par={}
def f(x):
    while par.get(x,x)!=x:x=par[x]
    return x
pos={}
for e in ed:pos[e['a']]=e['c'][0];pos[e['b']]=e['c'][-1]
for e in ed:
    if LineString(e['c']).length<26:par[f(e['a'])]=f(e['b'])
ee=[]
for e in ed:
    e['a'],e['b']=f(e['a']),f(e['b'])
    if e['a']==e['b'] and LineString(e['c']).length<120:continue
    e['c'][0]=pos[e['a']];e['c'][-1]=pos[e['b']];e['g']=LineString(e['c']).simplify(3)
    if e['g'].length>5:ee.append(e)
ed=ee
# component principal
adj=C.defaultdict(set)
for e in ed:adj[e['a']].add(e['b']);adj[e['b']].add(e['a'])
best=set();seen=set()
for s in adj:
    if s in seen:continue
    st=[s];co={s}
    while st:
        for v in adj[st.pop()]:
            if v not in co:co.add(v);st.append(v)
    seen|=co
    if len(co)>len(best):best=co
print('nusos',len(adj),'principal',len(best),'arestes',len(ed))
ed=[e for e in ed if e['a'] in best]
for e in ed:e['hw']=HW[e['cl']]+(14 if e['cl']=='p' and not e['o'] else 0);e['A']=node(e['a'],pos[e['a']]);e['B']=node(e['b'],pos[e['b']])
# ---------- Mar i terra
land=unary_union([G(r).buffer(0) for r in R('land') if r['class'] in('land','peninsula','islet') and G(r).intersects(BX)]).intersection(BX)
sea=unary_union([G(r).buffer(0) for r in R('water') if r['class'] in('sea','ocean') and G(r).intersects(BX)]).intersection(BX)
print('terra',land.area/BX.area,'mar',sea.area/BX.area)
land=BX.difference(sea) if sea.area>0 else land
port=[G(r) for r in R('infrastructure') if r['class']=='pier']
land=unary_union([land]+[p.buffer(16) for p in port if p.geom_type=='LineString']).buffer(0)
land=unary_union([p for p in parts(land,'Polygon') if p.area>20000])
# ---------- Circuits
CI={'cros':((330,4560,2210,6400),[(700,4980),(1200,4900),(1700,4960),(2020,5200),(1850,5480),(1450,5440),(1170,5600),(1400,5820),(1830,5800),(2040,6040),(1800,6250),(1300,6150),(900,6260),(540,6120),(480,5790),(720,5580),(700,5330),(520,5170)],(1000,4695),(2.3000,41.4893,2.3092,41.4958)),
    'auto':((2680,4560,5380,6400),None,(3500,4695),(2.3255,41.4838,2.3362,41.4900))}
main=unary_union([e['g'].buffer(e['hw']+12) for e in ed]);cors=unary_union([e['g'].buffer(e['hw']) for e in ed if e['cl']!='s'])
bar0=unary_union([g.buffer(60) for g in mot+rail])
bl=[];bh=[]
for r in R('building'):
    g=G(r)
    if g.intersects(BX):
        for p in parts(g.buffer(0),'Polygon'):bl.append(p);bh.append((r.get('num_floors'),r.get('height')))
T=STRtree(bl);place={}
sec=unary_union([e['g'].buffer(e['hw']+12) for e in ed if e['cl']!='s'])
for k,(b,_,ent,w) in CI.items():
    bx=box(*b);cx,cy=(b[0]+b[2])/2,(b[1]+b[3])/2;x0,y1=X(w[0],w[1]);x1,y0=X(w[2],w[3]);be=None
    for ang in range(-180,180,15):
        ro=A.rotate(bx,ang,origin=(cx,cy))
        x=x0
        while x<x1:
            y=y0
            while y<y1:
                q=A.translate(ro,x-cx,y-cy)
                if BX.buffer(-60).contains(q) and land.contains(q):
                    ar=q.intersection(sec).area*6+q.intersection(bar0).area*30
                    if be is None or ar<be[0]:
                        ar+=sum(bl[i].intersection(q).area for i in T.query(q))*1.5
                        en=A.translate(A.rotate(Point(ent),ang,origin=(cx,cy)),x-cx,y-cy)
                        n=min(e['g'].distance(en) for e in ed if e['cl']!='s');ar+=n*150
                        if be is None or ar<be[0]:be=(ar,ang,x,y)
                y+=220
            x+=220
    print(k,be);place[k]=dict(ang=be[1],cx=cx,cy=cy,x=round(be[2]),y=round(be[3]),q=A.translate(A.rotate(bx,be[1],origin=(cx,cy)),be[2]-cx,be[3]-cy),en=A.translate(A.rotate(Point(ent),be[1],origin=(cx,cy)),be[2]-cx,be[3]-cy))
cz=unary_union([p['q'] for p in place.values()]);acc=[]
for k,p in place.items():
    e=min((e for e in ed if e['cl']!='s'),key=lambda e:e['g'].distance(p['en']));a=e['g'].interpolate(e['g'].project(p['en']));acc.append(LineString([a,p['en']]));print(k,'accés',round(acc[-1].length),e['n'])
ed=[e for e in ed if not(e['cl']=='s' and e['g'].intersects(cz))]
# ---------- Barreres: autopista i via del tren
roads=unary_union([e['g'].buffer(e['hw']+14) for e in ed]+[a.buffer(60) for a in acc])
moto=unary_union([g.buffer(54) for g in mot]).intersection(BX);railu=unary_union([g.buffer(24) for g in rail]).buffer(20).buffer(-20).intersection(BX)
fx=unary_union([g.buffer(34) for g in foot+ped+track if any(g.intersects(q) for q in rail+mot)])
clean=lambda g,a:unary_union([p for p in parts(g,'Polygon') if p.area>a])
mb=clean(moto.difference(roads).difference(fx),4000).simplify(4);rb=clean(railu.difference(roads).difference(fx),4000).simplify(3)
print('barreres',len(parts(mb,'Polygon')),len(parts(rb,'Polygon')))
# ---------- Llocs
PO={'casa':(2.323398,41.483149),'ferralla':(2.2983,41.4921),'comi':(2.3165,41.4825),
 'c1':(2.3043,41.4775),'c2':(2.3095,41.4783),'c3':(2.3158,41.4797),'c4':(2.3232,41.4811),'c5':(2.3088,41.4862),'c6':(2.3150,41.4836),'c7':(2.3236,41.4846),
 'g1':(2.3250,41.4817),'g2':(2.3148,41.4806),'g3':(2.3108,41.4783),'g4':(2.3196,41.4884),'g5':(2.2990,41.4915),'g6':(2.3315,41.4831),
 't1':(2.3184,41.4830),'t2':(2.3184,41.4814),'t3':(2.3199,41.4882),'t4':(2.3275,41.4831),'t5':(2.3125,41.4800),'t6':(2.2979,41.4882),'t7':(2.322459,41.480625),
 # Benzineres
 'b1':(2.3366,41.4839),'b2':(2.3337,41.4825),'b3':(2.3031,41.4840),'b4':(2.2977,41.4881)}
# Tallers: el solar ha de donar al seu carrer
CAR={'casa':'Josep Irla','ferralla':'Camí del Mig','t1':'Itàlia','t2':'Sant Miquel','t3':'Indústria','t4':'Argentina','t5':'Navarra','t6':'Folch','t7':'Miquel Villà'}
# Llocs situats amb l'editor: mana la distància al punt, encara que calgui treure alguna casa
EXACTE={'casa','t7'}
allr=[(e['g'],e['hw']) for e in ed];RT=STRtree([g.buffer(h+8) for g,h in allr]);RG=[g.buffer(h+8) for g,h in allr];used=[];LL={}
obst=unary_union([moto.buffer(10),railu.buffer(10),cz,BX.boundary.buffer(40)]).union(sea)
for k,t in PO.items():
    tp=Point(X(*t));be=None;hb,fo=(80,200) if k[0]=='b' else (54,186) if k=='t7' else (62,190) if k[0]=='g' or (k in CAR and k not in('ferralla','casa')) else (74,215) if k in('c1','c2','c3','c4','c5','c6','c7') else (85,230)
    for i,e in enumerate(ed):
        if e['cl'] not in(('r','t','l','p') if k[0]=='b' else ('r','t','l')) or e['g'].distance(tp)>2200 or e['g'].length<130:continue
        if k in CAR and CAR[k] not in e['n']:continue
        L=e['g'].length;s=hb-10
        while s<L-hb+10:
            p=e['g'].interpolate(s);q=e['g'].interpolate(s+4);a=math.atan2(q.y-p.y,q.x-p.x)
            for sd in(1,-1):
                n=(-math.sin(a)*sd,math.cos(a)*sd);u=(math.cos(a),math.sin(a));P=lambda s,d:(p.x+u[0]*s+n[0]*d,p.y+u[1]*s+n[1]*d);h=e['hw']
                po=Polygon([P(-hb,h+9),P(hb,h+9),P(hb,h+fo),P(-hb,h+fo)])
                if any(RG[j].intersects(po) for j in RT.query(po) if j!=i) or po.intersects(obst) or any(po.intersects(z) for z in used):continue
                c=sum(bl[j].intersection(po).area for j in T.query(po))/(400 if k in EXACTE else 20)+(Point(P(0,h+72)).distance(tp)*3 if k in EXACTE else p.distance(tp))
                if be is None or c<be[0]:be=(c,po,P(0,h+72),[P(5-hb,h-2),P(hb-5,h-2),P(hb-5,h+140),P(5-hb,h+140)],[P(-hb,h+142),P(hb,h+142),P(hb,h+fo),P(-hb,h+fo)],e['n'])
            s+=10 if k in EXACTE else 30
    used.append(be[1]);LL[k]=dict(z=be[2],lot=be[3],ed=be[4],n=be[5]);print(k,round(be[0]),be[5],'a',round(math.dist(be[2],(tp.x,tp.y))/8),'m')
# ---------- Edificis
cut=unary_union([roads.buffer(-2),mb.buffer(8),rb.buffer(8),cz]+used+[a.buffer(66) for a in acc])
from shapely import prepare,set_precision
prepare(cut);out=[];big=[]
for g,(fl,ht) in zip(bl,bh):
    if g.area<900:continue
    if g.intersects(cut):g=g.difference(cut)
    g=g.intersection(land.buffer(-6)) if not land.contains(g) else g
    for p in parts(g,'Polygon'):
        if p.area<1300 or p.buffer(-9).is_empty:continue
        q=p.simplify(7);q=Polygon(q.exterior) if q.geom_type=='Polygon' else None
        if q is None or not q.is_valid or q.area<1200:continue
        n=fl or (round(ht/3.1) if ht else 0) or (1 if q.area>45000 else random.choice([1,2,2,2,3]));out.append((q,max(1,min(9,n))));
print('edificis',len(out))
ub=unary_union([q.buffer(24) for q,_ in out]);pati=clean(ub,300000).buffer(-10).simplify(10)
# ---------- Zones de terreny
AR=[];lu=R('land_use')+R('land')
def zona(t,g):
    for p in parts(g.intersection(land).difference(cz) if g.is_valid else g.buffer(0).intersection(land).difference(cz),'Polygon'):
        p=p.simplify(8)
        if p.area>2500 and p.geom_type=='Polygon':AR.append((t,p))
order=[('forest','b'),('scrub','m'),('farmland','c'),('vineyard','v'),('plant_nursery','c'),('allotments','c'),('industrial','i'),('retail','i'),('commercial','i'),('school','i'),('marina','i'),('garages','i'),('beach','s'),('cemetery','j'),('park','p'),('garden','p'),('grass','p'),('dog_park','p'),('playground','j'),('plaza','j'),('pedestrian','j'),('pitch','e')]
for c,t in order:
    for r in lu:
        if r['class']==c and G(r).geom_type in('Polygon','MultiPolygon') and G(r).intersects(BX):zona(t,G(r))
for r in R('infrastructure'):
    if r['class']=='parking' and G(r).geom_type=='Polygon' and G(r).intersects(BX):zona('i',G(r))
# franja entre la via i el mar: sorra, i port pavimentat
strip=land.difference(railu.buffer(4))
low=[p for p in parts(strip,'Polygon') if p.distance(sea)<1 and p.area<BX.area*.12]
pc=Point(X(2.3126,41.4755));sorra=unary_union(low);portz=sorra.intersection(box(*X(2.3076,41.4795),*X(2.3165,41.4720)))
AR=[('s',p.simplify(6)) for p in parts(sorra,'Polygon')]+[('i',p.simplify(6)) for p in parts(portz,'Polygon')]+[a for a in AR if a[0]!='s']
pools=[]
nob=unary_union([q for q,_ in out]);prepare(nob)
for r in R('water'):
    if r['class'] in('swimming_pool','pond','water') and G(r).intersects(BX):
        g=G(r)
        if g.geom_type=='Point':g=A.rotate(box(g.x-22,g.y-12,g.x+22,g.y+12),random.random()*180)
        if g.geom_type=='Polygon' and not g.intersects(cut) and not g.intersects(nob) and g.area>300:pools.append(g.simplify(3))
# ---------- Arbres
noa=unary_union([roads.buffer(-4),mb,rb,cz,nob.buffer(8),unary_union(pools)]+used+[a.buffer(70) for a in acc]);prepare(noa);tr=[]
tg={}
def arb(x,y,d,p=0):
    q=Point(x,y)
    if not(20<x<W-20 and 20<y<H-20) or noa.intersects(q) or not land.contains(q):return
    k=(int(x//40),int(y//40))
    if any((k[0]+i,k[1]+j) in tg and math.dist(tg[(k[0]+i,k[1]+j)],(x,y))<d for i in(-1,0,1) for j in(-1,0,1)):return
    tg[k]=(x,y);tr.append((round(x),round(y),p))
for r in R('land'):
    if r['class']=='tree' and G(r).intersects(BX):arb(G(r).x,G(r).y,24)
for t,p in AR:
    d={'b':9000,'m':16000,'p':11000,'j':20000}.get(t)
    if d:
        b=p.bounds
        for _ in range(int((b[2]-b[0])*(b[3]-b[1])/d)):
            q=(random.uniform(b[0],b[2]),random.uniform(b[1],b[3]))
            if p.contains(Point(q)):arb(*q,34)
for q,n in out:
    if n<=2 and q.area<16000 and random.random()<.5:
        b=q.bounds;arb(random.choice([b[0]-26,b[2]+26]),random.uniform(b[1],b[3]),34)
for _ in range(1500):arb(random.random()*W,random.random()*9000,60)
sp=parts(sorra.difference(portz),'Polygon')
for p in sp:
    if p.area>2e5:
        l=p.exterior;s=0
        while s<l.length:
            q=l.interpolate(s)
            if q.distance(railu)<30:
                m=nearest_points(sea,q)[0];D=q.distance(m) or 1;arb(q.x+(m.x-q.x)/D*40,q.y+(m.y-q.y)/D*40,60,1)
            s+=190
print('arbres',len(tr),'zones',len(AR),'piscines',len(pools))
# ---------- Aparcaments
occ=unary_union([nob,mb.buffer(4),rb.buffer(4)]+used+[a.buffer(66) for a in acc]);prepare(occ);PK=[];RB=[e['g'].buffer(e['hw']+4) for e in ed];RT=STRtree(RB)
for i,e in enumerate(ed):
    if e['cl'] not in('r','t','l'):continue
    L=e['g'].length;s=95;inn=e['o'] and e['cl']!='t'
    while s<L-95:
        s+=66
        if random.random()<.52 or s>L-90:continue
        p=e['g'].interpolate(s-24);q=e['g'].interpolate(s+24);a=math.atan2(q.y-p.y,q.x-p.x);p=e['g'].interpolate(s)
        for sd in((1,) if inn else (1,-1)):
            d=e['hw']-14 if inn else e['hw']+13;x,y=p.x-math.sin(a)*sd*d,p.y+math.cos(a)*sd*d;b=a if sd>0 else a+math.pi
            r=A.rotate(box(x-34,y-14,x+34,y+14),math.degrees(a),origin=(x,y))
            if occ.intersects(r) or any(RB[j].intersects(r) for j in RT.query(r) if j!=i):continue
            PK.append((round(x),round(y),round(b*100)%628));break
print('places',len(PK))
# ---------- Tanques: espais entre cases on no hi entra cap cotxe (a peu, saltant la tanca)
# Zones que s'obren o es tanquen a l'editor: {'id','s':'oberta'|'tancada','p':[x0,y0,x1,y1,...]}. Amb 'w', p és una línia o un punt d'aquesta amplada. Si s'encavalquen, mana l'última
ZONES_COTXE=[]
def tanques():
    vies=unary_union([e['g'].buffer(e['hw']+24) for e in ed]+[p.buffer(36) for p in ped]);llis=unary_union(used).buffer(16)
    fix=unary_union([vies,llis,mb.buffer(6),rb.buffer(6),cz.buffer(20)]+[a.buffer(90) for a in acc]+[Point(x,y).buffer(46) for x,y,_ in PK])
    ob={'plaza','pedestrian','parking','marina','industrial','commercial','retail','beach','park','pitch','playground','forest','scrub','farmland','vineyard','plant_nursery','allotments','cemetery'}
    lliure=unary_union([G(r).buffer(0) for r in lu+R('infrastructure') if r['class'] in ob and G(r).geom_type in('Polygon','MultiPolygon') and G(r).intersects(BX)]+low)
    B=unary_union([q for q,_ in out]);prepare(B);junt=B.buffer(90).buffer(-84);t=[]
    for m in parts(land.difference(vies).difference(mb).difference(rb),'Polygon'):
        if not m.intersects(B):continue
        t.append(m if m.intersection(B).area>.16*m.area and m.area<2.5e6 else m.intersection(junt))
    t=unary_union(t).difference(lliure)
    for z in ZONES_COTXE:
        c=list(zip(z['p'][::2],z['p'][1::2]));g=(LineString(c) if len(c)>1 else Point(c[0])).buffer(z['w']/2) if z.get('w') else Polygon(c).buffer(0);t=t.difference(g) if z['s']=='oberta' else t.union(g)
    t=t.difference(fix).intersection(land.buffer(-20)).difference(unary_union([f.buffer(13) for f in foot]))
    t=t.buffer(-9).buffer(9,join_style=2).simplify(5).difference(fix.buffer(-6))
    o=[]
    for p in parts(t,'Polygon'):
        if p.area<5000 or not p.intersects(B):continue
        o.append(orient(Polygon(p.exterior,[i for i in p.interiors if Polygon(i).area>20000 and Polygon(i).intersects(fix)]),1))
    return o
from shapely.geometry.polygon import orient
TANCA=tanques();print('tanques',len(TANCA),'part de terra %.2f'%(sum(p.area for p in TANCA)/land.area))
# ---------- Sortida
def fl(c,close=True):
    c=[(round(x),round(y)) for x,y in (q[:2] for q in c)];o=[c[0]]
    for q in c[1:]:
        if q!=o[-1]:o.append(q)
    if close and len(o)>1 and o[0]==o[-1]:o.pop()
    r=[*o[0]]
    for a,b in zip(o,o[1:]):r+=[b[0]-a[0],b[1]-a[1]]
    return r
def rings(g):return [[fl(p.exterior.coords)]+[fl(i.coords) for i in p.interiors if Polygon(i).area>500] for p in parts(g,'Polygon')]
from shapely.geometry.polygon import orient
names=sorted({e['n'] for e in ed});ni={n:i for i,n in enumerate(names)}
from shapely.ops import linemerge
def chain(L):
    # uneix trams consecutius respectant el sentit de circulació
    L=[[tuple(p[:2]) for p in g.coords] for g in L];k=lambda p:(round(p[0]),round(p[1]));ch=True
    while ch:
        ch=False;st=C.defaultdict(list)
        for g in L:st[k(g[0])].append(g)
        for g in L:
            o=[q for q in st[k(g[-1])] if q is not g]
            if o:
                a=(g[-1][0]-g[-2][0],g[-1][1]-g[-2][1]);q=max(o,key=lambda q:((q[1][0]-q[0][0])*a[0]+(q[1][1]-q[0][1])*a[1])/math.dist(q[0],q[1]))
                L=[z for z in L if z is not g and z is not q]+[g+q[1:]];ch=True;break
    return [LineString(g) for g in L]
merg=lambda L:parts(linemerge(unary_union([g.intersection(BX) for g in L])),'LineString')
lines=lambda L,m:[fl(q.coords,False) for g in L for q in parts(g.simplify(4).intersection(BX),'LineString') if q.length>m]
tun=lines(foot,60)
D=dict(W=W,H=H,noms=names,nus=[[round(x),round(y)] for x,y in NL],
 are=[[e['A'],e['B'],e['cl'],e['o'],e['hw'],ni[e['n']],fl(e['g'].coords,False)] for e in ed],
 terra=rings(land.simplify(5)),zones=[[t]+[fl(p.exterior.coords)]+[fl(i.coords) for i in p.interiors if Polygon(i).area>800] for t,p in AR],pati=rings(pati),
 auto=rings(mb),autol=lines(mot,60),autom=sorted([fl(g.simplify(3).coords,False) for g in mot if g.length>0],key=len)[-0:] and lines(chain(mot),3000),autob=rings(moto.simplify(4)),tren=rings(rb),trenl=lines(chain(rail),60),trenb=rings(railu.simplify(4)),
 edif=[[n]+fl(orient(q,1).exterior.coords) for q,n in out],pisc=[fl(p.exterior.coords) for p in pools],arb=[v for t in tr for v in t],park=[v for t in PK for v in t],
 peu=tun,cami=lines(track,60),vian=lines(ped,30),
 llocs={k:dict(z=[round(v) for v in l['z']],lot=fl(l['lot']),ed=fl(orient(Polygon(l['ed']),1).exterior.coords),c=l['n']) for k,l in LL.items()},
 circ={k:dict(ang=p['ang'],cx=p['cx'],cy=p['cy'],x=p['x'],y=p['y'],q=fl(p['q'].exterior.coords),acc=fl(a.coords,False)) for (k,p),a in zip(place.items(),acc)},
 zcotxe=ZONES_COTXE,tanca=[[fl(p.exterior.coords)]+[fl(i.coords) for i in p.interiors] for p in TANCA],
 fites=[[n,*[round(v) for v in X(lo,la)]] for n,lo,la in[('Ajuntament',2.31913,41.47916),('Estació del Masnou',2.31085,41.47705),('Estació d’Ocata',2.31966,41.47885),('Port esportiu',2.3126,41.4757),('Església de Sant Pere',2.3164,41.4792),('Parc de Vallmora',2.3153,41.485),('Platja d’Ocata',2.3225,41.4788),('Polígon la Bòbila',2.3197,41.4886),('Parc del Llac',2.3038,41.4787)]])
s='// El Masnou. Dades © col·laboradors d’OpenStreetMap (ODbL), Overture Maps Foundation, IGN i Microsoft\nconst MASNOU='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n'
open('/home/user/joc/mapa.js','w').write(s);print('KB',len(s)//1024)
print({k:len(json.dumps(v))//1024 for k,v in D.items() if isinstance(v,(list,dict))})
