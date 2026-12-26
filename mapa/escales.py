# Escales: al plànol 1:1000 de l'ICGC cada graó és una línia curta. S'ajunten les línies paral·leles i seguides, i cada grup és una escala. UTM31N
import pickle,math,numpy as np,shapely
from shapely import STRtree
from shapely.geometry import LineString,MultiPoint,Point
ESTIL=('#FF0000','0.4252','','miter','butt')
def grups(L):
    S=[]
    for p in L[ESTIL]:
        q=[p[0]]+[b for a,b in zip(p,p[1:]) if math.dist(a,b)>.02]
        if len(q)==2 and .7<math.dist(*q)<14:S.append(q)
    S=np.array(S);A=S[:,0];B=S[:,1];M=(A+B)/2;D=B-A;W=np.hypot(*D.T);U=D/W[:,None]
    t=STRtree(shapely.points(M));veí=[[None,None] for _ in S]
    for i in range(len(S)):
        n=np.array([-U[i,1],U[i,0]]);m=[(9,None),(9,None)]
        for j in t.query(Point(M[i]),predicate='dwithin',distance=2.9):
            if j==i:continue
            c=abs(U[i]@U[j]);v=M[j]-M[i];a=abs(v@U[i]);d=v@n
            if c<.9 or not .14<abs(d)<2.8 or a>.45*min(W[i],W[j])+.15 or not .5<W[j]/W[i]<2:continue
            if abs(d)<m[int(d>0)][0]:m[int(d>0)]=(abs(d),j)
        veí[i]=[m[0][1],m[1][1]]
    # només els enllaços en què tots dos es tenen per veïns
    ad=[[j for j in v if j is not None and i in veí[j]] for i,v in enumerate(veí)];vist=set();o=[]
    for i in range(len(S)):
        if i in vist or len(ad[i])>1:continue
        c=[i];vist.add(i)
        while True:
            j=next((j for j in ad[c[-1]] if j not in vist),None)
            if j is None:break
            c.append(j);vist.add(j)
        if len(c)<3:continue
        # es parteix on el pas entre graons canvia de cop
        pa=[math.dist(M[a],M[b]) for a,b in zip(c,c[1:])];g=[c[0]];l=[]
        md=np.median(pa)
        for d,j in zip(pa,c[1:]):
            if d>2.2*md+.25:l.append(g);g=[]
            g.append(j)
        l.append(g)
        for g in l:
            if len(g)<4:continue
            q=[]
            for j in g:
                a,b=S[j]
                if q and (math.dist(a,q[-1][0])+math.dist(b,q[-1][1])>math.dist(b,q[-1][0])+math.dist(a,q[-1][1])):a,b=b,a
                q.append((tuple(a),tuple(b)))
            pas=np.median([math.dist(np.add(*a)/2,np.add(*b)/2) for a,b in zip(q,q[1:])])
            o.append((np.array(q),pas))
    return o
def forma(q):return shapely.union_all([MultiPoint([*a,*b]).convex_hull for a,b in zip(q,q[1:])]).buffer(.02)
if __name__=='__main__':
    import sys,collections as C
    L,P,T=pickle.load(open('ct.pkl','rb'));E=grups(L);print(len(E),'escales',sum(len(q) for q,_ in E),'graons')
    print(np.histogram([p for _,p in E],[0,.2,.3,.35,.45,.6,.9,1.3,2,3]));print(np.histogram([len(q) for q,_ in E],[4,5,6,8,12,20,40,200]))
    print(np.histogram([math.dist(*q[0]) for q,_ in E],[0,1,1.5,2,3,4,6,9,14]))
    from pyproj import Transformer;from PIL import Image,ImageDraw
    t=Transformer.from_crs(4326,25831,always_xy=True);ort=np.load('ort.npy',mmap_mode='r');f=[forma(q) for q,_ in E];S_=STRtree(f)
    for n,(lo,la,r) in enumerate([(2.31627,41.4789,60),(2.32185,41.48177,60),(2.3105,41.4772,60),(2.3175,41.4824,60)]):
        x,y=t.transform(lo,la);X=int((x-441000)*2);Y=int((4594500-y)*2);R=r*2;im=Image.fromarray(np.array(ort[Y-R:Y+R,X-R:X+R])).resize((1000,1000),3);d=ImageDraw.Draw(im);s=500/r
        for i in S_.query(Point(x,y).buffer(r)):
            for a,b in E[i][0]:d.line([((p[0]-x)*s+500,500-(p[1]-y)*s) for p in(a,b)],fill=(0,255,255),width=2)
        im.save(f'es{n}.png')
