# Genera mapa.js per al joc: xarxa de carrers d'Overture Maps (OSM), i cases, voreres, murs, arbres i fanals del plànol 1:1000 de l'ICGC, amb alçades LiDAR i colors de l'ortofoto
# Abans: get.py, baixa.py, lid.py, llegeix.py, planol.py i edificis.py (vegeu fes.sh)
import warnings;warnings.simplefilter("ignore");import pyarrow.parquet as pq,math,json,random,pickle,sys,collections as C,numpy as np,shapely
from shapely import wkb,prepare,affinity as A
from shapely.geometry import box,Point,LineString,Polygon,MultiPolygon
from shapely.ops import unary_union,substring,nearest_points
from shapely.strtree import STRtree
random.seed(8)
LON,LAT,E=2.2950,41.4960,8;K=111320*math.cos(math.radians(41.48))
W,H=round((2.3368-LON)*K*E),round((LAT-41.4700)*111320*E);BX=box(0,0,W,H);print('mon',W,H)
R=lambda n:pq.read_table('ov/'+n+'.parquet').to_pylist()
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
    dr.append(dict(g=g,c=CL[c],n=fix(nm(r)),o=(1 if 'backward' in h else -1 if 'forward' in h else 0),k=r['connectors'],tun=c=='service' and any('is_tunnel' in v for v in fl)))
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
            ed.append(dict(c=c,a=ka,b=kb,cl=d['c'],n=d['n'],o=abs(d['o']),tun=d['tun']))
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
for e in ed:
    if e['tun']:e['c0']=LineString(e['c'])
for e in ed:e['A']=node(e['a'],pos[e['a']]);e['B']=node(e['b'],pos[e['b']])
# ---------- Plànol 1:1000 de l'ICGC: calçada, amplada i posició reals de cada carrer
import vies
KR=pickle.load(open('cares.pkl','rb'));KC=pickle.load(open('cases.pkl','rb'));CARES=vies.joc(KR['F']);ESED=KC['B'];CASES_=vies.joc(KC['g'])
AMBIT=unary_union(shapely.simplify(shapely.buffer(CASES_[::3],420),30)).buffer(-330).simplify(20) # on arriba el plànol: el terme del Masnou
CALC0=vies.calcada(ed,AMBIT,(CARES,ESED));NL=vies.ample(ed,NL)
import rectes
ed,NL=rectes.rectifica(ed,NL)
# Façanes i murs de parcel·la: la calçada no hi arriba mai, sempre hi ha d'haver vorera
_e=vies.joc(KR['ed']);_e=_e[shapely.length(_e)>3];_v=vies.joc(np.concatenate([KR['G'][k] for k in'pe']))
MURP_=_e[np.unique(STRtree(_v).query(shapely.line_interpolate_point(_e,.5,normalized=True),predicate='dwithin',distance=.4)[0])]
# les vorades no compten: tenen calçada o una cara estreta (la vorera) a totes dues bandes
_ar=shapely.area(CARES);_pu=CARES[~ESED&(_ar<2e6)&(2*_ar/np.maximum(shapely.length(CARES),1)<42)];_tp=STRtree(_pu);prepare(CALC0)
def publ(d):
    c0,c1=(shapely.get_coordinates(shapely.line_interpolate_point(MURP_,f,normalized=True)) for f in(.4,.6));u=c1-c0;u/=np.maximum(np.hypot(*u.T),1e-6)[:,None];p=shapely.points((c0+c1)/2+np.stack([-u[:,1],u[:,0]],1)*d)
    o=shapely.contains(CALC0,p);o[_tp.query(p,predicate='within')[0]]=1;return o
MURP_=MURP_[~(publ(1.5)&publ(-1.5))]
OBS=np.concatenate([CASES_,shapely.buffer(MURP_,1)])
rectes.centra(ed,OBS,13);ed,NL=rectes.rectifica(ed,NL,6) # els estrets, centrats entre les façanes perquè hi hagi vorera a totes dues bandes
import tunels
ed,NL,TUN,RAM=tunels.fes(ed,NL,X,'Carrer Sant Felip');ILLA=tunels.rotondes(ed);print('rotondes',len(ILLA))
VMIN=13;vies.fites([e for e in ed if not e.get('tun')],OBS);nest=0
for e in ed:
    if e['cl']!='p' and not e.get('rot') and e.get('fac') and e['fac']-VMIN<e['hw']:e['hw']=max(min(e['hw'],15 if e['o'] else 20),int(e['fac']-VMIN));nest+=1
print('carrers estrets amb la calçada ajustada a les voreres',nest);rectes.amples()
# Vorades rectes i paral·leles a l'eix: cada carrer té una sola amplada. Del contorn del plànol només en queden els culs-de-sac i les calçades de la N-II
suau=lambda q,r:q.buffer(r).buffer(-2*r).buffer(r)
_gr=C.Counter(n for e in ed for n in(e['A'],e['B']));_cs=[Point(NL[n]).buffer(95) for n,k in _gr.items() if k==1]
_cc=[suau(CALC0.intersection(q),9) for q in _cs]+[suau(CALC0.intersection(e['g'].buffer(e['hw']+16)),14) for e in ed if e['cl']=='p' and (e['real'] or e['par'])]
CALC=unary_union(_cc+[e['g'].buffer(e['hw']) for e in ed]).buffer(20).buffer(-20).buffer(-4).buffer(4).difference(unary_union([Point(x,y).buffer(r) for x,y,r in ILLA]))
print('carrers amb amplada real',sum(e['real'] is not None for e in ed),'de',len(ed))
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
# Cases: les del plànol; on no arriba (Alella, Teià), les d'Overture. Alçada, teulada i color, de teulades.py
import teulades
from pyproj import Transformer
_t=Transformer.from_crs(4326,25831,always_xy=True);UTM=lambda g:shapely.transform(g,lambda a:np.stack(_t.transform(a[:,0]/(K*E)+LON,LAT-a[:,1]/(111320*E)),1))
bl=[];bf=[]
def forada(p): # el joc no vol cases amb forat: les que tenen pati es parteixen per la meitat del pati
    I=[i for i in p.interiors if Polygon(i).area>1400]
    if not I:return [Polygon(p.exterior)]
    c=Polygon(max(I,key=lambda i:Polygon(i).area)).centroid;x0,y0,x1,y1=p.bounds;h=x1-x0<y1-y0
    A_=box(x0-1,y0-1,x1+1,c.y) if h else box(x0-1,y0-1,c.x,y1+1);o=[]
    for q in parts(p.intersection(A_),'Polygon')+parts(p.difference(A_),'Polygon'):o+=forada(q)
    return o
