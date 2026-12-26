# Calçada real: de les cares del plànol que trepitgen els eixos dels carrers. Unitats del joc (8 per metre)
import pickle,math,numpy as np,shapely
from shapely import STRtree
from shapely.geometry import LineString,Point,Polygon
from shapely.ops import unary_union
from pyproj import Transformer
LON,LAT,E=2.2950,41.4960,8;K=111320*math.cos(math.radians(41.48))
_tr=Transformer.from_crs(25831,4326,always_xy=True)
def joc(g):
    def f(a):
        lo,la=_tr.transform(a[:,0],a[:,1]);return np.stack([(lo-LON)*K*E,(LAT-la)*111320*E],1)
    return shapely.transform(g,f)
# mínims perquè hi passi un cotxe de mida real (uns 16 d'ample): els carrers estrets ho són de debò, i així hi caben les voreres
MIN={'p':42,'t':30,'r':23,'l':20,'s':20};MINO={'p':36,'t':25,'r':19,'l':18,'s':18};MAX={'p':80,'t':64,'r':56,'l':44,'s':44}
def calcada(ed,dins,cares):
    """ed: trams {g,cl,o}. Torna la calçada del plànol, i recol·loca cada tram al mig de la seva calçada, amb la seva amplada"""
    F,B=cares;T=STRtree(F);A=shapely.area(F)
    cnt=np.zeros(len(F));
    for e in ed:
        L=e['g'].length;p=shapely.line_interpolate_point(e['g'],np.arange(8,max(L-8,9),16));a,b=T.query(p,predicate='within')
        for j in b:cnt[j]+=1
    ok=(cnt>=1)&~B&((cnt*16*30>.12*A)|(cnt>400))
    buf=unary_union([e['g'].buffer(110 if e['cl'] in'pt' else 84) for e in ed])
    C=shapely.union_all(F[ok],grid_size=.1).buffer(1.2).buffer(-1.2).intersection(buf)
    C=unary_union([p for p in shapely.get_parts(C) if p.geom_type=='Polygon' and p.area>4000])
    bd=C.boundary;shapely.prepare(C);shapely.prepare(bd)
    segs=np.array([LineString(q) for l in shapely.get_parts(bd) for q in zip(l.coords,l.coords[1:])]);S=STRtree(segs)
    for e in ed:
        g=e['g'];L=g.length;n=max(2,int(L//24)+1);t=np.linspace(0,L,n+1);P=shapely.get_coordinates(shapely.line_interpolate_point(g,t));Dd=np.gradient(P,axis=0);Dd/=np.maximum(np.hypot(*Dd.T),1e-6)[:,None];N=np.stack([-Dd[:,1],Dd[:,0]],1)
        dl=[];alt=[o['g'] for o in ed if o is not e and o['cl']!='s' and o['A']!=e['A'] and o['g'].distance(g)<110 and o['B']!=e['B']] if e['o'] else [];n_p=0;n_q=0
        for i in range(n+1):
            if not C.contains(Point(P[i])):dl.append((np.nan,np.nan));continue
            r=[]
            for s in(1,-1):
                q=LineString([P[i],P[i]+N[i]*s*120]);j=S.query(q,predicate='intersects');r.append(min((Point(P[i]).distance(q.intersection(segs[k])) for k in j),default=np.nan))
            n_q+=1
            if e['o'] and all(np.isfinite(r)) and alt:
                q=LineString([P[i]+N[i]*r[0],P[i]-N[i]*r[1]])
                if any(q.intersects(a) for a in alt):n_p+=1;r=[np.nan,np.nan]
            dl.append(tuple(r))
        e['P']=P;e['N']=N;e['t']=t;e['lr']=np.array(dl);e['par']=n_p>.35*max(1,n_q)
    return C
def ample(ed,nus):
    """amplada i desplaçament de cada tram"""
    for e in ed:
        lr=e['lr'].copy();lr[(lr.sum(1)>(200 if e['cl']=='p' else 140))]=np.nan;k=slice(1,-1) if len(lr)>4 else slice(None);w=lr[k].sum(1)/2
        w=w[~np.isnan(w)] if not e['par'] else w[:0];mn=(MINO if e['o'] else MIN)[e['cl']]
        e['real']=float(np.median(w)) if len(w)>=max(1,.35*len(lr[k])) else None
        base=e['real'] if e['real'] else {'p':44 if e['par'] else 52,'t':34,'r':22 if e['o'] else 27,'l':24,'s':22}[e['cl']]
        e['hw']=int(round(min(MAX[e['cl']],max(mn,base))))
        d=(lr[:,0]-lr[:,1])/2;d[abs(d)>30]=np.nan
        if e['real'] is None:d[:]=np.nan
        e['d']=np.where(np.isnan(d),np.nan,np.clip(d,-26,26))
    # desplaçament dels nusos: mínims quadrats de les normals dels seus trams
    ac={}
    for e in ed:
        x=e['d']
        if np.isfinite(x).sum()==0:continue
        md=np.nanmedian(x);idx=np.arange(len(x));f=np.isfinite(x);x=np.interp(idx,idx[f],x[f]);x=np.clip(x,md-7,md+7)
        for _ in range(3):x=np.convolve(np.r_[x[0],x,x[-1]],[.25,.5,.25],'valid')
        e['x']=x;m=min(3,len(x)-1)
        for n,i in((e['A'],0),(e['B'],-1)):ac.setdefault(n,[]).append((e['N'][i],x[m if i==0 else -1-m],e['hw'],e['real']))
    mou=np.zeros((len(nus),2))
    for n,l in ac.items():
        M=np.eye(2)*.35;v=np.zeros(2)
        for N,x,h,_ in l:M+=np.outer(N,N);v+=N*x
        s=np.linalg.solve(M,v);q=np.hypot(*s);mou[n]=s*min(1,24/max(q,1e-6))
    for e in ed:
        P=e['P'].copy();x=e.get('x');n=len(P);t=e['t'];L=t[-1] or 1
        base=np.zeros_like(P) if x is None else e['N']*x[:,None]
        for i in range(n):
            a=max(0,1-t[i]/90);b=max(0,1-(L-t[i])/90)
            if L<180:a,b=1-t[i]/L,t[i]/L;w=0 if L<60 else min(1,min(t[i],L-t[i])/60)*.8
            else:w=1-a-b
            P[i]+=mou[e['A']]*a+mou[e['B']]*b+base[i]*w if L>=180 else (mou[e['A']]*a+mou[e['B']]*b)*(1-w)+base[i]*w
        P[0]=np.array(nus[e['A']])+mou[e['A']];P[-1]=np.array(nus[e['B']])+mou[e['B']];e['g']=LineString(P).simplify(2.5)
    return [tuple(np.array(p)+m) for p,m in zip(nus,mou)]

def fites(ed,obst):
    """distància de l'eix de cada carrer a la façana o el mur de cada banda (la quarta part més propera), per deixar-hi lloc per a la vorera"""
    T=STRtree(obst)
    for e in ed:
        L=e['g'].length;o=[]
        for s in np.arange(L*.15,max(L*.85,L*.15+1),24):
            p=e['g'].interpolate(s);q=e['g'].interpolate(min(L,s+2));a=math.atan2(q.y-p.y,q.x-p.x);r=[]
            for sd in(1,-1):
                l=LineString([p,(p.x-math.sin(a)*sd*70,p.y+math.cos(a)*sd*70)]);r.append(min((d for k in T.query(l,predicate='intersects') for d in [p.distance(l.intersection(obst[k]))] if d>.5*e['hw']),default=np.nan))
            o.append(r)
        o=np.array(o).reshape(-1,2);q=[np.quantile(c[np.isfinite(c)],.25) for c in o.T if np.isfinite(c).sum()>.3*len(c)];e['fac']=float(min(q)) if q else None;e['cos']=q if len(q)==2 else None
