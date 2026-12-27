# La N-II amb els carrils de debò: amplada, línies, separació entre sentits i carrils per on van els cotxes, mesurats a l'ortofoto de 12,5 cm de l'ICGC.
# Ús: python3 nii.py mapa.js (fes.sh el crida l'últim, abans de relleu.py). nii.json porta les línies en unitats del joc:
#  T vora del costat de muntanya · w ratlla entre els carrils cap a Barcelona · M mitjana · N mitjana, costat de mar, on és ampla · e ratlla entre els carrils cap a Mataró · B vora del costat de mar · Tk i Bk vorada, on no segueix la línia
# Mou els eixos (are) al mig de la seva calçada i escriu `nii`: k {tram:[pas, carrils a favor, carrils en contra]} amb la distància de l'eix a cada carril (el dret primer), l línies [mena, punts], z mitjanes ratllades i v les vermelles
import sys,os,json,numpy as np,shapely,shapely.ops
from shapely.geometry import LineString,Point,Polygon
from shapely.ops import unary_union,linemerge
s=open(sys.argv[1]).read();D=json.loads(s[s.index('{'):s.rindex('}')+1]);cap=s[:s.index('{')]
if 'nii' in D:sys.exit('nii.py: aquest mapa ja té la N-II feta')
dec=lambda q:np.cumsum(np.array(q,float).reshape(-1,2),0)
def fl(c,close=False):
    o=[]
    for q in c:
        q=(round(q[0]),round(q[1]))
        if not o or q!=o[-1]:o.append(q)
    if close and len(o)>1 and o[0]==o[-1]:o.pop()
    r=[*o[0]]
    for a,b in zip(o,o[1:]):r+=[b[0]-a[0],b[1]-a[1]]
    return r
def fl4(c): # quarts d'unitat, per a les línies pintades
    c=np.round(np.asarray(c)*4).astype(int);return [int(v) for v in np.vstack([c[:1],np.diff(c,axis=0)]).ravel()]
A=D['are'];NU=[list(map(float,p)) for p in D['nus']];TUN=set(D['tun']);vell={i:LineString(dec(e[6])) for i,e in enumerate(A)}
J=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'nii.json')));L={k:[LineString(np.array(q).reshape(-1,2)) for q in v] for k,v in J.items() if k!='nus'}
P=lambda l:np.array(l.coords)
W2=[7,1,0,705,711,671,712,730,558,556,557,778,779,777,782,761,753,755,742] # calçada única
WW=[740,738,1063,1087,1084,1097,1127,1100,1103,1106,1209,1182,1184] # cap a Barcelona
EE=[743,1060,1061,1062,1089,1098,1126,1107,1108,1109];GIR=[1088] # cap a Mataró; el carril per girar
ACC={719:1,720:2,728:2,729:1};ROT=[716,717,718,725,726,727] # entrades, sortides i anell de la rotonda
M=LineString(np.vstack([P(l) for l in L['M']]));MU=[(M.project(Point(l.coords[0])),M.project(Point(l.coords[-1]))) for l in L['M']]
def hi(k,u,marge=0):
    p=M.interpolate(u)
    for l in L[k]:
        a,b=M.project(Point(l.coords[0])),M.project(Point(l.coords[-1]))
        if a-marge<=u<=b+marge:return l
def pt(k,u,marge=130):
    l=hi(k,u) or hi(k,u,marge)
    if l is None:return None
    q=l.interpolate(l.project(M.interpolate(u)));return np.array([q.x,q.y])
m=lambda u:np.array(M.interpolate(u).coords[0])
def cN(u):
    q=pt('N',u,0);return m(u) if q is None else q
def eix(k,u): # punt del mig de la calçada
    T,B=pt('T',u,600),pt('B',u,600);return (T+B)/2 if k==2 else (T+m(u))/2 if k=='W' else (cN(u)+B)/2
# nodes: al mig de la calçada que els toca
de={}
for i in W2:
    for n in A[i][:2]:de[n]=2
for i in WW:
    for n in A[i][:2]:de.setdefault(n,'W')
for i in EE:
    for n in A[i][:2]:de.setdefault(n,'E')
nou={n:eix(k,M.project(Point(NU[n]))) for n,k in de.items() if 'nus' not in J or str(n) not in J['nus']}
nou[5]=eix(2,0)
for n,q in J['nus'].items():nou[int(n)]=np.array(q)
d5=nou[5]-np.array(NU[5])
for n in(4,6):
    if n in(A[5][0],A[5][1],A[6][0],A[6][1]) and n not in nou:nou[n]=np.array(NU[n])+d5