for p in CASES_:
    if p.intersects(BX):
        for q in forada(p):bl.append(q);bf.append(None)
TC=STRtree(bl);nc=len(bl)
for r in R('building'):
    g=G(r)
    if not g.intersects(BX):continue
    for p in parts(g.buffer(0),'Polygon'):
        if p.area<900 or sum(bl[i].intersection(p).area for i in TC.query(p))>.25*p.area:continue
        bl.append(p.simplify(5));bf.append(r.get('num_floors') or (round(r['height']/3.1) if r.get('height') else 0))
BD=teulades.dades(UTM(np.array(bl)));k_=[i for i in range(len(bl)) if i<nc or not BD[i][0]==BD[i][0] or BD[i][0]>1.8 or bf[i]]
bl=[bl[i] for i in k_];bh=[(*BD[i],bf[i]) for i in k_];print('edificis del plànol',nc,'i d’Overture',len(bl)-nc)
T=STRtree(bl);place={}
# Lloc dels circuits, fix des del primer mapa (angle, x, y): les partides i els records en depenen
CLOC={'cros': (-75, 5096, 1718), 'auto': (165, 21669, 5783)}
for k,(b,_,ent,w) in CI.items():
    bx=box(*b);cx,cy=(b[0]+b[2])/2,(b[1]+b[3])/2;ang,x,y=CLOC[k]
    m=lambda g:A.translate(A.rotate(g,ang,origin=(cx,cy)),x-cx,y-cy);place[k]=dict(ang=ang,cx=cx,cy=cy,x=x,y=y,q=m(bx),en=m(Point(ent)))
cz=unary_union([p['q'] for p in place.values()]);acc=[]
for k,p in place.items():
    e=min((e for e in ed if e['cl']!='s'),key=lambda e:e['g'].distance(p['en']));a=e['g'].interpolate(e['g'].project(p['en']));acc.append(LineString([a,p['en']]));print(k,'accés',round(acc[-1].length),e['n'])
ed=[e for e in ed if not(e['cl']=='s' and e['g'].intersects(cz))]
# ---------- Barreres: autopista i via del tren
roads=unary_union([e['g'].buffer(e['hw']+(4 if e['real'] else 10)) for e in ed]+[a.buffer(60) for a in acc]+[CALC.buffer(3)])
moto=unary_union([g.buffer(54) for g in mot]).intersection(BX);railu=unary_union([g.buffer(24) for g in rail]).buffer(20).buffer(-20).intersection(BX)
fx=unary_union([g.buffer(34) for g in foot+ped+track if any(g.intersects(q) for q in mot)]+[g.buffer(13) for g in foot+ped+track if any(g.intersects(q) for q in rail)]) # per la via només hi caben persones
clean=lambda g,a:unary_union([p for p in parts(g,'Polygon') if p.area>a])
mb=clean(moto.difference(roads).difference(fx),4000).simplify(4);rb=clean(railu.difference(roads).difference(fx),4000).simplify(3)
print('barreres',len(parts(mb,'Polygon')),len(parts(rb,'Polygon')))
# ---------- Llocs
PO={'casa':(2.323398,41.483149),'ferralla':(2.2983,41.4921),'comi':(2.3165,41.4825),
 'c1':(2.3043,41.4775),'c2':(2.3095,41.4783),'c3':(2.3158,41.4797),'c4':(2.3232,41.4811),'c5':(2.3088,41.4862),'c6':(2.3150,41.4836),'c7':(2.3236,41.4846),
 'g1':(2.3250,41.4817),'g2':(2.3148,41.4806),'g3':(2.3108,41.4783),'g4':(2.3196,41.4884),'g5':(2.2990,41.4915),'g6':(2.3315,41.4831),
 't1':(2.3184,41.4830),'t2':(2.3184,41.4814),'t3':(2.3199,41.4882),'t4':(2.3275,41.4831),'t5':(2.3125,41.4800),'t6':(2.2979,41.4882),'t7':(2.322459,41.480625),
 # Benzineres reals
 'b1':(2.3366,41.4839),'b2':(2.3337,41.4825),'b3':(2.3031,41.4840),'b4':(2.2977,41.4881)}
