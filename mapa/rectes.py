# Carrers rectes: els trams que segueixen el mateix carrer s'ajusten junts a poques línies rectes amb corbes suaus, i amb una sola amplada
import math,collections as C,numpy as np,shapely
from shapely.geometry import LineString,Point
from shapely.ops import polygonize,unary_union,substring
PES={'p':0,'t':1,'r':2,'l':3,'s':4}
def anells(ed): # rotondes: no es toquen
    r=set()
    for p in polygonize(unary_union([e['g'] for e in ed])):
        if p.area<85000 and p.area>2800 and 12.566*p.area/p.length**2>.86:
            q=p.buffer(5);r|={i for i,e in enumerate(ed) if q.contains(e['g'])}
    return r
def cadenes(ed,fix):
    """llistes de (tram, sentit) que continuen dret"""
    ad=C.defaultdict(list)
    for i,e in enumerate(ed):
        if i in fix:continue
        c=np.array(e['g'].coords)
        for n,k in((e['A'],0),(e['B'],-1)):
            p=c[k];q=np.array(e['g'].interpolate(min(40,e['g'].length*.6) if k==0 else max(e['g'].length-40,e['g'].length*.4)).coords[0]);d=q-p;ad[n].append((i,k,d/max(1e-6,np.hypot(*d))))
    pa={}
    for n,l in ad.items():
        o=[]
        for a in range(len(l)):
            for b in range(a):
                i,ki,u=l[a];j,kj,v=l[b]
                if i==j:continue
                co=-float(u@v);e,f=ed[i],ed[j];mateix=e['n'] and e['n']==f['n']
                if e['o'] and f['o'] and ki==kj:continue
                if co>(.75 if mateix else .93) and abs(PES[e['cl']]-PES[f['cl']])<3:o.append((co+(.15 if mateix else 0)+(.05 if e['cl']==f['cl'] else 0),(i,ki),(j,kj)))
        us=set()
        for _,a,b in sorted(o,reverse=True):
            if a in us or b in us:continue
            us|={a,b};pa[a]=b;pa[b]=a
    vist=set();o=[]
    for i,e in enumerate(ed):
        if i in fix or i in vist:continue
        def segueix(i,k): # surt pel cap k del tram i
            l=[]
            while (i,k) in pa:
                j,kj=pa[(i,k)]
                if j in vist:break
                vist.add(j);l.append((j,1 if kj==0 else -1));i,k=j,-1 if kj==0 else 0
            return l
        vist.add(i);b=segueix(i,-1);a=segueix(i,0);o.append([(j,-s) for j,s in reversed(a)]+[(i,1)]+b)
    return o
def ajusta(P,tol):
    """línia trencada de mínims quadrats amb pocs vèrtexs"""
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]
    k=np.asarray(LineString(P).simplify(tol).coords);T=shapely.STRtree(shapely.points(P));ks=sorted({int(T.nearest(Point(q))) for q in k}|{0,len(P)-1});x=s[ks]
    if len(x)<2 or s[-1]<1:return P[[0,-1]]
    # vèrtexs massa junts: el del mig
    y=[x[0]]
    for v in x[1:-1]:
        if v-y[-1]>30 and x[-1]-v>30:y.append(v)
    x=np.array(y+[x[-1]])
    B=np.stack([np.interp(s,x,np.eye(len(x))[i]) for i in range(len(x))],1);w=np.ones(len(s));w[[0,-1]]=6
    M=B.T@(B*w[:,None])+np.eye(len(x))*.02;V=B.T@(P*w[:,None])+.02*np.stack([np.interp(x,s,P[:,0]),np.interp(x,s,P[:,1])],1);return np.linalg.solve(M,V)
def arrodoneix(Q):
    o=[Q[0]]
    for a,b,c in zip(Q,Q[1:],Q[2:]):
        u,v=a-b,c-b;lu,lv=np.hypot(*u),np.hypot(*v)
        if min(lu,lv)<1e-6:continue
        ang=math.acos(max(-1,min(1,-(u@v)/lu/lv)));t=min(.45*lu,.45*lv,140 if ang<.5 else 80 if ang<.9 else 45)
        p,q=b+u/lu*t,b+v/lv*t;n=max(1,int(ang/.09))
        for i in range(n+1):k=i/n;o.append(p*(1-k)**2+b*2*k*(1-k)+q*k*k)
    o.append(Q[-1]);return np.array(o)
def dens(e,s,pas=10):
    g=e['g'];n=max(2,int(g.length/pas)+1);p=shapely.get_coordinates(shapely.line_interpolate_point(g,np.linspace(0,g.length,n)));return p if s>0 else p[::-1]