print('nodes moguts',len(nou),'màxim',round(max(np.hypot(*(q-np.array(NU[n]))) for n,q in nou.items())))
geo={}
def densa(l,p=60):return np.array([l.interpolate(t).coords[0] for t in np.linspace(0,l.length,max(2,int(l.length/p)+1))])
MENA={**{i:2 for i in W2},**{i:'W' for i in WW},**{i:'E' for i in EE}}
for i,e in enumerate(A):
    a,b=e[0],e[1]
    if i in TUN:continue
    if i in MENA:
        q=densa(vell[i]);u=np.array([M.project(Point(p)) for p in q]);g=np.array([eix(MENA[i],v) for v in u]);t=np.linspace(0,vell[i].length,len(g));LL=t[-1]
        # als extrems va al node amb una transició curta
        for n,dist in((a,t),(b,LL-t)):
            k=np.clip(1-dist/90,0,1)[:,None];k=k*k*(3-2*k);d=nou[n]-(g[0] if n==a else g[-1]);g=g+k*d
        g[0],g[-1]=nou[a],nou[b]
    elif a in nou or b in nou or i in GIR:
        q=densa(vell[i],60) if i in GIR or i in(1099,741) else densa(vell[i],40);t=np.linspace(0,vell[i].length,len(q));LL=t[-1];g=q.copy()
        lim=LL if i in(1099,741,5,6)+tuple(ACC)+tuple(GIR) else min(LL,220)
        for n,dist in((a,t),(b,LL-t)):
            if n in nou:k=np.clip(1-dist/lim,0,1)[:,None];g=g+k*(nou[n]-np.array(NU[n]))
        for n,j in((a,0),(b,-1)):
            if n in nou:g[j]=nou[n]
    else:continue
    geo[i]=LineString(g).simplify(.4)
for n,q in nou.items():D['nus'][n]=[round(q[0]),round(q[1])]
# carrils
def carrils(i):
    g=geo.get(i,vell[i]);n=max(2,int(round(g.length/60))+1);PAS=g.length/(n-1);F=[];C=[]
    for t in np.linspace(0,g.length,n):
        p=np.array(g.interpolate(t).coords[0]);a=np.array(g.interpolate(max(0,t-8)).coords[0]);b=np.array(g.interpolate(min(g.length,t+8)).coords[0]);v=(b-a)/np.hypot(*(b-a));nd=np.array([-v[1],v[0]]);u=M.project(Point(p));o=lambda q:float((q-p)@nd)
        T,B,x,w,e=pt('T',u,600),pt('B',u,600),m(u),pt('w',u,0),pt('e',u,0);x2=cN(u)
        W=[(T+x)/2]*2 if w is None else [(T+w)/2,(w+x)/2];E=[(x2+B)/2]*2 if e is None else [(e+B)/2,(x2+e)/2]
        F.append([o(q) for q in E]);C.append([o(q) for q in W])
    s=lambda l,sg:[[round(sg*v[k]) for v in l] for k in(0,1)]
    # suavitza els canvis de nombre de carrils
    def su(l):
        l=np.array(l);r=l.copy();r[1:-1]=(l[:-2]+2*l[1:-1]+l[2:])/4;return r
    F,C=su(F),su(C);est=M.project(Point(g.coords[-1]))>M.project(Point(g.coords[0]))
    k=MENA[i]
    if k==2:return [round(PAS,1),s(F,1),s(C,-1)] if est else [round(PAS,1),s(C,1),s(F,-1)]
    return [round(PAS,1),s(F if k=='E' else C,1),0]
K={}
for i in MENA:
    K[i]=carrils(i);g=geo[i];us=[M.project(g.interpolate(t)) for t in np.linspace(60,g.length-60,8)] if g.length>140 else [M.project(g.centroid)]
    w=[np.hypot(*((pt('T',u,600)-pt('B',u,600)) if MENA[i]==2 else (pt('T',u,600)-m(u)) if MENA[i]=='W' else (cN(u)-pt('B',u,600)))) for u in us];A[i][4]=max(20,round(float(np.median(w))/2+2))