# On són al joc des del 25-12-2026: en refer el mapa es queden al mateix carrer i tan a prop com es pugui. Per moure'n un, canviar PO i treure'l d'aquí
ERA={'casa': ([18945, 11447], 'Carrer Josep Irla'), 'ferralla': ([2195, 3782], 'Camí del Mig'), 'comi': ([14237, 11765], 'Carrer de Josep Estrada'), 'c1': ([6205, 16488], 'Carrer de Josep Pla'), 'c2': ([9460, 15584], 'Passatge Torrent Umbert'), 'c3': ([14096, 14488], 'Carrer de Lluís Millet'), 'c4': ([18779, 13268], 'Carrer Sant Felip'), 'c5': ([9470, 8956], 'Carrer del Berguedà'), 'c6': ([13465, 10896], 'Carrer Montevideo'), 'c7': ([19157, 10176], 'Carrer de la Mare de Déu de Núria'), 'g1': ([19919, 12451], 'Carrer Santiago Rusiñol'), 'g2': ([13226, 14050], 'Carrer de Sant Miquel'), 'g3': ([10401, 15587], 'Carrer de Lluís Millet'), 'g4': ([16272, 6927], 'Carrer de la Indústria'), 'g5': ([2662, 3714], 'Camí del Mig'), 'g6': ([24298, 11350], 'Carrer Agricultura'), 't1': ([15799, 11657], "Carrer d'Itàlia"), 't2': ([16101, 13016], 'Carrer de Sant Miquel'), 't3': ([16531, 7146], 'Carrer de la Indústria'), 't4': ([21578, 11439], 'Carrer República Argentina'), 't5': ([11275, 14186], 'Carrer de Navarra'), 't6': ([2090, 7170], 'Carrer de Josep Maria Folch i Torres'), 't7': ([18321, 13694], 'Carrer del Pintor Miquel Villà'), 'b1': ([27574, 10837], 'Carrer de Ponent'), 'b2': ([25513, 12039], ''), 'b3': ([5129, 10803], ''), 'b4': ([1963, 7290], 'Carrer de Josep Maria Folch i Torres')}
# Tallers reals: el solar ha de donar al seu carrer
CAR={'casa':'Josep Irla','ferralla':'Camí del Mig','t1':'Itàlia','t2':'Sant Miquel','t3':'Indústria','t4':'Argentina','t5':'Navarra','t6':'Folch','t7':'Miquel Villà'}
# Llocs situats amb l'editor: mana la distància al punt, encara que calgui treure alguna casa
EXACTE={'casa','t7'}
allr=[(e['g'],e['hw']) for e in ed];RT=STRtree([g.buffer(h+8) for g,h in allr]);RG=[g.buffer(h+8) for g,h in allr];used=[];LL={}
obst=unary_union([moto.buffer(10),railu.buffer(10),cz,BX.boundary.buffer(40)]).union(sea)
for k,t in PO.items():
    tp=Point(ERA[k][0]) if k in ERA else Point(X(*t));be=None;CL=CALC.intersection(tp.buffer(1100));prepare(CL);hb,fo=(80,200) if k[0]=='b' else (54,186) if k=='t7' else (62,190) if k[0]=='g' or (k in CAR and k not in('ferralla','casa')) else (74,215) if k in('c1','c2','c3','c4','c5','c6','c7') else (85,230)
    for i,e in enumerate(ed):
        if e['cl'] not in(('r','t','l','p') if k[0]=='b' else ('r','t','l')) or e['g'].distance(tp)>(900 if k in ERA else 2200) or e['g'].length<130:continue
        if k in ERA and k[0]!='b' and e['n']!=ERA[k][1] and k not in CAR:continue
        if k in CAR and CAR[k] not in e['n']:continue
        L=e['g'].length;s=hb-10
        while s<L-hb+10:
            p=e['g'].interpolate(s);q=e['g'].interpolate(s+4);a=math.atan2(q.y-p.y,q.x-p.x)
            for sd in(1,-1):
                n=(-math.sin(a)*sd,math.cos(a)*sd);u=(math.cos(a),math.sin(a));P=lambda s,d:(p.x+u[0]*s+n[0]*d,p.y+u[1]*s+n[1]*d);h=e['hw']
                po=Polygon([P(-hb,h+9),P(hb,h+9),P(hb,h+fo),P(-hb,h+fo)])
                if any(RG[j].intersects(po) for j in RT.query(po) if j!=i) or po.intersects(obst) or any(po.intersects(z) for z in used):continue
                c=(sum(bl[j].intersection(po).area for j in T.query(po))+(0 if k[0]=='b' else 3)*(CL.intersection(po).area if CL.intersects(po) else 0))/(400 if k in EXACTE else 20)+(Point(P(0,h+72)).distance(tp)*3 if k in EXACTE else Point(P(0,h+72)).distance(tp) if k in ERA else p.distance(tp))
                if be is None or c<be[0]:be=(c,po,P(0,h+72),[P(5-hb,h-2),P(hb-5,h-2),P(hb-5,h+140),P(5-hb,h+140)],[P(-hb,h+142),P(hb,h+142),P(hb,h+fo),P(-hb,h+fo)],e['n'])
            s+=10 if k in EXACTE else 30
    used.append(be[1]);LL[k]=dict(z=be[2],lot=be[3],ed=be[4],n=be[5]);print(k,round(be[0]),be[5],'a',round(math.dist(be[2],(tp.x,tp.y))/8),'m')
# ---------- Edificis
ACCES=[LineString([l['z'],nearest_points(unary_union([e['g'] for e in ed if e['n']==l['n']]),Point(l['z']))[0]]).buffer(24,cap_style=2) for l in LL.values()] # del carrer a cada lloc, sense cap casa al mig
cut=unary_union([roads,*ACCES,mb.buffer(8),rb.buffer(8),cz]+used+[a.buffer(66) for a in acc])

prepare(cut);out=[]
CREUS=[] # color, alçada i teulada de cada edifici, en el mateix ordre que out
for g,(hm,fr,an,rgb,fl) in zip(bl,bh):
    a0=g.area
    if a0<440:continue
    if g.intersects(cut):g=g.difference(cut)
    g=g.intersection(land.buffer(-6)) if not land.contains(g) else g
    for p in parts(g,'Polygon'):
        if p.area<440 or p.buffer(-5).is_empty or p.area<.25*a0 and p.area<2500:continue
        q=p.simplify(3);q=Polygon(q.exterior) if q.geom_type=='Polygon' else None
        if q is None or not q.is_valid or q.area<400:continue
        h=hm if hm==hm and hm>2 else (fl or 2)*3
        h=min(40,max(2.4,h));n=max(1,min(12,round(h/3)));out.append((q,n));CREUS.append((h,1 if fr>.5 and q.area<60000 else 0,an,rgb))
print('edificis',len(out))
ub=unary_union([q.buffer(24) for q,_ in out]);pati=clean(ub,300000).buffer(-10)
# ---------- Voreres, jardins i murs del plànol
def rajoles(g,n=900): # un polígon enorme, a trossos: les operacions van molt més de pressa
    o=[]
    def f(q,x0,y0,x1,y1):
        if q.is_empty:return
        if shapely.get_num_coordinates(q)<160 or max(x1-x0,y1-y0)<n:o.extend(parts(q,'Polygon'));return
        if x1-x0>y1-y0:m=(x0+x1)/2;a,b=(x0,y0,m,y1),(m,y0,x1,y1)
        else:m=(y0+y1)/2;a,b=(x0,y0,x1,m),(x0,m,x1,y1)
        for k in(a,b):f(shapely.clip_by_rect(q,*k),*k)
    for q in parts(g,'Polygon'):f(q,*q.bounds)
    return np.array(o)
def menys(P,Q): # cada polígon de P sense els de Q
    t=STRtree(Q);o=[]
    for p in P:
        j=t.query(p,predicate='intersects');o.append(p.difference(unary_union(Q[j])) if len(j) else p)
    return o
CT_=rajoles(CALC)
CP=pickle.load(open('ct.pkl','rb'));ARC=shapely.area(CARES);GR=2*ARC/np.maximum(shapely.length(CARES),1);PR=shapely.point_on_surface(CARES)
prepare(CALC);prepare(AMBIT);enC=shapely.contains(CALC,PR);dinsA=shapely.contains(AMBIT,PR)
segm=lambda g:np.array([LineString(c[i:i+9]) for q in parts(g,'Polygon') for l in [q.exterior,*q.interiors] for c in [list(l.coords)] for i in range(0,len(c)-1,8)])
prop=np.zeros(len(CARES),bool);ip_=np.flatnonzero(dinsA&~ESED&(ARC<2e6));prop[ip_[STRtree(segm(CALC)).query(CARES[ip_],predicate='dwithin',distance=3)[0]]]=1
VF=dinsA&~ESED&~enC&prop&(GR<42)&(ARC>60)
# A cada costat de cada carrer hi ha vorera: la del plànol i, on no la dibuixa o és massa prima, una franja fins a la façana o el mur
_m=OBS[len(CASES_):];_m=_m[np.setdiff1d(np.arange(len(_m)),STRtree(shapely.buffer(CASES_,2)).query(_m,predicate='within')[0])];_o=np.concatenate([_m,[q for q,_ in out]]);_ot=STRtree(_o);FR=[]
_no=unary_union([e['g'].buffer(e['hw']+20) for e in ed if e['cl']=='p' or e['cl']=='s'])
for q in CT_:
    f=q.buffer(18).difference(CALC);j=_ot.query(f,predicate='intersects')
    if len(j):f=f.difference(shapely.union_all(shapely.buffer(_o[j],.5,quad_segs=1)))
    FR+=[p for p in parts(f,'Polygon') if p.area>40 and p.distance(q)<1]
