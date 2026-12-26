# Ponts de la C-32. Ús: python3 ponts.py mapa.js (després de placa.py; es pot repetir)
# Qui passa per sobre i qui per sota, dels nivells d'OpenStreetMap (Overture). Els carrers sempre són a cota 0: l'autopista s'aixeca damunt d'un tauler o s'enfonsa en una trinxera
# Escriu D['pont']: ter i tau (terra de la trinxera i tauler, polígons x,y,z), obe (forat que es retalla del terra), cob (gruix del pont del carrer, que fa ombra a la trinxera), par (murs de la trinxera), cor (cares del pont del carrer), bar (vores del tauler), est (estreps i pilars), lin (línies pintades), tan (tanca que es veu), cot (cota de cada línia d'autom)
import sys,json,math,numpy as np,shapely
from shapely.geometry import LineString,Point,Polygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
# x, y, mig llarg pla, cota, rumb (graus) de la calçada que canvia de cota; None = el tronc, que va amb el rumb de la C-32
LL=[(1171,8874,62,-42,None),(9760,7018,62,-42,None),(19361,5661,62,-42,None),(2510,7215,235,46,None),(17790,7325,265,46,None),(23560,3290,285,46,None),(5035,6030,150,46,55.6),(4384,5545,60,46,54)]
RAMPA=360;W=54
s=open(sys.argv[1]).read();D=json.loads(s[s.index('{'):s.rindex('}')+1]);cap=s[:s.index('{')]
dec=lambda q:np.cumsum(np.array(q,float).reshape(-1,2),0)
def fl(c,close=True):
    c=[(round(x),round(y)) for x,y in c];o=[c[0]]
    for q in c[1:]:
        if q!=o[-1]:o.append(q)
    if close and len(o)>1 and o[0]==o[-1]:o.pop()
    r=[*o[0]]
    for a,b in zip(o,o[1:]):r+=[b[0]-a[0],b[1]-a[1]]
    return r
parts=lambda g,t:[] if g.is_empty else [g] if g.geom_type==t else [p for q in getattr(g,'geoms',[]) for p in parts(q,t)]
pol=lambda r:Polygon(dec(r[0]),[dec(h) for h in r[1:]]).buffer(0)
if 'auto0' in D.get('pont',{}):D['auto']=D['pont']['auto0'] # tornar a passar-hi
auto0=D['auto']
L=[LineString(dec(q)) for q in D['autol']]
# a l'enllaç d'Alella, el ramal que passa per sobre i el que passa per sota es toquen al mateix punt: es refà cadascun d'una peça
N=Point(5154,6127);q=[l for l in L if min(N.distance(Point(l.coords[k])) for k in(0,-1))<3]
if len(q)==3:
    from shapely.ops import substring
    v=max(q,key=lambda l:Point(l.coords[0]).distance(Point(l.coords[-1]))<3);h=v.length/2;M2=[substring(v,0,h),substring(v,v.length,h)]
    def surt(l):l=l if N.distance(Point(l.coords[0]))<3 else LineString(l.coords[::-1]);b=l.interpolate(30);return l,math.atan2(b.y-l.coords[0][1],b.x-l.coords[0][0])
    L=[l for l in L if not any(l is m for m in q)]
    for l in q:
        if l is v:continue
        l,a=surt(l);m=min(M2,key=lambda m:abs(abs(math.remainder(surt(m)[1]-a,2*math.pi))-math.pi));L.append(LineString(list(surt(m)[0].coords)[::-1]+list(l.coords)[1:]))
tr=[any(l.distance(Point(x,y))<120 and h is None for x,y,_,_,h in LL) for l in L]
sm=lambda t:(lambda t:t*t*(3-2*t))(min(1,max(0,t)))
def rumb(l,s):
    p,q=l.interpolate(max(0,s-8)),l.interpolate(min(l.length,s+8));return math.atan2(q.y-p.y,q.x-p.x)
troncs=[l for l,t in zip(L,tr) if t]
ang=lambda a,b:abs(math.remainder(a-b,math.pi))
def cota(l): # funció de cota al llarg d'una línia
    f=[]
    for x,y,ex,h,q in LL:
        p=Point(x,y);t=l.project(p);d=l.distance(p)
        if d>170:continue
        if q is not None: # només el ramal que creua per sobre, pel seu rumb
            if ang(rumb(l,t),math.radians(q))>.35:continue
        else:
            # els ramals que van paral·lels al tronc no compten si acaben a prop
            if ang(rumb(l,t),rumb(min(troncs,key=lambda k:k.distance(p)),min(troncs,key=lambda k:k.distance(p)).project(p)))>.45:continue
        f.append((t,ex,h,min(RAMPA,max(1,t-ex-4)) if t-ex-4<RAMPA else RAMPA,min(RAMPA,max(1,l.length-t-ex-4)) if l.length-t-ex-4<RAMPA else RAMPA))
    def z(s):
        v=0
        for t,ex,h,ra,rb in f:
            d=s-t;q=h*sm(1-(abs(d)-ex)/(ra if d<0 else rb))
            if abs(q)>abs(v):v=q
        return v
    z.f=f;return z
