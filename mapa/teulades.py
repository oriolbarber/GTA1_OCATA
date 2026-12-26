# Alçada, teulada (plana o inclinada, i cap on) i color de cada edifici, del LiDAR i l'ortofoto. Polígons en UTM31N
import numpy as np,shapely
from PIL import Image,ImageDraw
X0,Y1,R=441000,4594500,2
def dades(P):
    z=np.load('lidar.npz');e=z['e'];h=e-z['t'];gy,gx=np.gradient(np.nan_to_num(e,nan=0));gm=np.hypot(gx,gy)
    ort=np.load('ort.npy');H,W=ort.shape[:2];hh=np.load('hh.npy')
    im=Image.new('I',(W,H),0);d=ImageDraw.Draw(im)
    Q=shapely.buffer(P,-.6);Q=np.where(shapely.is_empty(Q),P,Q)
    for i in np.argsort(-shapely.area(P)):
        for q in shapely.get_parts(Q[i]):
            if q.geom_type=='Polygon':d.polygon([((x-X0)*R,(Y1-y)*R) for x,y in q.exterior.coords],fill=int(i)+1)
    lab=np.array(im);ix=np.flatnonzero(lab);l=lab.ravel()[ix];o=np.argsort(l,kind='stable');ix=ix[o];l=l[o];b=np.searchsorted(l,np.arange(1,len(P)+2))
    r,c=ix//W//R,ix%W//R;hv=hh.ravel()[ix];col=ort.reshape(-1,3)[ix].astype('f4');GX,GY,GM=gx[r,c],gy[r,c],gm[r,c];out=[]
    for i in range(len(P)):
        s=slice(b[i],b[i+1])
        if b[i+1]-b[i]<4:out.append((np.nan,0,0,(170,120,95)));continue
        a=hv[s];hm=float(np.median(a));k=col[s];lum=k.sum(1);k=k[lum>=np.quantile(lum,.4)];rgb=np.median(k,0)
        m=GM[s];ok=(m<1.3)&(m>.12);fr=float(((m>.17)&(m<1.1)).mean());x,y=GX[s][ok],GY[s][ok]
        an=.5*np.arctan2(2*(x*y).sum(),(x*x-y*y).sum()) if ok.sum()>5 else 0 # direcció del pendent (y avall)
        out.append((hm,fr,float(an),tuple(float(v) for v in rgb)))
    return out