_no=_no.difference(unary_union([e['g'].buffer(e['hw']+20) for e in ed if e['cl'] in'rtl']))
FR=[p for f in menys(FR,np.array(parts(_no,'Polygon'))) for p in parts(f,'Polygon')]
VOR=unary_union([shapely.union_all(CARES[VF],grid_size=.1),CALC0.buffer(1).intersection(CALC.buffer(34)).difference(CALC.buffer(.1)).difference(unary_union([Point(x,y).buffer(r+1) for x,y,r in ILLA]))]+FR+[e['g'].buffer(e['hw']+7) for e in ed if e['cl']=='p']).buffer(2).buffer(-2)
import escales
ESC=[];_cor=unary_union([e['g'].buffer(max(9,e['hw']-3)) for e in ed]);prepare(_cor);_nb=unary_union([q for q,_ in out]);prepare(_nb)
def posa(q): # q: extrems de cada graó, en unitats del joc
    f=escales.forma(q)
    if f.is_empty or f.area<120 or not land.contains(f.centroid) or f.intersects(cz) or f.intersection(_nb).area>.35*f.area:return
    if f.intersects(_cor): # només els graons que queden fora de la calçada
        b=[];c=[]
        for g in q:
            if _cor.intersects(LineString(g)):
                if len(c)>len(b):b=c
                c=[]
            else:c.append(g)
        b=max(b,c,key=len)
        if len(b)<3:return
        q=np.array(b);f=escales.forma(q)
    ESC.append((q,f))
for q,_ in escales.grups(CP[0]):posa(shapely.get_coordinates(vies.joc(shapely.linestrings(q))).reshape(-1,2,2))
_n=len(ESC);_t=STRtree([f for _,f in ESC])
for r in seg: # les d'OpenStreetMap que el plànol no dibuixa graó a graó
    if r['class']!='steps' or not G(r).intersects(BX):continue
    g=G(r)
    if g.length<14 or any(ESC[j][1].buffer(12).intersection(g).length>.25*g.length for j in _t.query(g,predicate='dwithin',distance=12)):continue
    q=[]
    for s in np.arange(1,g.length,4.5):
        p=g.interpolate(s);u=g.interpolate(min(g.length,s+3));v=g.interpolate(max(0,s-3));a=math.atan2(u.y-v.y,u.x-v.x);q.append(((p.x-math.sin(a)*10,p.y+math.cos(a)*10),(p.x+math.sin(a)*10,p.y-math.cos(a)*10)))
    if len(q)>2:posa(np.array(q))
