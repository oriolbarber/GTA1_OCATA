# Del plànol 1:1000 (ICGC), el LiDAR i l'ortofoto: cares del plànol i què és cadascuna. Tot en UTM31N
import pickle,numpy as np,shapely,glob,re,time,math,collections as C
from shapely import STRtree
from PIL import Image,ImageDraw
t0=time.time();log=lambda *a:print(round(time.time()-t0,1),*a,flush=True)
X0,Y0,X1,Y1=441000,4591000,445000,4594500;R=2 # píxels per metre
L,P,T=pickle.load(open('ct.pkl','rb'))
ln={k:[] for k in('v','m','p','e','n')} # v vorada, m mitgera i façana baixa, p tanca de parcel·la, e façana, n negre (murs i pistes)
for k,v in L.items():
    c,w,d=k[:3]
    if c=='#FF0000' and (not d):K={'0.4252':'v','0.70866':'m','0.99212':'p','1.41732':'e','1.27559':'e'}.get(w)
    elif c=='#000000' and not d and w in('0.70866',):K='n'
    else:K=None
    if K:ln[K]+=v
G={k:shapely.set_precision(shapely.linestrings([np.array(q) for q in v]) if 0 else np.array([shapely.LineString(q) for q in v]),.02) for k,v in ln.items()}
log({k:len(v) for k,v in G.items()})
al=np.concatenate([G[k] for k in 'vmpe']+[G['n']]);al=np.append(al[~shapely.is_empty(al)],shapely.box(X0+1,Y0+1,X1-1,Y1-1).exterior)
nod=shapely.unary_union(al,grid_size=.02);log('nusos')
ed=np.array(shapely.get_parts(nod));F=np.array(shapely.get_parts(shapely.polygonize([nod])));A=shapely.area(F);log('arestes',len(ed),'cares',len(F))
F=F[A>.3];A=A[A>.3]
# ràster d'etiquetes
W,H=(X1-X0)*R,(Y1-Y0)*R;im=Image.new('I',(W,H),0);d=ImageDraw.Draw(im)
for i in np.argsort(-A):d.polygon([((x-X0)*R,(Y1-y)*R) for x,y in np.asarray(F[i].exterior.coords)],fill=int(i)+1)
lab=np.array(im).ravel();log('etiquetes')
z=np.load('lidar.npz');h1=(z['e']-z['t']);tz=z['t'];v1=z['v']
def zoom(a):
    i=Image.fromarray(np.nan_to_num(a,nan=-99).astype('f4'),'F').resize((W,H),Image.BILINEAR);return np.array(i)
hh=zoom(h1)
ort=np.zeros((H,W,3),'u1');nir=np.zeros((H,W,3),'u1')
for f in glob.glob('orto/*_*.jpg'):
    m=re.findall(r'\d+',f);x,y=int(m[-2]),int(m[-1]);r,c=(Y1-y-500)*R,(x-X0)*R
    a=np.array(Image.open(f).convert('RGB').resize((500*R,500*R),Image.BOX));(nir if 'ir_' in f else ort)[r:r+500*R,c:c+500*R]=a
log('ràsters');np.save('ort.npy',ort);np.save('nir.npy',nir);np.save('hh.npy',hh)
o=np.argsort(lab,kind='stable');sl=lab[o];ini=np.searchsorted(sl,np.arange(1,len(F)+2))
def med(a,q=.5):
    a=a.ravel()[o];r=np.full(len(F),np.nan)
    for i in range(len(F)):
        s=a[ini[i]:ini[i+1]]
        if len(s):r[i]=np.partition(s,int((len(s)-1)*q))[int((len(s)-1)*q)]
    return r
hm=med(hh);h8=med(hh,.8);h3=med(hh,.3);log('alçades')
pickle.dump(dict(F=F,ed=ed,G=G,hm=hm,h8=h8,h3=h3),open('cares.pkl','wb'))
ed_=(hm>2)&(h3>1.2);print('edificades',ed_.sum(),'àrea ha',A[ed_].sum()/1e4)
