# Ajunta les cares del plànol en cases: es respecten façanes i mitgeres; els canvis de volum petits es fonen
import pickle,numpy as np,shapely,time
from shapely import STRtree
from PIL import Image,ImageDraw
t0=time.time();log=lambda *a:print(round(time.time()-t0,1),*a,flush=True)
D=pickle.load(open('cares.pkl','rb'));F,ed,G,hm,h8,h3=(D[k] for k in('F','ed','G','hm','h8','h3'));A=shapely.area(F);N=len(F)
B=(hm>2)&(h3>1.2);per0=shapely.length(F);B&=~((2*A/per0<2.0)&(A>25))
shapely.prepare(F);T=STRtree(F)
l=shapely.length(ed);ed=ed[l>.05];l=shapely.length(ed);c=shapely.get_coordinates(ed).reshape(-1,2,2) if (shapely.get_num_coordinates(ed)==2).all() else None
if c is None:
    # només segments
    xy,ix=shapely.get_coordinates(ed,return_index=True);k=ix[1:]==ix[:-1];c=np.stack([xy[:-1][k],xy[1:][k]],1);l=np.hypot(*(c[:,1]-c[:,0]).T);c=c[l>.05];l=l[l>.05]
m=c.mean(1);u=(c[:,1]-c[:,0])/l[:,None];n=np.stack([-u[:,1],u[:,0]],1)
def cara(p):
    r=np.full(len(p),-1);a,b=T.query(shapely.points(p),predicate='within');o=np.argsort(-A[b]);r[a[o]]=b[o];return r
a,b=cara(m+n*.04),cara(m-n*.04);log('veïnes')
fort=np.zeros(len(m),bool)
for k in 'pe':
    q=STRtree(G[k]).query(shapely.points(m),predicate='dwithin',distance=.03)[0];fort[q]=1
k=(a>=0)&(b>=0)&(a!=b);a,b,l,fort,c=a[k],b[k],l[k],fort[k],c[k]
par=np.arange(N)
def f(x):
    while par[x]!=x:par[x]=par[par[x]];x=par[x]
    return x
ar=A.copy();h=np.nan_to_num(hm,nan=0)*1.
def uneix(x,y):
    x,y=f(x),f(y)
    if x==y:return
    if ar[x]<ar[y]:x,y=y,x
    h[x]=(h[x]*ar[x]+h[y]*ar[y])/(ar[x]+ar[y]);ar[x]+=ar[y];par[y]=x
# cares buides molt petites enmig d'edificis: patis de llums de menys de 5 m2, tapats
E={}
for i in range(len(a)):
    k=(min(a[i],b[i]),max(a[i],b[i]));q=E.setdefault(k,[0,0]);q[0]+=l[i];q[1]+=l[i]*fort[i]
per=np.zeros(N);edi=np.zeros(N)
for (x,y),(L,_) in E.items():
    per[x]+=L;per[y]+=L
    if B[y]:edi[x]+=L
    if B[x]:edi[y]+=L
tap=(~B)&(A<6)&(edi>.8*per)&(per>0);B|=tap;h[tap]=0;print('patis tapats',tap.sum())
P=sorted((k,v) for k,v in E.items() if B[k[0]] and B[k[1]])
for (x,y),(L,Ft) in P:
    if Ft<.5*L and abs(h[f(x)]-h[f(y)])<1.7 and L>.6:uneix(x,y)
for lim in(8,16,26):
    for _ in range(3):
        best={}
        Q={}
        for (x,y),(L,Ft) in P:
            i,j=f(x),f(y)
            if i==j:continue
            q=Q.setdefault((min(i,j),max(i,j)),[0,0]);q[0]+=L;q[1]+=Ft
        for (i,j),(L,Ft) in Q.items():
            for s,t in((i,j),(j,i)):
                if ar[s]<lim:
                    w=L*(1 if Ft>.5*L else 1.6)/(1+abs(h[s]-h[t])*.3)
                    if w>best.get(s,(0,))[0]:best[s]=(w,t)
        for s,(w,t) in best.items():
            if f(s)==s:uneix(s,t)
        if not best:break
grp={}
for i in np.flatnonzero(B):grp.setdefault(f(i),[]).append(i)
ks=[k for k in grp if ar[k]>=7];log('cases',len(ks),'de',B.sum())
U=[shapely.unary_union(F[grp[k]],grid_size=.02) for k in ks];g=[];gi=[]
for k,u_ in zip(ks,U):
    for p in shapely.get_parts(u_):
        if p.geom_type=='Polygon' and p.area>7:g.append(shapely.Polygon(p.exterior,[i for i in p.interiors if shapely.Polygon(i).area>12]));gi.append(k)
g=np.array(g);s=shapely.coverage_simplify(g,.8);ok=shapely.is_valid(s)&(shapely.get_type_id(s)==3)&(shapely.area(s)>7);g=np.where(ok,s,g)
log('polígons',len(g),'vèrtexs',shapely.get_num_coordinates(g).sum(),'amb pati',sum(len(q.interiors)>0 for q in g))
pickle.dump(dict(g=g,h=h[gi],B=B),open('cases.pkl','wb'))
print(np.histogram(shapely.area(g),[0,10,15,30,60,120,250,1000,1e5]));print(np.histogram(h[gi],[0,2,3,4,6,9,12,16,22,40]))