def rectifica(ed,NL,tol=7):
    fix=anells(ed)|{i for i,e in enumerate(ed) if e.get('tun') or e['A']==e['B']};NL=[np.array(p[:2],float) for p in NL];fets={ed[i][k] for i in fix for k in'AB'};ca=cadenes(ed,fix);print('cadenes',len(ca),'trams fixos',len(fix))
    ca.sort(key=lambda c:(min(PES[ed[i]['cl']] for i,_ in c),-sum(ed[i]['g'].length for i,_ in c)));des=[];LN={};mou=set()
    for c in ca:
        P=[];N=[]
        for i,s in c:
            e=ed[i];p=dens(e,s);N.append(e['A'] if s>0 else e['B']);P.append(p if not P else p[1:])
        N.append(ed[c[-1][0]]['B' if c[-1][1]>0 else 'A']);P=np.concatenate(P)
        Q=ajusta(P,tol if ed[c[0][0]]['cl']!='s' else 5)
        for k in(0,-1): # els caps van on ja hi ha un carrer més important
            if N[k] in fets:
                b=NL[N[k]];a=Q[1 if k==0 else -2];main=LN.get(N[k]);p=None
                if main is not None: # on la recta toca de debò l'altre carrer
                    d=Q[k]-a;l=np.hypot(*d);r=LineString([a,a+d*(1+70/max(l,1))]).intersection(main.intersection(Point(b).buffer(45)))
                    if not r.is_empty:
                        z=min((g for g in getattr(r,'geoms',[r])),key=lambda g:g.distance(Point(b)));p=np.array(z.coords[0])
                        if N[k] in mou:NL[N[k]]=p # només si cap altre carrer no hi arriba
                        else:p=None
                Q[k]=NL[N[k]]
        L=LineString(arrodoneix(Q));mig=set(N[1:-1])
        for n in N[1:-1]:
            if n in fets:
                b=Point(NL[n]);m=LN.get(n);q=None
                if m is not None:
                    r=L.intersection(m.intersection(b.buffer(50)))
                    if not r.is_empty:z=min((g for g in getattr(r,'geoms',[r])),key=lambda g:g.distance(b));q=np.array(z.coords[0])
                if q is not None and n in mou:NL[n]=q
                else: # punt obligat: el carrer s'hi acosta de mica en mica
                    s0=L.project(b);d=NL[n]-np.array(L.interpolate(s0).coords[0])
                    if np.hypot(*d)>.3:
                        S=np.unique(np.r_[[L.project(Point(z)) for z in L.coords],np.arange(max(0,s0-160),min(L.length,s0+160),12),s0]);X=shapely.get_coordinates(shapely.line_interpolate_point(L,S));w=np.clip(1-abs(S-s0)/160,0,1);w=w*w*(3-2*w);w[S<1e-6]=0;w[S>L.length-1e-6]=0;L=LineString(X+w[:,None]*d)
            else:
                NL[n]=np.array(L.interpolate(L.project(Point(NL[n]))).coords[0])
        for n in N[1:-1]:
            if n in fets:mou.discard(n)
            else:mou.add(n);LN[n]=L
        for k in(0,-1):
            if N[k] not in fets:NL[N[k]]=np.array(Q[k]);mou.discard(N[k])
            else:mou.discard(N[k])
        fets|=set(N);des.append((c,N,L))
    d=[];mx=0
    for c,N,L in des:
        S=[L.project(Point(NL[n])) for n in N];S[0],S[-1]=0,L.length
        for (i,s),a,b,n0,n1 in zip(c,S,S[1:],N,N[1:]):
            e=ed[i];g0=e['g']
            q=np.array(substring(L,a,b).coords) if b-a>2 else np.array([NL[n0],NL[n1]]);q[0],q[-1]=NL[n0],NL[n1]
            if s<0:q=q[::-1]
            g=LineString(q).simplify(.7);h=g.hausdorff_distance(g0);d.append(h)
            if h>45:g=g0;q=np.array(g.coords);q[0],q[-1]=NL[e['A']],NL[e['B']];g=LineString(q);mx+=1
            e['g']=g;e['cad']=id(c)
    for i in fix:
        e=ed[i];q=np.array(e['g'].coords);q[0],q[-1]=NL[e['A']],NL[e['B']];e['g']=LineString(q)
    print('desplaçament (m): mitjana %.2f p95 %.2f'%(np.mean(d)/8,np.quantile(d,.95)/8),'deixats com eren',mx)
    rectifica.ca=[[ed[i] for i,_ in c] for c in ca]
    return ed,[tuple(p) for p in NL]
def amples(dif=9):
    """una sola amplada a tots els trams seguits que ja s'assemblen"""
    k=0
    for c in rectifica.ca:
        g=[]
        def tanca():
            nonlocal k
            if len(g)<2:return
            h=np.array([e['hw'] for e in g]);w=np.array([e['g'].length*(1 if e.get('real') else .4) for e in g]);o=np.argsort(h);m=int(h[o][np.searchsorted(np.cumsum(w[o]),.3*w.sum())])
            for e in g:
                k+=e['hw']!=m;e['hw']=m
        for e in c:
            if g and (e['cl']!=g[0]['cl'] or e['o']!=g[0]['o'] or e.get('rot') or max([e['hw']]+[f['hw'] for f in g])-min([e['hw']]+[f['hw'] for f in g])>dif):tanca();g=[]
            g.append(e)
        tanca()
    print('trams amb l’amplada igualada',k)
def centra(ed,obst,vmin):
    """desplaça cap al mig els trams que tenen la façana massa a prop d'una banda i lloc de sobres a l'altra"""
    import vies
    vies.fites([e for e in ed if not e.get('tun')],obst);k=0
    for e in ed:
        q=e.get('cos')
        if not q or e['cl']=='p' or e.get('tun') or min(q)>=e['hw']+vmin:continue
        d=(q[0]-q[1])/2
        if abs(d)<1.5:continue
        d=max(-12,min(12,d));P=dens(e,1);D=np.gradient(P,axis=0);D/=np.maximum(np.hypot(*D.T),1e-6)[:,None];e['g']=LineString(P+np.stack([-D[:,1],D[:,0]],1)*d);k+=1
    print('trams centrats',k)