for i,n in ACC.items():K[i]=[1e4,[[11,11],[-11,-11]] if n==2 else [[0,0],[0,0]],0];A[i][4]=25 if n==2 else 18
for i in ROT:K[i]=[1e4,[[0,0],[0,0]],0]
for i in GIR+[1099,741]:K[i]=[1e4,[[0,0],[0,0]],0];A[i][4]=20
for i in(5,6):
    g=geo[i];r=K[7];est=A[5][0]!=5
    a=[[v[0]]*2 for v in r[1]];b=[[v[0]]*2 for v in r[2]];K[i]=[1e4,a,b] if (g.coords[-1][0]>g.coords[0][0])==(geo[7].coords[-1][0]>geo[7].coords[0][0]) else [1e4,b,a];A[i][4]=A[7][4]
for i,g in geo.items():A[i][6]=fl(g.coords)
# ---------- calçada
u0,u1=M.project(Point(L['M'][0].coords[-1])),M.project(Point(L['M'][1].coords[0]));tot=M.length
def banda(a,b,f,h,p=40):
    us=np.arange(a,b+.1,p);return Polygon(np.vstack([[f(u) for u in us],[h(u) for u in us][::-1]])).buffer(0)
def nd(u):
    a,b=m(max(0,u-40)),m(min(tot,u+40));v=(b-a)/np.hypot(*(b-a));return np.array([-v[1],v[0]])
def vT(u):
    q=pt('Tk',u,0);T=pt('T',u,600) if q is None else q;return T-nd(u)*(3 if q is None else 0)
def vB(u):
    q=pt('Bk',u,0);B=pt('B',u,600);n=nd(u);return B+n*3 if q is None or (q-B)@n<3 else q
TR=[(0,u0+60),(u1-90,tot)];R=unary_union([banda(a,b,vT,vB) for a,b in TR]+[banda(u0,u1,m,vB)])
R=unary_union([R]+[geo[i].buffer(A[i][4]+2) for i in(5,6)])
FORA=unary_union([banda(a,b,lambda u:vT(u)-nd(u)*95,lambda u:vB(u)+nd(u)*95) for a,b in TR]+[banda(u0,u1,vB,lambda u:vB(u)+nd(u)*60)]+[vell[i].buffer(75,cap_style=2) for i in(5,6)]).buffer(0)
CO=set(MENA)|{5,6,1099,741}|set(GIR)
alt=[i for i in range(len(A)) if i not in CO and i not in TUN and vell[i].distance(FORA)<5]
COST=unary_union([geo.get(i,vell[i]).buffer(max(A[i][4],14)) for i in alt])
pol=lambda q:Polygon(dec(q[0]),[dec(r) for r in q[1:] if len(r)>5]).buffer(0) if len(q[0])>5 else Polygon()
G=FORA.buffer(120);shapely.prepare(G)
ci=[k for k,q in enumerate(D['calc']) if G.intersects(pol(q))];CV=unary_union([pol(D['calc'][k]) for k in ci])
mar=unary_union([banda(0,tot,vB,lambda u:vB(u)+nd(u)*110)])
VELLA=(CV.intersection(FORA)).difference(COST)
CN=unary_union([CV.difference(FORA),CV.intersection(COST),COST.intersection(FORA).intersection(R.buffer(100)).difference(mar),R]).buffer(0)
CN=CN.buffer(14).buffer(-14).intersection(CN.buffer(20)).union(CN);CN=CN.buffer(-1.5).buffer(1.5) # cantonades arrodonides
CN=unary_union([p for p in getattr(CN,'geoms',[CN]) if p.area>900]).simplify(.5)
def rajoles(g,n=900):
    o=[]
    def f(q,a,b,c,d):
        if q.is_empty:return
        if shapely.get_num_coordinates(q)<160 or max(c-a,d-b)<n:o.extend(p for p in getattr(q,'geoms',[q]) if p.geom_type=='Polygon' and p.area>4);return
        for k in ([(a,b,(a+c)/2,d),((a+c)/2,b,c,d)] if c-a>d-b else [(a,b,c,(b+d)/2),(a,(b+d)/2,c,d)]):f(shapely.clip_by_rect(q,*k),*k)
    f(g,*g.bounds);return o
rings=lambda p:[fl(p.exterior.coords,True)]+[fl(i.coords,True) for i in p.interiors if Polygon(i).area>300]
D['calc']=[q for k,q in enumerate(D['calc']) if k not in set(ci)]+[rings(p) for q in rajoles(CN) for p in getattr(q.buffer(.5,join_style=2),'geoms',[q.buffer(.5,join_style=2)])]
# vorada
Z=FORA.buffer(30);VA=[]
for q in D['vora']:
    l=LineString(dec(q)) if len(q)>3 else None
    if l is None or not l.intersects(Z):VA.append(q);continue
    r=l.difference(Z);VA+=[fl(g.coords) for g in getattr(r,'geoms',[r]) if g.length>3]
