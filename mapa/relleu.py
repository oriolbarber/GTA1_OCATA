# Genera relleu.js: alçades reals del Masnou, en una graella de 20 m i al llarg de cada carrer.
# Ús: python3 relleu.py CARPETA_DEL_JOC   (cal numpy, scipy, shapely i node). Es torna a fer si canvien els carrers de mapa.js.
# Font: MDT 5 m de l'Instituto Geográfico Nacional (Espanya), CC BY 4.0 scne.es
import json,math,sys,os,subprocess,urllib.request,numpy as np
from scipy.ndimage import map_coordinates,gaussian_filter
from scipy.sparse import coo_matrix,diags
from scipy.sparse.linalg import spsolve
D=sys.argv[1]
M=json.loads(subprocess.check_output(['node','-e',"process.stdout.write(JSON.stringify(new Function(require('fs').readFileSync(process.argv[1],'utf8')+';return MASNOU')()))",D+'/mapa.js']))
LON,LAT,E=2.2950,41.4960,8;K=111320*math.cos(math.radians(41.48)) # iguals que a gen.py
PAS=160 # unitats entre punts de la graella (20 m)
nx,ny=M['W']//PAS+2,M['H']//PAS+2
URL='https://servicios.idee.es/wcs-inspire/mdt?SERVICE=WCS&VERSION=2.0.1&REQUEST=GetCoverage&COVERAGEID=Elevacion4258_5&SUBSET=Lat(41.4695,41.4975)&SUBSET=Long(2.2935,2.3385)&FORMAT=application/asc' # amb decimals; el GeoTIFF els arrodoneix a metres
b=urllib.request.urlopen(URL,timeout=90).read();b=b[b.index(b'ncols'):].split(b'\n--wcs')[0].split(b'\n')
c={l.split()[0].decode():float(l.split()[1]) for l in b[:5]};n0=6 if b[5].lower().startswith(b'nodata') else 5
A0=np.array(b' '.join(b[n0:]).split(),float).reshape(int(c['nrows']),int(c['ncols']));A0[(A0<-5)|(A0>2000)]=0
# L'autopista va enfonsada o elevada i els carrers la creuen per ponts i passos: allà el terreny s'interpola amb el dels costats
from shapely import contains_xy
from shapely.geometry import Polygon
from shapely.ops import unary_union
from scipy.interpolate import griddata
F=unary_union([Polygon(np.cumsum(np.array(r).reshape(-1,2),0)).buffer(0) for g in M['auto'] for r in g[:1]]).buffer(130).simplify(10);V=F.buffer(90)
r,q=np.mgrid[:A0.shape[0],:A0.shape[1]];X=(c['xllcorner']+(q+.5)*c['cellsize']-LON)*K*E;Y=(LAT-c['yllcorner']-(A0.shape[0]-r-.5)*c['cellsize'])*111320*E
i=contains_xy(F,X,Y);o=contains_xy(V,X,Y)&~i;A0[i]=griddata((X[o],Y[o]),A0[o],(X[i],Y[i]),method='linear',fill_value=np.nan);A0=np.where(np.isnan(A0),np.nanmean(A0[o]),A0)
def Z(x,y):
    lo=LON+np.asarray(x,float).ravel()/(K*E);la=LAT-np.asarray(y,float).ravel()/(111320*E)
    return np.clip(map_coordinates(A0,[A0.shape[0]-(la-c['yllcorner'])/c['cellsize']-.5,(lo-c['xllcorner'])/c['cellsize']-.5],order=1,mode='nearest'),0,None)
gx,gy=np.meshgrid(np.arange(nx)*PAS,np.arange(ny)*PAS)
G=gaussian_filter(Z(gx,gy).reshape(ny,nx),.5)
# Carrers: punts cada ~20 m, compartits als encreuaments, i perfil suavitzat al llarg de tota la xarxa
P=[tuple(p) for p in M['nus']];per=[];tri=[];seg=[]
for e in M['are']:
    q=np.cumsum(np.array(e[6]).reshape(-1,2),0);d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];n=max(1,round(d[-1]/PAS))
    ids=[e[0]]
    for i in range(1,n):
        u=d[-1]*i/n;ids.append(len(P));P.append((np.interp(u,d,q[:,0]),np.interp(u,d,q[:,1])))
    ids.append(e[1]);per.append(ids);h=d[-1]/n/8
    seg+=[(a,b,max(h,3)) for a,b in zip(ids,ids[1:])];tri+=[(a,b,c) for a,b,c in zip(ids,ids[1:],ids[2:])]