Z=[cota(l) for l in L]
print('línies amb canvi de cota',[(i,round(L[i].length),[(round(a[0]),a[2]) for a in z.f]) for i,z in enumerate(Z) if z.f])
# carrers que creuen: hi passen la calçada i les voreres
moto=unary_union([pol(r) for r in D['autob']]);E=[(LineString(dec(e[6])),e[4]) for i,e in enumerate(D['are']) if i not in D['tun']]
cor=unary_union([g.buffer(h+17,cap_style=2) for g,h in E if g.intersects(moto) and any(g.distance(Point(x,y))<330 for x,y,_,_,q in LL if q is None)]).buffer(6,join_style=2).buffer(-6,join_style=2)
D['auto']=[[fl(p.exterior.coords)]+[fl(i.coords) for i in p.interiors] for r in auto0 for p in parts(pol(r).difference(cor),'Polygon') if p.area>250]
O=dict(ter=[],cob=[],tau=[],par=[],cor=[],bar=[],est=[],lin=[],tan=[],cot=[],auto0=auto0)
r1=lambda v:round(float(v),1)
OMB=cor.buffer(4,join_style=2);PAS=24;alt=[];cel=[] # polígons aixecats, per saber on no va la tanca de sempre
for i,(l,z) in enumerate(zip(L,Z)):
    if not z.f:continue
    lo=max(0,min(t-ex-ra for t,ex,_,ra,rb in z.f)-1);hi=min(l.length,max(t+ex+rb for t,ex,_,ra,rb in z.f)+1);n=max(2,int((hi-lo)/PAS));S=np.linspace(lo,hi,n+1);q=[]
    for s in S:
        p=l.interpolate(s);a=rumb(l,s);nx,ny=-math.sin(a),math.cos(a);w=[W,W];ob=[1,1]
        for j,m in enumerate(L): # fins a mig camí de la calçada del costat, si va igual de cota
            if j==i:continue
            for k,sd in enumerate((1,-1)):
                x=parts(LineString([(p.x+nx*sd*3,p.y+ny*sd*3),(p.x+nx*sd*112,p.y+ny*sd*112)]).intersection(m),'Point')
                if not x:continue
                d=min(p.distance(v) for v in x);t=m.project(min(x,key=p.distance))
                if ang(rumb(m,t),a)<.3 and abs(Z[j](t)-z(s))<12:w[k]=min(w[k],d/2);ob[k]=0
        q.append((p.x,p.y,nx,ny,w[0],w[1],z(s),ob[0],ob[1],s))
    lliure=cor if tr[i] else unary_union([cor]+[m.buffer(57,cap_style=2) for m in L if m is not l and l.crosses(m)])
    P=lambda c,d:(c[0]+c[2]*d,c[1]+c[3]*d)
    for a,b in zip(q,q[1:]):
        poc=abs(a[6])<.6 and abs(b[6])<.6 # on tot just comença, el fons queda amagat sota el terra i en tapa la junta
        if poc and a[6]+b[6]>=0:continue
        A,B,C_,D_=P(a,a[4]),P(b,b[4]),P(b,-b[5]),P(a,-a[5]);c=Polygon([A,B,C_,D_])
        if not c.is_valid:c=c.buffer(0)
        def cz(x,y): # cota d'un punt de la cel·la
            t=((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/max(1e-6,(b[0]-a[0])**2+(b[1]-a[1])**2);return a[6]+(b[6]-a[6])*min(1,max(0,t))-(.4 if poc else 0)
        if a[6]+b[6]<0:
            if not poc:cel.append(c)
            for g in parts(c.intersection(cor),'Polygon'):
                for h in parts(shapely.constrained_delaunay_triangles(g),'Polygon'):O['cob'].append([r1(v) for x,y in list(h.exterior.coords)[:-1] for v in(x,y,-6)])
            for f,z_ in((0,c.difference(OMB)),(1,c.intersection(OMB))):
              for g in parts(z_,'Polygon'):
                if g.area<.5:continue
                k=shapely.constrained_delaunay_triangles(g)
                for h in parts(k,'Polygon'):O['ter'].append([r1(v) for x,y in list(h.exterior.coords)[:-1] for v in(x,y,cz(x,y))]+[f])
        else:
            O['tau'].append([r1(v) for x,y in (A,B,C_,D_) for v in(x,y,cz(x,y))]);alt.append(c)
        for k,(u,v) in enumerate(((A,B),(C_,D_))):
            if not(a[7+k] and b[7+k]):continue
            g=LineString([u,v]);neg=a[6]+b[6]<0
            if neg:
                for h in parts(g.difference(cor),'LineString'):
                    (x0,y0),(x1,y1)=h.coords[0],h.coords[-1];O['par'].append([r1(e) for e in(x0,y0,cz(x0,y0),x1,y1,cz(x1,y1))])
            else:
                for f,z_ in((1,g.intersection(lliure)),(0,g.difference(lliure))):
                    for h in parts(z_,'LineString'):
                        if h.length>.5:(x0,y0),(x1,y1)=h.coords[0],h.coords[-1];O['bar'].append([r1(e) for e in(x0,y0,cz(x0,y0),x1,y1,cz(x1,y1))]+[f])
    # línies pintades: la del mig de cada calçada, discontínua
    for s in np.arange(lo,hi-34,64):
        u,v=l.interpolate(s),l.interpolate(s+34)
        if max(abs(z(s)),abs(z(s+34)))>.6:O['lin'].append([r1(e) for e in(u.x,u.y,z(s),v.x,v.y,z(s+34))])
    # estreps sota el tauler, a cada costat del carrer, i pilars entremig
alt=unary_union(alt).buffer(1);tr_=unary_union([q for q in cel]).buffer(1.5)
ZT=[(Polygon(np.array(t).reshape(-1,3)[:,:2]),np.array(t).reshape(-1,3)) for t in O['tau']];TT=STRtree([p for p,_ in ZT])
def zt(x,y):
    j=TT.nearest(Point(x,y));v=ZT[j][1];w=1/(np.hypot(v[:,0]-x,v[:,1]-y)+.5)**2;return float((v[:,2]*w).sum()/w.sum())
bd=cor.boundary
for g in parts(bd.intersection(alt),'LineString')+[]:
    c=list(shapely.segmentize(g,40).coords)
    for u,v in zip(c,c[1:]):
        h=min(zt(*u),zt(*v))-7
        if h>5:O['est'].append([r1(e) for e in(*u,*v,h)])
for g in parts(bd.intersection(tr_),'LineString'):
    c=list(g.coords)
    for u,v in zip(c,c[1:]):O['cor'].append([r1(e) for e in(*u,*v)])
O['obe']=[[fl(p.exterior.coords)]+[fl(i.coords) for i in p.interiors] for p in parts(tr_.buffer(-1.5).difference(cor),'Polygon')]
for r in D['auto']:
    for q in r:
        b=LineString(np.vstack([dec(q),dec(q)[:1]]))
        for g in parts(b.difference(alt),'LineString'):
            if g.length>3:O['tan'].append(fl(g.coords,False))
# cotes per al trànsit de l'autopista, cada 40 unitats
for q in D['autom']:
    l=LineString(dec(q));c=[]
    for s in np.arange(0,l.length+40,40):
        p=l.interpolate(min(s,l.length));j=min(range(len(L)),key=lambda j:L[j].distance(p)+(0 if ang(rumb(L[j],L[j].project(p)),rumb(l,min(s,l.length)))<.3 else 50));c.append(r1(Z[j](L[j].project(p)) if L[j].distance(p)<12 else 0))
    O['cot'].append(c)
D['pont']=O
# cap arbre, fanal ni tanca al mig de l'autopista, ni llums que travessin el tauler
M_=moto.buffer(4).union(alt.buffer(20));shapely.prepare(M_)
a=np.array(D['arb']).reshape(-1,3);k=~shapely.contains_xy(M_,a[:,0],a[:,1]);D['arb']=a[k].ravel().tolist();D['arh']=[h for h,v in zip(D['arh'],k) if v]
f=np.array(D['fan']).reshape(-1,3);kf=~shapely.contains_xy(M_,f[:,0],f[:,1]);D['fan']=f[kf].ravel().tolist()
M_=moto.buffer(4);n=len(D['mur']);D['mur']=[fl(g.coords,False) for q in D['mur'] for l in [LineString(dec(q))] for g in ([l] if not l.intersects(M_) else parts(l.difference(M_),'LineString')) if g.length>8]
# els camins que passen per sota de l'autopista no es pinten damunt seu
for c in('peu','cami','vian'):D[c]=[fl(g.coords,False) for q in D[c] for l in [LineString(dec(q))] for g in ([l] if not l.intersects(moto) else parts(l.difference(moto),'LineString')) if g.length>12]
print({k:len(v) for k,v in O.items()},'arbres',int((~k).sum()),'fanals',int((~kf).sum()),'KB',len(json.dumps(O))//1024)
open(sys.argv[1],'w').write(cap+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n')