b=CN.boundary.intersection(Z);b=linemerge(b) if b.geom_type!='LineString' else b
for g in getattr(b,'geoms',[b]):
    n=max(1,int(g.length//600)+1)
    for k in range(n):
        q=shapely.ops.substring(g,g.length*k/n,g.length*(k+1)/n)
        if q.length>2:VA.append(fl(q.coords))
D['vora']=VA
# voreres: al costat de muntanya, tot el que deixa la calçada vella dins del poble; fora, una franja. Al costat de mar, una vora estreta i la resta, balast de la via
vi=[k for k,q in enumerate(D['vor']) if G.intersects(pol(q))];VO=unary_union([pol(D['vor'][k]) for k in vi])
sob=VELLA.difference(CN);poble=banda(u1-100,M.project(Point(L['N'][2].coords[0]))+900,lambda u:vT(u)-nd(u)*110,m)
mun=sob.difference(mar);ma=sob.intersection(mar)
VN=unary_union([VO.difference(CN).difference(mar.intersection(FORA)),VO.intersection(mar).intersection(R.buffer(9)).difference(CN),mun.intersection(poble),mun.intersection(R.buffer(15)),ma.intersection(R.buffer(9)),R.buffer(9).intersection(mar).difference(CN)]).buffer(.6).buffer(-.6).difference(CN)
VN=unary_union([p for p in getattr(VN,'geoms',[VN]) if p.area>60]);D['vor']=[q for k,q in enumerate(D['vor']) if k not in set(vi)]+[rings(p) for p in rajoles(VN)]
bal=ma.difference(R.buffer(8));D['trenb']+=[rings(p) for q in rajoles(bal.buffer(1)) for p in [q.simplify(1)] if p.area>200 and p.geom_type=='Polygon']
# ---------- el que hi havia al damunt
shapely.prepare(CN);D_=CN.intersection(FORA)
CB=D_.buffer(5);shapely.prepare(CB)
f=np.array(D['fan']).reshape(-1,3);k=shapely.contains_xy(CB,f[:,0],f[:,1]);kr=CN.intersection(shapely.box(8150,16900,9250,17700)).buffer(3);k|=shapely.contains_xy(kr,f[:,0],f[:,1]);D['fan']=f[~k].ravel().tolist()
a=np.array(D['arb']).reshape(-1,3);k2=shapely.contains_xy(CB,a[:,0],a[:,1]);D['arb']=a[~k2].ravel().tolist();D['arh']=[h for h,v in zip(D['arh'],k2) if not v]
p=np.array(D['park']).reshape(-1,3);RB=unary_union([R.buffer(6),FORA.intersection(D_.buffer(2))]);k3=shapely.contains_xy(RB,p[:,0],p[:,1]) if len(p) else [];D['park']=p[~k3].ravel().tolist()
RR=R.buffer(3);nm=[];tm=0
for q in D['mur']:
    l=LineString(dec(q))
    if not l.intersects(RR):nm.append(q);continue
    tm+=1;r=l.difference(RR);nm+=[fl(g.coords) for g in getattr(r,'geoms',[r]) if g.length>6]
D['mur']=nm;nt=0
for j,q in enumerate(D['tanca']):
    g=pol(q)
    if g.intersects(RR):
        nt+=1;r=max(getattr(g.difference(RR),'geoms',[g.difference(RR)]),key=lambda z:z.area);D['tanca'][j]=rings(r)
print('trets: fanals',int(k.sum()),'arbres',int(k2.sum()),'places',int(np.sum(k3)),'murs',tm,'tanques',nt,'cases tocades',[j for j,q in enumerate(D['edif']) if Polygon(dec(q[1:])).distance(R)<1])
# passos de vianants: el mateix punt, sobre l'eix nou
for j in range(0,len(D['pas']),2):
    i=D['pas'][j]
    if i in geo:D['pas'][j+1]=round(geo[i].project(vell[i].interpolate(D['pas'][j+1])))
# cada pas creua les dues calçades, i no se'n repeteix cap
on=lambda i,t:geo[i].interpolate(t)
q=[tuple(D['pas'][j:j+2]) for j in range(0,len(D['pas']),2)];ni=[x for x in q if x[0] in MENA];ok=[]
for i,t in sorted(ni,key=lambda x:MENA[x[0]]!=2):
    if any(on(i,t).distance(on(*x))<80 and (MENA[x[0]]==2 or MENA[x[0]]==MENA[i]) for x in ok):continue
    ok.append((i,t))
for i,t in list(ok):
    if MENA[i]==2:continue
    for j in(EE if MENA[i]=='W' else WW):
        d=geo[j].project(on(i,t))
        if 5<d<geo[j].length-5 and on(j,d).distance(on(i,t))<90 and not any(MENA[x[0]]==MENA[j] and on(*x).distance(on(j,d))<80 for x in ok):ok.append((j,round(d)))
D['pas']=[v for x in q if x[0] not in MENA for v in x]+[v for x in ok for v in x];print('passos a la N-II',ok)
# ---------- línies pintades
cut=unary_union([geo[D['pas'][j]].interpolate(D['pas'][j+1]).buffer(24) for j in range(0,len(D['pas']),2) if D['pas'][j] in geo]+[Point(0,0)])
li=[]
def posa(mena,g,creua=False):
    if g.is_empty:return
    g=unary_union([q for q in getattr(g,'geoms',[g]) if q.geom_type=='LineString']);g=linemerge(g) if g.geom_type!='LineString' else g
    if creua:g=g.difference(COST.buffer(2))
    g=shapely.set_precision(g,.01).difference(cut)
    for q in getattr(g,'geoms',[g]):
        if q.length<12:continue
        n=max(1,int(q.length//900)+1)
        for k in range(n):li.append([mena,fl4(shapely.ops.substring(q,q.length*k/n,q.length*(k+1)/n).simplify(.25).coords)])
for l in L['T']:posa(1,l,True)
for l in L['B']:posa(1,l,True)
for k in 'we':
    for l in L[k]:
        posa(2,l)
Nu=[(M.project(Point(l.coords[0])),M.project(Point(l.coords[-1]))) for l in L['N']];ampla=unary_union([shapely.ops.substring(M,a,b).buffer(16) for a,b in Nu])
for l in L['M']:posa(3,l.difference(ampla));posa(1,l.intersection(ampla))
for l in L['N']:posa(1,l)
z=[];v=[]
for (a,b),l in zip(Nu,L['N']):
    k=len(z)+len(v);g=lambda x,y:Polygon(np.vstack([[m(u)+nd(u)*1.2 for u in np.arange(x,y+.1,20)],[cN(u)-nd(u)*1.2 for u in np.arange(x,y+.1,20)][::-1]])).buffer(0).difference(cut)
    tr=[(a,a+350,z),(a+350,b,v)] if a<20000 else [(a,b,z)] if a<23200 else [(a,a+550,z),(a+550,b-500,v),(b-500,b,z)]
    for x,y,on_ in tr:
        for q in [g(x,y)]:
            for r in getattr(q,'geoms',[q]):
                if r.geom_type=='Polygon' and r.area>60:on_.append(fl4(r.exterior.coords[:-1]))
for l in L['Tk']: # carril tallat amb ratlles, entre la línia i la vorada
    a,b=M.project(Point(l.coords[0])),M.project(Point(l.coords[-1]));us=np.arange(a+150 if a<16000 else a+10,b-10,30)
    q=Polygon(np.vstack([[pt('Tk',u,60)+nd(u)*3 for u in us],[pt('T',u,600)-nd(u)*1.2 for u in us][::-1]])).buffer(0).difference(COST.buffer(4)).difference(cut)
    for r in getattr(q,'geoms',[q]):
        if r.area>150:z.append(fl4(r.exterior.coords[:-1]))
for i,n in ACC.items():
    al=unary_union([geo.get(j,vell[j]).buffer((23 if ACC[j]==2 else 14)-1,cap_style=2) for j in ACC if j!=i and ACC[j]>=n])
    g=geo.get(i,vell[i]);g=shapely.ops.substring(g,*(min(130,g.length*.45),g.length-45) if i in(720,729) else (45,g.length-min(130,g.length*.45)));h=23 if n==2 else 14
    for sg in(-1,1):posa(1,g.offset_curve(sg*h).difference(al.buffer(6)))
    if n==2:posa(2,g)
D['nii']=dict(r=[rings(p) for p in getattr(R.simplify(1),'geoms',[R.simplify(1)])],k={str(i):[k[0],k[1],k[2]] for i,k in K.items()},l=li,z=z,v=v)
open(sys.argv[1],'w').write(cap+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n');print('N-II: trams',len(K),'línies',len(li),'ratllades',len(z),'vermelles',len(v),'pes',len(json.dumps(D['nii'])),'hw',{i:A[i][4] for i in K})