# continuïtat del pendent també a través dels encreuaments (parells de carrers gairebé en línia)
P=np.array(P,float);vei={}
for a,b,h in seg:
    for u,v in((a,b),(b,a)):vei.setdefault(u,set()).add(v)
for n in range(len(M['nus'])):
    L=[(v,(P[v]-P[n])/max(1,np.hypot(*(P[v]-P[n])))) for v in vei.get(n,())]
    tri+=[(L[i][0],n,L[j][0]) for i in range(len(L)) for j in range(i) if L[i][1]@L[j][1]<-.9]
z0=Z(P[:,0],P[:,1]);N=len(P);rows=[];w=[]
for a,b,c in tri:
    l1=max(3,np.hypot(*(P[b]-P[a]))/8);l2=max(3,np.hypot(*(P[c]-P[b]))/8);rows.append([(a,1/l1),(b,-1/l1-1/l2),(c,1/l2)])
A=coo_matrix(([v for r in rows for _,v in r],([i for i,r in enumerate(rows) for _ in r],[k for r in rows for k,_ in r])),(len(rows),N)).tocsr()
lam=400
z=spsolve((diags(np.ones(N))+lam*A.T@A).tocsc(),z0);z=np.clip(z,0,None)
def pend(e,ids):
    L=np.hypot(*np.diff(np.cumsum(np.array(e[6]).reshape(-1,2),0),axis=0).T).sum()/8;return L,100*(z[ids[-1]]-z[ids[0]])/L
if __name__=='__main__':
    dm=lambda a:np.round(np.asarray(a)*10).astype(int)
    o=dict(pas=PAS,nx=nx,ny=ny,g=[int(v) for v in np.diff(dm(G).ravel(),prepend=0)],are=[[int(v) for v in np.diff(dm(z[i]),prepend=0)] for i in per])
    open(D+'/relleu.js','w').write('// Alçades del Masnou en decímetres (diferències entre punts seguits). Es genera amb mapa/relleu.py. Font: MDT 5 m © Instituto Geográfico Nacional, CC BY 4.0 scne.es\nconst RELLEU='+json.dumps(o,separators=(',',':'))+';\n')
    print('KB',os.path.getsize(D+'/relleu.js')//1024,'ajust carrers-font (m, desv.)',np.std(z-z0).round(2))
    T=[(e,i,*pend(e,i)) for e,i in zip(M['are'],per)]
    ab=np.array([abs(t[3]) for t in T if t[2]>30]);le=np.array([t[2] for t in T if t[2]>30])
    print('pendent %% (30 m o més): mediana %.1f p90 %.1f màx %.1f; km pla <2 %%: %.1f, 2-6: %.1f, 6-10: %.1f, >10: %.1f'%(np.median(ab),np.percentile(ab,90),ab.max(),*[le[(ab>=a)&(ab<b)].sum()/1000 for a,b in((0,2),(2,6),(6,10),(10,99))]))
    C={}
    for e,i,L,p in T:
        c=C.setdefault(M['noms'][e[5]],[0,0,1e9,-1]);c[0]+=L;c[1]+=L*abs(p);c[2]=min(c[2],z[i].min());c[3]=max(c[3],z[i].max())
    R=sorted(((k,round(c[0]),round(c[1]/c[0],1),round(c[2],1),round(c[3],1)) for k,c in C.items() if k and c[0]>120),key=lambda r:-r[2])
    print('MÉS PENDENT');[print(*r,sep=' | ') for r in R[:22]];print('MÉS PLANS');[print(*r,sep=' | ') for r in R[-12:]]
