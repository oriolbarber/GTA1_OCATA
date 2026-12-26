# Els dos accessos al port del Masnou, tots dos per sota la via: el túnel llarg del carrer Sant Felip al passeig Marítim i el de la BP5002, de la rotonda del carrer Figueres a la del port. Tots dos són de doble sentit, separats per columnes.
# Boques i rampes llegides del model d'elevacions LiDAR (1 m) i de l'ortofoto de l'ICGC; el recorregut subterrani del llarg és recte de boca a boca
import math,heapq
from shapely.geometry import LineString,Point
from shapely.ops import substring
def fes(ed,NL,X,carrerSF):
    P=lambda *l:[X(*q) for q in l]
    nus=lambda p,ok:min((n for e in ed if ok(e) for n in(e['A'],e['B'])),key=lambda n:math.dist(NL[n],p))
    nou=lambda p:(NL.append(tuple(p)),len(NL)-1)[1]
    tram=lambda pts,A,B,hw,o,n:dict(g=LineString([NL[A],*pts,NL[B]]).simplify(1),A=A,B=B,a='t%d'%A,b='t%d'%B,hw=hw,cl='t',o=o,n=n,real=hw,par=False)
    TUN=[];RAM=[]
    def murs(g,hw,talla0,talla1):
        g=substring(g,talla0,g.length-talla1)
        for s in(1,-1):
            q=g.offset_curve(s*(hw+5))
            if not q.is_empty:RAM.append(q.simplify(2) if q.geom_type=='LineString' else max(q.geoms,key=lambda k:k.length))
    # --- Oest: BP5002. Dos ramals fins a la rotonda de Figueres, trinxera entre murs, túnel sota la N-II i la via, i rampa fins a la rotonda del port
    w=[e for e in ed if e.get('tun')];ba=next(e for e in w if NL[e['A']][0]<NL[e['B']][0]);pu=next(e for e in w if e is not ba);ed=[e for e in ed if not e.get('tun')]
    g=ba['c0'];h=pu['c0'];L=g.length;s=0
    while s<L*.4 and g.interpolate(s).distance(h)>14:s+=8
    n='Accés al Port del Masnou';hw=36;a0,b0=L*.4718,L*.8718;p=lambda s:g.interpolate(s).coords[0];tros=lambda a,b:[q for q in substring(g,a,b).coords[1:-1]]
    F=lambda x,y:(2.3071+(x-500)*.11/83400,41.47695-(y-500)*.11/111320) # punts llegits al plànol 1:1000 (murs de la trinxera)
    J,Aw,Bw=nou(X(*F(392,406))),nou(X(*F(803,731))),nou(p(b0))
    ed+=[tram(P(F(225,285),F(310,345)),ba['A'],J,28,1,n),tram(P(F(330,335),F(230,235)),J,pu['B'],28,1,n)]
    r1=tram([],J,Aw,hw,0,n);r2=tram(tros(b0,L),Bw,ba['B'],hw,0,n);ed+=[r1,r2];TUN.append(tram([],Aw,Bw,40,0,n));RAM+=[LineString(P(F(310,285),F(835,690))),LineString(P(F(300,391),F(770,770)))];murs(r2['g'],hw,0,70)
    for e in ed: # els carrers de dalt, tocant al mur de la trinxera
        if e['n']!=n and e['cl']!='s':
            k=min(e['g'].distance(l) for l in RAM[:2])
            if k<e['hw']+5:e['hw']=max(26,int(k-5));e['real']=e['hw']
    # --- Est: passatge de Baixada al Port
    n='Passatge de Baixada al Port';hw=36;es=lambda e:e['n']==n
    ed=[e for e in ed if not(es(e) and e['g'].length<90)]
    O=nus(X(2.31956,41.48),lambda e:e['n']==carrerSF);M=nus(X(2.31961,41.47886),lambda e:e['n']=='Passeig Marítim')
    A_=nou(X(2.319587,41.479925));K=lambda x,y:(2.31995+(x-450)/12.5/83400,41.47895-(y-450)/12.5/111320)
    B_=nou(X(*K(512,452)));r=tram(P(K(500,495),K(474,540),K(430,580),K(375,606),K(310,622),K(230,634)),B_,M,hw,0,n)
    ed+=[tram([],O,A_,hw,0,n),r];TUN.append(tram(P((2.31976,41.47959),(2.31993,41.47918)),A_,B_,40,0,n));murs(r['g'],hw,0,60)
    # --- Port: el camí de la rotonda al passeig Marítim passa a ser carrer de debò (trànsit, rutes i policia)
    c=Point(X(2.30849,41.47609));rot=[e for e in ed if e['cl']=='s' and e['g'].distance(c)<70 and e['g'].length<130 and e['g'].centroid.distance(c)<70]
    ad={}
    for e in ed:
        if e['cl']=='s':ad.setdefault(e['A'],[]).append((e,e['B']));ad.setdefault(e['B'],[]).append((e,e['A']))
    s0=ba['B'];t=nus(X(2.31667,41.47802),lambda e:e['n']=='Passeig Marítim' or e['cl']=='r');D={s0:0};pre={};q=[(0,s0)]
    while q:
        d,u=heapq.heappop(q)
        if d>D[u]:continue
        for e,v in ad.get(u,()):
            if d+e['g'].length<D.get(v,1e9):D[v]=d+e['g'].length;pre[v]=(u,e);heapq.heappush(q,(D[v],v))
    fi=min((k for k in D if any(k in(e['A'],e['B']) and e['cl']=='r' for e in ed)),key=lambda k:D[k]);cam=[];u=fi
    while u!=s0:u,e=pre[u];cam.append(e)
    for e in {id(e):e for e in rot+cam}.values():
        e['cl']='r';e['n']='Passeig del Port Esportiu';e['hw']=32 if e not in rot else 30
    for e in rot: # la rotonda, en sentit contrari a les agulles del rellotge
        p0,p1=e['g'].coords[0],e['g'].coords[-1];e['o']=1
        if (p0[0]-c.x)*(p1[1]-c.y)-(p0[1]-c.y)*(p1[0]-c.x)>0:e['g']=LineString(list(e['g'].coords)[::-1]);e['A'],e['B']=e['B'],e['A']
    print('port: rotonda',len(rot),'camí',len(cam),'túnels (m)',[round(t['g'].length/8) for t in TUN])
    return ed,NL,TUN,RAM

def rotondes(ed):
    """Rotondes: anells petits i ben rodons. Passen a ser de sentit únic (contrari a les agulles del rellotge), amb la calçada estreta i una illa al mig. Torna [x,y,radi de l'illa]"""
    from shapely.ops import polygonize,unary_union
    o=[]
    for p in polygonize(unary_union([e['g'] for e in ed])):
        if p.area>85000 or 12.566*p.area/p.length**2<.9:continue
        c=p.centroid;R=math.sqrt(p.area/math.pi)
        if R<30:continue
        q=p.buffer(5);hw=round(max(26,min(38,R*.4)));L=[e for e in ed if q.contains(e['g']) and e['g'].length>1.2*R*0+8]
        for e in L:
            C=list(e['g'].coords);w=sum((a[0]-c.x)*(b[1]-c.y)-(a[1]-c.y)*(b[0]-c.x) for a,b in zip(C,C[1:]))
            if w>0:e['g']=LineString(C[::-1]);e['A'],e['B']=e['B'],e['A'];e['a'],e['b']=e['b'],e['a']
            e['o']=1;e['hw']=hw;e['real']=hw;e['rot']=1
        o.append((c.x,c.y,max(10,R-hw)))
    return o
