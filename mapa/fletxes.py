# Fletxes de sentit pintades als carrers de sentit únic: centrades entre vorada i vorada (o entre vorada i aparcament) i encarades com la calçada
# Ús: python3 fletxes.py mapa.js (es pot repetir; va l'últim dels guions que toquen carrers). Escriu `fle`: x, y, angle*100 de cada fletxa
import sys,json,math,numpy as np,shapely
from shapely.geometry import LineString,Point,Polygon
from shapely.ops import unary_union
s=open(sys.argv[1]).read();D=json.loads(s[s.index('{'):s.rindex('}')+1]);cap=s[:s.index('{')]
dec=lambda q:np.cumsum(np.array(q,float).reshape(-1,2),0)
def poli(r):
    if len(r[0])<6:return Polygon()
    return Polygon(dec(r[0]),[dec(q) for q in r[1:] if len(q)>5]).buffer(0)
C=unary_union([poli(r) for r in D['calc']]);shapely.prepare(C)
ill=[Point(*D['illa'][i:i+2]).buffer(D['illa'][i+2]) for i in range(0,len(D['illa']),3)];I=unary_union(ill)
park=np.array(D['park'],float).reshape(-1,3);PT=shapely.STRtree(shapely.points(park[:,:2]))
pas=np.array([LineString(dec(D['are'][k][6])).interpolate(t).coords[0] for k,t in zip(D['pas'][::2],D['pas'][1::2])]) # passos de vianants
grau={}
for e in D['are']:
    for n in e[:2]:grau[n]=grau.get(n,0)+1
tun=set(D['tun']);fle=[];est={'centre':0,'aparcament':0,'cap':0}
for i,e in enumerate(D['are']):
    if not e[3] or e[2] in 'psl' or i in tun:continue
    g=LineString(dec(e[6]));L=g.length;hw=e[4]
    if L<=170:continue
    def tall(t):
        # calçada lliure de banda a banda en el punt t: (centre, mitja amplada, hi ha aparcament)
        a,b=(np.array(g.interpolate(max(0,min(L,t+k))).coords[0]) for k in(-6,6));u=(b-a)/max(1e-6,math.dist(a,b));n=np.array((-u[1],u[0]));p=np.array(g.interpolate(t).coords[0])
        w=np.arange(-2*hw-20,2*hw+21,1.);q=p+w[:,None]*n;d=shapely.contains_xy(C,q[:,0],q[:,1]);z=len(w)//2
        if not d[z]:return None
        l=r=z
        while l>0 and d[l-1]:l-=1
        while r<len(w)-1 and d[r+1]:r+=1
        if l==0 or r==len(w)-1 or w[r]-w[l]>3.2*hw+12:return None # cruïlla o plaça oberta
        x0,x1=w[l],w[r];ap=False
        for k in PT.query(Point(p).buffer(75)):
            v=park[k,:2]-p;al,la=v@u,v@n
            if abs(al)<56 and abs(la)<2*hw:
                la+=5*(1 if la>0 else -1);ap=True
                if la>0:x1=min(x1,la-10)
                else:x0=max(x0,la+10)
        return p+n*(x0+x1)/2,(x1-x0)/2,ap
    m0=48 if grau[e[0]]>2 else 30;m1=48 if grau[e[1]]>2 else 30;mi=None
    for t in np.arange(m0+30,L-m1-29,8):
        T=[tall(t+k) for k in(-24,-12,0,12,24)]
        if any(v is None or v[1]<9 for v in T):continue
        c=np.array([v[0] for v in T]);u=c[-1]-c[0];l=math.hypot(*u)
        if l<30:continue
        u/=l;m=c.mean(0);dev=np.abs((c-m)@np.array((-u[1],u[0]))).max()
        if np.hypot(*(pas-m).T).min()<46:continue
        if I.distance(Point(m))<40:continue
        k=dev*12+(60 if any(v[2] for v in T) else 0)+abs(t-L/2)*.35
        if mi is None or k<mi[0]:mi=(k,m,math.atan2(u[1],u[0]),any(v[2] for v in T),dev,i)
    if not mi or mi[4]>5:est['cap']+=1;continue
    fle+=[round(mi[1][0]),round(mi[1][1]),round(mi[2]*100)];est['aparcament' if mi[3] else 'centre']+=1
D['fle']=fle;print('fletxes',len(fle)//3,est)
open(sys.argv[1],'w').write(cap+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n')