_fp=unary_union(foot+ped);ESPU=[f.distance(_fp)<14 for _,f in ESC] # les que són de pas
print('escales',len(ESC),'d’OpenStreetMap',len(ESC)-_n,'de pas',sum(ESPU),'graons',sum(len(q) for q,_ in ESC))
VT_=np.array([q for p in menys(rajoles(VOR),CT_) for q in parts(p,'Polygon') if q.area>20]);VOR=clean(unary_union(VT_),150).simplify(2);VT_=rajoles(VOR);print('voreres',len(parts(VOR,'Polygon')))
PF=dinsA&~ESED&~enC&~VF&(ARC<2.2e6)
pati=clean(unary_union([shapely.union_all(CARES[PF],grid_size=.1).buffer(1.5),pati.difference(AMBIT)]),3000).simplify(3)
from scipy.ndimage import gaussian_filter,maximum_filter,uniform_filter
LZ=np.load('lidar.npz');AV=np.nan_to_num(LZ['v'],nan=0);AV[AV<0]=0
jg=lambda x,y:tuple(v[0] for v in shapely.get_coordinates(vies.joc(shapely.points([[x,y]]))).T)
# verd dels jardins: infraroig de l'ortofoto, a quadres de 2 m
ni=np.load('nir.npy').astype('i2');nv=(ni[...,0]-ni[...,1])/(ni[...,0]+ni[...,1]+1.);nv=nv.reshape(nv.shape[0]//4,4,-1,4).mean((1,3));nv=gaussian_filter(nv,.9)
print('ndvi',np.quantile(nv,[.05,.25,.5,.75,.95]).round(2));VERD=[]
from contourpy import contour_generator
nv=np.pad(nv,1,constant_values=-1);cg=contour_generator(441000+np.arange(-1,2001)*2+1.,4594500-np.arange(-1,1751)*2-1.,nv,fill_type='OuterOffset')
pv=[]
for pt,of in zip(*cg.filled(.13,9)):
    a_=[pt[i:j] for i,j in zip(of,of[1:])]
    if len(a_[0])>7:pv.append(Polygon(a_[0],[h for h in a_[1:] if len(h)>12]))
pv=vies.joc(np.array(pv));pv=pv[shapely.area(pv)>2000];pv=pv[shapely.intersects(pv,AMBIT)]
nov=np.array([q.buffer(3) for q in CT_]+[q.buffer(3) for q in VT_]+[q.buffer(5) for q,_ in out]+used);NT=STRtree(nov)
def neta(p):
    p=p.buffer(0);j=NT.query(p);return p.difference(unary_union(nov[j])).intersection(AMBIT) if len(j) else p
ve=[q for p in pv for q in parts(neta(p),'Polygon')]
VERD=[p.buffer(-5).buffer(5).simplify(5) for p in ve if p.area>2300];VERD=[q for p in VERD for q in parts(p,'Polygon') if q.area>1800]
print('jardins',len(VERD))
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
AR+=[('p',p) for p in VERD if p.geom_type=='Polygon']
strip=land.difference(railu.buffer(4))
low=[p for p in parts(strip,'Polygon') if p.distance(sea)<1 and p.area<BX.area*.12]
pc=Point(X(2.3126,41.4755));sorra=unary_union(low);portz=sorra.intersection(box(*X(2.3083,41.4795),*X(2.3165,41.4720)))
AR=[('s',p.simplify(6)) for p in parts(sorra,'Polygon')]+[('i',p.simplify(6)) for p in parts(portz,'Polygon')]+[a for a in AR if a[0]!='s']
pools=[]
nob=unary_union([q for q,_ in out]);prepare(nob)
for k,v in CP[0].items():
    if k[0]=='#00B2FF' and k[1]=='0.70866':
        for l in v:
            if len(l)>3 and math.dist(l[0],l[-1])<.1:
                p=vies.joc(np.array([Polygon(l)]))[0]
                if p.is_valid and 380<p.area<60000 and p.intersects(BX) and not p.intersects(cut):pools.append(p.simplify(3))
nob0=unary_union(pools);print('piscines del plànol',len(pools))
for r in R('water'):
    if AMBIT.contains(G(r).centroid) and r['class']=='swimming_pool':continue
    if r['class'] in('swimming_pool','pond','water') and G(r).intersects(BX):
        g=G(r)
        if g.geom_type=='Point':g=A.rotate(box(g.x-22,g.y-12,g.x+22,g.y+12),random.random()*180)
        if g.geom_type=='Polygon' and not g.intersects(cut) and not g.intersects(nob) and g.area>300:pools.append(g.simplify(3))
# ---------- Arbres: els del plànol, un per un; fora del poble, les capçades del LiDAR. Cada un amb la seva alçada
ENT=[f.buffer(5) for _,f in ESC]+[Polygon(l['lot']).buffer(26) for l in LL.values()]+[a.buffer(8) for a in ACCES] # entrades dels llocs, sense arbres ni fanals al mig
_pas=[] # per on passen les rodes no hi pot haver cap arbre
for e in ed:
    if e['cl']=='s' or e.get('tun'):continue
    c=0 if e['o'] else max(e['hw']/2-1,min(8.5,e['hw']-7.5));q=e['g'].buffer(c+15);_pas.append(q.difference(e['g'].buffer(c-15)) if c>18 else q)
noa=unary_union(_pas+ENT+[mb,rb,cz,nob.buffer(4),unary_union(pools)]+used+[a.buffer(70) for a in acc]);prepare(noa);tr=[];CA=CALC.buffer(3);prepare(CA);CAv=CALC.buffer(7).boundary;prepare(land)
tg={}
def arb(x,y,d,p=0,h=6):
    q=Point(x,y)
    if CA.contains(q): # arbre d'escocell dins de la calçada: a la vora
        if q.distance(CAv)>20:return
        q=nearest_points(CAv,q)[0];x,y=q.x,q.y
    if not(20<x<W-20 and 20<y<H-20) or noa.intersects(q) or not land.contains(q):return
    k=(int(x//40),int(y//40))
    if any((k[0]+i,k[1]+j) in tg and math.dist(tg[(k[0]+i,k[1]+j)],(x,y))<d for i in(-1,0,1) for j in(-1,0,1)):return
    tg[k]=(x,y);tr.append((round(x),round(y),p,h))
gl_=[p for p in CP[1] if p[0]=='Ø'];nt=0;am=maximum_filter(AV,5);cen=[]
gp_=np.array([p[4] for p in gl_]);i=0
while i<len(gl_)-4: # cada arbre són cinc signes al voltant del centre
    q=gp_[i:i+5]
    if np.ptp(q,0).max()>9:i+=1;continue
    cen.append(q.mean(0));i+=5
print('arbres al plànol',len(cen))
cj=shapely.get_coordinates(vies.joc(shapely.points(np.array(cen))))
alt=lambda x,y:float(am[min(3499,max(0,int(4594500-y))),min(3999,max(0,int(x-441000)))])
ca_=sorted(((alt(*u),*j) for u,j in zip(cen,cj)),reverse=True)
vora=CALC.buffer(26);prepare(vora);car=shapely.contains_xy(vora,cj[:,0],cj[:,1])
for h,x,y in sorted(ca_,key=lambda t:(not vora.contains(Point(t[1],t[2])),-t[0])):
    c=vora.contains(Point(x,y))
    if h<(2 if c else 3):continue
    arb(x,y,38 if c else 56,0,min(22,h if not c else min(h,7)))
n1=len(tr)
sv=gaussian_filter(AV,1.2);mx=(sv==maximum_filter(sv,9))&(sv>3);yy,xx=np.nonzero(mx);pj=shapely.get_coordinates(vies.joc(shapely.points(441000.5+xx,4594499.5-yy)));am_=AMBIT.buffer(-20);prepare(am_);dn=shapely.contains_xy(am_,pj[:,0],pj[:,1])
for i in np.argsort(-sv[yy,xx]):
    if not dn[i]:arb(*pj[i],72,0,min(22,float(AV[yy[i],xx[i]])))
print('arbres plànol',n1,'fora',len(tr)-n1)
sp=parts(sorra.difference(portz),'Polygon')
for p in sp:
    if p.area>2e5:
        l=p.exterior;s=0
        while s<l.length:
            q=l.interpolate(s)
            if q.distance(railu)<30:
                m=nearest_points(sea,q)[0];D=q.distance(m) or 1;arb(q.x+(m.x-q.x)/D*40,q.y+(m.y-q.y)/D*40,60,1,7)
            s+=190
print('arbres',len(tr),'zones',len(AR),'piscines',len(pools))
# ---------- Aparcaments
occ=unary_union([shapely.union_all(shapely.buffer(shapely.points([(x,y) for x,y,*_ in tr]),7))]+ENT+[nob,mb.buffer(4),rb.buffer(4)]+used+[a.buffer(66) for a in acc]);prepare(occ);PK=[];RB=[e['g'].buffer(e['hw']-2) for e in ed];RT=STRtree(RB);occ=unary_union([occ,land.boundary.buffer(22)]+[l.buffer(20) for l in RAM]+[Point(x,y).buffer(r+8) for x,y,r in ILLA]);prepare(occ)
for i,e in enumerate(ed):
    if e['cl'] not in('r','t','l') or e.get('rot') or e['n'].startswith(('Accés al Port','Passatge de Baixada')):continue
    L=e['g'].length;s=95;inn=(e['o'] and e['cl']!='t' and e['hw']>=22) or e['hw']>=32
    if not inn:continue # sense lloc a la calçada no s'hi aparca: la vorera és per a la gent
    while s<L-95:
        s+=66
        if random.random()<.52 or s>L-90:continue
        p=e['g'].interpolate(s-24);q=e['g'].interpolate(s+24);a=math.atan2(q.y-p.y,q.x-p.x);p=e['g'].interpolate(s)
        for sd in((1,) if inn else (1,-1)):
            d=e['hw']-14;x,y=p.x-math.sin(a)*sd*d,p.y+math.cos(a)*sd*d;b=a if sd>0 else a+math.pi
            r=A.rotate(box(x-34,y-14,x+34,y+14),math.degrees(a),origin=(x,y))
            if occ.intersects(r) or any(RB[j].intersects(r) for j in RT.query(r) if j!=i):continue
            PK.append((round(x),round(y),round(b*100)%628));break
print('places',len(PK))
# ---------- Fanals del plànol, encarats al carrer, i passos de vianants d'OSM
NB4=nob.buffer(4);prepare(NB4);nobT=[q for q,_ in out];nobQ=STRtree(nobT);FAN=[];eg=[e['g'] for e in ed if e['cl']!='s'];ET=STRtree(eg);nf=0;vf=[]
fj=shapely.get_coordinates(vies.joc(shapely.points(np.array([p[4] for p in CP[1] if p[0]=='+']))))
for x,y in fj:
    if not(20<x<W-20 and 20<y<H-20):continue
    q=Point(x,y);i=ET.nearest(q);e=eg[i];d=e.distance(q)
    if d>200 or any(abs(x-u)<50 and abs(y-v)<50 for u,v in vf[-60:]):continue
    if noa.intersects(q) and not NB4.intersects(q):continue
    p=nearest_points(e,q)[0]
    if CALC.contains(q):
        q=nearest_points(CAv,q)[0];x,y=q.x,q.y
    if nob.contains(q):q=nearest_points(nobT[int(nobQ.nearest(q))].exterior,q)[0];x,y=q.x+(p.x-q.x)/max(1,p.distance(q))*4,q.y+(p.y-q.y)/max(1,p.distance(q))*4
    vf.append((x,y));FAN+=[round(x),round(y),round(math.atan2(p.y-y,p.x-x)*100)]
nf=len(FAN)//3
for e in ed:
    if e['cl']=='s' or AMBIT.contains(e['g'].interpolate(.5,normalized=True)):continue
    s=90;k=0
    while s<e['g'].length-60:
        p=e['g'].interpolate(s);q=e['g'].interpolate(s+2);a=math.atan2(q.y-p.y,q.x-p.x);d=1 if k%2 else -1;FAN+=[round(p.x-math.sin(a)*(e['hw']+9)*d),round(p.y+math.cos(a)*(e['hw']+9)*d),round(((a-math.pi/2*d+math.pi)%(2*math.pi)-math.pi)*100)];s+=240;k+=1
print('fanals',nf,'i',len(FAN)//3-nf)
# 114 passos que no són a OpenStreetMap, trobats a l'ortofoto de 12,5 cm i mirats un per un (2026-12-26)
PASX=[(2.30959,41.49011),(2.31006,41.49115),(2.30963,41.48970),(2.29668,41.48859),(2.30961,41.48956),(2.30073,41.48199),(2.30223,41.47756),(2.32506,41.48654),(2.30995,41.49085),(2.29890,41.48735),(2.30023,41.48180),(2.30631,41.47881),(2.29818,41.48810),(2.32080,41.49499),(2.30029,41.48188),(2.29806,41.48819),(2.29963,41.48152),(2.30839,41.47900),(2.30151,41.48042),(2.31236,41.47699),(2.29600,41.48832),(2.30036,41.48181),(2.30127,41.48056),(2.31274,41.47979),(2.30639,41.47936),(2.31282,41.47976),(2.29544,41.49159),(2.31916,41.47995),(2.29954,41.48365),(2.31142,41.48294),(2.29985,41.48283),(2.29986,41.48303),(2.31701,41.47982),(2.31419,41.48331),(2.29610,41.48828),(2.31195,41.49320),(2.29631,41.48661),(2.31715,41.48298),(2.30965,41.48990),(2.30856,41.48305),(2.29742,41.49445),(2.31106,41.49225),(2.32538,41.48323),(2.31160,41.48263),(2.31331,41.48962),(2.30976,41.48644),(2.30668,41.48124),(2.32733,41.48249),(2.31117,41.49227),(2.29746,41.48890),(2.30066,41.48207),(2.29940,41.48600),(2.30896,41.48417),(2.29531,41.49400),(2.30079,41.48328),(2.30135,41.48247),(2.30228,41.48143),(2.29737,41.48056),(2.29846,41.48230),(2.29641,41.49326),(2.30986,41.48117),(2.29948,41.48157),(2.30416,41.47880),(2.32097,41.48865),(2.29897,41.48717),(2.30943,41.48160),(2.29531,41.48818),(2.31889,41.48584),(2.31032,41.48441),(2.31033,41.49108),(2.29545,41.48954),(2.30228,41.48152),(2.29875,41.48234),(2.32521,41.48518),(2.30117,41.48471),(2.29911,41.48116),(2.30096,41.48144),(2.29889,41.49446),(2.30009,41.48274),(2.31005,41.48332),(2.31306,41.49059),(2.33661,41.48348),(2.29736,41.49338),(2.32516,41.49299),(2.31007,41.49073),(2.29935,41.48484),(2.29720,41.49243),(2.32736,41.48256),(2.30640,41.48449),(2.29690,41.48957),(2.30945,41.48873),(2.29505,41.48875),(2.30012,41.48294),(2.30987,41.49064),(2.31164,41.49009),(2.30785,41.48795),(2.30381,41.48397),(2.31921,41.49464),(2.30972,41.48504),(2.29747,41.48066),(2.30391,41.48208),(2.30247,41.47969),(2.30106,41.48157),(2.32205,41.49271),(2.30467,41.48079),(2.30043,41.47574),(2.29539,41.49396),(2.31898,41.48070),(2.31323,41.48993),(2.30542,41.48431),(2.32642,41.48489),(2.31526,41.48277),(2.32035,41.48457),(2.31356,41.47727)]
PAS=[];ec=STRtree([e['g'] for e in ed]);vist=C.defaultdict(list)
def pas(i,q): # pas de vianants al tram i, al punt més proper a q
    e=ed[i];L=e['g'].length
    if e['cl']=='s' or e.get('rot') or L<44:return
    t=min(max(e['g'].project(q),18),L-18)
    if any(abs(t-u)<48 for u in vist[i]):return
    vist[i].append(t);PAS.extend([i,round(t)])
for r in R('infrastructure'): # els que hi ha situats a OpenStreetMap
    if r['class']!='crossing' or G(r).geom_type!='Point' or not G(r).intersects(BX):continue
    q=G(r);i=int(ec.nearest(q))
    if ed[i]['g'].distance(q)<60:pas(i,q)
for r in seg: # i els camins de vianants que travessen la calçada
    if r.get('subclass')!='crosswalk' or not G(r).intersects(BX):continue
    g=G(r)
    for i in ec.query(g,predicate='intersects'):pas(int(i),g.intersection(ed[int(i)]['g']).centroid)
for lo,la in PASX: # vistos a l'ortofoto de l'ICGC i que no surten a OpenStreetMap
    q=Point(X(lo,la));pas(int(ec.nearest(q)),q)
print('passos',len(PAS)//2)
# ---------- On no camina ningú: la banda de mar de la N-II, el mig de les calçades dobles, les rotondes i les trinxeres dels túnels
NOV=[];CAi=CALC.buffer(-3);prepare(CAi);RGB=[e['g'].buffer(e['hw']-3) for e in ed];RBT=STRtree(RGB);via_=unary_union(rail)
for i,e in enumerate(ed):
    m=0;L=e['g'].length;tn=e['n'] in('Accés al Port del Masnou','Passatge de Baixada al Port')
    for b,sd in((1,1),(2,-1)):
        k=n_=mar=0
        for s in np.arange(L*.12+4,L*.9,20):
            p=e['g'].interpolate(s);q=e['g'].interpolate(s+3);a=math.atan2(q.y-p.y,q.x-p.x);w=(e['hw']+4)*sd;z=Point(p.x-math.sin(a)*w,p.y+math.cos(a)*w);n_+=1
            k+=any(j!=i for j in RBT.query(z,predicate='within')) or e['real'] is not None and CAi.contains(z)
            if e['cl']=='p':mar+=z.distance(via_)<p.distance(via_)
        if tn or e.get('rot') or n_ and (k>.4*n_ or mar>.5*n_):m|=b
    if m:NOV+=[i,m]
for t in TUN:NOV+=[len(ed)+TUN.index(t),3]
print('trams sense gent a alguna banda',len(NOV)//2,'metres de N-II',round(sum(e['g'].length for e in ed if e['cl']=='p')/8))
# ---------- Tanques: espais entre cases on no hi entra cap cotxe (a peu, saltant la tanca)
# Zones que s'obren o es tanquen a l'editor: {'id','s':'oberta'|'tancada','p':[x0,y0,x1,y1,...]}. Amb 'w', p és una línia o un punt d'aquesta amplada. Si s'encavalquen, mana l'última
ZONES_COTXE=[]
def tanques():
    vies_=unary_union([e['g'].buffer(e['hw']+(8 if e['real'] else 24)) for e in ed]+[p.buffer(36) for p in ped]+[CALC.buffer(4),VOR.buffer(2)]).difference(unary_union([q for q,_ in out]));llis=unary_union(used).buffer(16)
    fix=unary_union([vies_,llis,mb.buffer(6),rb.buffer(6),cz.buffer(20)]+[a.buffer(90) for a in acc]+[Point(x,y).buffer(22) for x,y,_ in PK])
    ob={'plaza','pedestrian','parking','marina','industrial','commercial','retail','beach','park','pitch','playground','forest','scrub','farmland','vineyard','plant_nursery','allotments','cemetery'}
    lliure=unary_union([G(r).buffer(0) for r in lu+R('infrastructure') if r['class'] in ob and G(r).geom_type in('Polygon','MultiPolygon') and G(r).intersects(BX)]+low)
    B=unary_union([q for q,_ in out]);prepare(B);junt=B.buffer(90).buffer(-84);t=[]
    for m in parts(land.difference(vies_).difference(mb).difference(rb),'Polygon'):
        if not m.intersects(B):continue
        t.append(m if m.intersection(B).area>.16*m.area and m.area<2.5e6 else m.intersection(junt))
    t=unary_union(t).difference(lliure)
    for z in ZONES_COTXE:
        c=list(zip(z['p'][::2],z['p'][1::2]));g=(LineString(c) if len(c)>1 else Point(c[0])).buffer(z['w']/2) if z.get('w') else Polygon(c).buffer(0);t=t.difference(g) if z['s']=='oberta' else t.union(g)
    t=t.difference(fix).intersection(land.buffer(-20)).difference(unary_union([f.buffer(13) for f in foot]+[f.buffer(8) for (_,f),k in zip(ESC,ESPU) if k]))
    t=t.buffer(-9).buffer(9,join_style=2).simplify(5).difference(fix.buffer(-6))
    o=[]
    for p in parts(t,'Polygon'):
        if p.area<5000 or not p.intersects(B):continue
        o.append(orient(Polygon(p.exterior,[i for i in p.interiors if Polygon(i).area>20000 and Polygon(i).intersects(fix)]),1))
    return o
from shapely.geometry.polygon import orient
TANCA=tanques();
# Murs i tanques que es veuen: les partions de parcel·la del plànol que no són paret de cap casa
EDG=vies.joc(KR['ed']);EDG=EDG[shapely.length(EDG)>3];_a,_c=EDG,shapely.line_interpolate_point(EDG,.5,normalized=True)
_f=np.zeros(len(EDG),bool);_j=vies.joc(np.concatenate([KR['G'][k] for k in'pem']))
_f[STRtree(_j).query(_c,predicate='dwithin',distance=.4)[0]]=1
NB=nob.buffer(5);prepare(NB);PRV=shapely.union_all(CARES[PF],grid_size=.1).buffer(2);prepare(PRV);nou=unary_union([unary_union(used),cz,CALC]+[f.buffer(-1.5) for _,f in ESC]);prepare(nou)
_pb=unary_union([p.buffer(17) for p in pools]);prepare(_pb) # les vores de les piscines no són cap tanca
k_=_f&~shapely.contains(_pb,_c)&~shapely.contains(NB,_c)&shapely.intersects(PRV,_c)&shapely.contains(AMBIT,_c)&~shapely.intersects(nou,_c)
from shapely.ops import linemerge as lm_
MU=[l.simplify(4) for l in parts(lm_([l for l in EDG[k_]]),'LineString') if l.length>30 and not(l.is_ring and l.length<170)];print('murs',len(MU),'metres',round(sum(l.length for l in MU)/8))
# Fora del plànol (Alella i Teià) no hi ha límits dibuixats: la partió es posa a mig camí entre cada casa i les del costat
from scipy.spatial import Voronoi
def partions():
    fo=[];bb=[q for q,_ in out if not AMBIT.intersects(q)];ed_=shapely.get_parts(unary_union([q.buffer(5) for q in bb])) # cases tocant-se: un sol grup
    for m in parts(unary_union(TANCA).buffer(3).difference(AMBIT),'Polygon'):
        t=[q for q in ed_ if q.area>2200 and m.contains(q.representative_point())]
        if len(t)<2:continue
        pt=[];ow=[]
        for i,q in enumerate(t):
            c=shapely.get_coordinates(shapely.segmentize(q.exterior,14));pt+=c.tolist();ow+=[i]*len(c)
        _,u_=np.unique(np.round(pt,1),axis=0,return_index=True);pt=np.array(pt)[u_];ow=np.array(ow)[u_];V=Voronoi(pt);par_=C.defaultdict(list)
        for (p,q),(u,v) in zip(V.ridge_points,V.ridge_vertices):
            if ow[p]!=ow[q] and u>=0 and v>=0 and math.dist(V.vertices[u],V.vertices[v])>.01:par_[tuple(sorted((ow[p],ow[q])))].append(LineString([V.vertices[u],V.vertices[v]]))
        for (p,q),l in par_.items():
            if t[p].distance(t[q])>260:continue
            for s in parts(lm_(l),'LineString'):fo+=[k for k in parts(s.simplify(16).intersection(m).intersection(t[p].buffer(120)).difference(nobf_),'LineString') if k.length>40]
    return fo
nobf_=unary_union([q.buffer(4) for q,_ in out if not AMBIT.contains(q)]+[_pb]);_n=len(MU);MU+=partions();print('partions fora del plànol',len(MU)-_n)
# on la tanca que atura els cotxes no coincideix amb cap mur ni casa (i fora del plànol), se n'hi posa un
tap_=np.array([l.buffer(16) for l in MU]+[q.buffer(12) for q in nobT]+[p.buffer(20) for p in used]);afe=[]
tl_=np.array([LineString(c[i:i+7]) for p in TANCA for l in [p.exterior,*p.interiors] for c in [list(l.coords)] for i in range(0,len(c)-1,6)])
afe=[q for l in menys(tl_,tap_) for q in parts(l,'LineString') if q.length>14]
MU+=[l for l in parts(lm_(afe),'LineString') if l.length>50];print('murs amb els de tanca',len(MU))
print('tanques',len(TANCA),'part de terra %.2f'%(sum(p.area for p in TANCA)/land.area))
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
ed+=TUN;names=sorted({e['n'] for e in ed});ni={n:i for i,n in enumerate(names)}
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
# paleta de 32 colors de teulada
cr=np.array([c[3] for c in CREUS]);pal=cr[np.random.default_rng(3).choice(len(cr),32,replace=False)].copy()
for _ in range(25):
    q=((cr[:,None]-pal[None])**2).sum(2).argmin(1)
    for i in range(32):
        if (q==i).any():pal[i]=cr[q==i].mean(0)
# l'ortofoto surt molt clara: més contrast i saturació, perquè al sol del joc es vegin com són
for i in range(32):
    c=pal[i]/255;l=c.mean();c=l**1.75*.98+(c-l)*1.75*min(1,l*1.3);pal[i]=np.clip(c,.09,.95)*255
PAL=['#%02x%02x%02x'%tuple(int(v) for v in c) for c in pal];EDX=[v for (h,t,a,_),c in zip(CREUS,q) for v in (round(h*10),int(c)+(32 if t else 0),round((a%math.pi)*100))]
D=dict(W=W,H=H,noms=names,nus=[[round(x),round(y)] for x,y in NL],
 are=[[e['A'],e['B'],e['cl'],e['o'],e['hw'],ni[e['n']],fl(e['g'].coords,False)] for e in ed],
 terra=rings(land.simplify(5)),zones=[[t]+[fl(p.exterior.coords)]+[fl(i.coords) for i in p.interiors if Polygon(i).area>800] for t,p in AR],pati=rings(pati),
 auto=rings(mb),autol=lines(mot,60),autom=sorted([fl(g.simplify(3).coords,False) for g in mot if g.length>0],key=len)[-0:] and lines(chain(mot),3000),autob=rings(moto.simplify(4)),tren=rings(rb),trenl=lines(chain(rail),60),trenb=rings(railu.simplify(4)),
 edif=[[n]+fl(orient(q,1).exterior.coords) for q,n in out],edx=EDX,pal=PAL,calc=[r for q in rajoles(CALC.simplify(1.6)) for r in rings(q.buffer(.5,join_style=2))],vora=[fl(l.coords,False) for l in segm(CALC.simplify(1.6))],vor=[r for q in rajoles(VOR) for r in rings(q)],mur=[fl(l.coords,False) for l in MU],fan=FAN,pas=PAS,nov=NOV,illa=[round(v) for q in ILLA for v in q],tun=list(range(len(ed)-len(TUN),len(ed))),ram=[fl(l.coords,False) for l in RAM],pisc=[fl(p.exterior.coords) for p in pools],arb=[v for t in tr for v in t[:3]],arh=[round(t[3]*10) for t in tr],park=[v for t in PK for v in t],
 peu=tun,cami=lines(track,60),vian=lines(ped,30),
 llocs={k:dict(z=[round(v) for v in l['z']],lot=fl(l['lot']),ed=fl(orient(Polygon(l['ed']),1).exterior.coords),c=l['n']) for k,l in LL.items()},
 circ={k:dict(ang=p['ang'],cx=p['cx'],cy=p['cy'],x=p['x'],y=p['y'],q=fl(p['q'].exterior.coords),acc=fl(a.coords,False)) for (k,p),a in zip(place.items(),acc)},
 zcotxe=ZONES_COTXE,tanca=[[fl(p.exterior.coords)]+[fl(i.coords) for i in p.interiors] for p in TANCA],
 esc=[fl((q*4).reshape(-1,2),False) for q,_ in ESC],
 fites=[[n,*[round(v) for v in X(lo,la)]] for n,lo,la in[('Ajuntament',2.31913,41.47916),('Estació del Masnou',2.31085,41.47705),('Estació d’Ocata',2.31966,41.47885),('Port esportiu',2.3126,41.4757),('Església de Sant Pere',2.3164,41.4792),('Parc de Vallmora',2.3153,41.485),('Platja d’Ocata',2.3225,41.4788),('Polígon la Bòbila',2.3197,41.4886),('Parc del Llac',2.3038,41.4787)]])
s='// El Masnou. Dades © col·laboradors d’OpenStreetMap (ODbL), Overture Maps Foundation, IGN i Microsoft. Cartografia 1:1000, ortofoto i LiDAR © Institut Cartogràfic i Geològic de Catalunya (CC BY 4.0)\nconst MASNOU='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n'
open(sys.argv[1],'w').write(s);import gzip;print('KB',len(s)//1024,'comprimit',len(gzip.compress(s.encode()))//1024)
print({k:len(json.dumps(v))//1024 for k,v in D.items() if isinstance(v,(list,dict))})
