# LiDAR de l'ICGC 1 m: el servei dona 8 bits amb l'escala ajustada a cada tros; es recupera l'alçada consultant punts
import subprocess,io,re,sys,os,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
E='https://geoserveis.icgc.cat/servei/catalunya/elevacions-territorial/wms'
def get(u):
    for _ in range(4):
        r=subprocess.run(['curl','-sSf','-m','50',u],capture_output=True)
        if r.returncode==0:return r.stdout
    raise Exception(r.stderr)
def fi(l,x,y):
    t=get(f'{E}?service=WMS&version=1.1.1&request=GetFeatureInfo&styles=&srs=EPSG:25831&bbox={x-2},{y-2},{x+3},{y+3}&width=5&height=5&x=2&y=2&info_format=text/plain&layers={l}&query_layers={l}').decode()
    m=re.search(r"value_0 = '([^']*)'",t);return float(m[1]) if m else None
def tile(a):
    l,X,Y,S=a;im=Image.open(io.BytesIO(get(f'{E}?service=WMS&version=1.1.1&request=GetMap&styles=&srs=EPSG:25831&bbox={X},{Y},{X+S},{Y+S}&width={S}&height={S}&layers={l}&format=image/png')))
    g=np.array(im.convert('RGBA'));al=g[...,3];g=g[...,0].astype(float)
    if al.max()==0:return a,None,'buit'
    pts=[]
    v=np.where(al>0,g,np.nan)
    for q in(.03,.25,.5,.75,.97):
        t=np.nanquantile(v,q);r,c=np.unravel_index(np.nanargmin(abs(v-t)),v.shape);z=fi(l,X+int(c),Y+S-1-int(r))
        if z is not None and z>-100:pts.append((v[r,c],z))
    p=np.array(pts)
    if len(p)<2 or np.ptp(p[:,0])<1:return a,np.where(al>0,p[0,1] if len(p) else 0,np.nan),'pla'
    k=np.polyfit(p[:,0],p[:,1],1);res=abs(np.polyval(k,p[:,0])-p[:,1]).max()
    return a,np.where(al>0,np.polyval(k,v),np.nan).astype('f4'),(k.round(3).tolist(),round(res,2))
if __name__=='__main__':
    L={'t':'model-elevacions-terreny-catalunya-lidar-1m-2021-2023','e':'model-elevacions-terreny-edificis-catalunya-lidar-1m-2021-2023','v':'model-alcaries-vegetacio-catalunya-lidar-1m-2021-2023'}
    if len(sys.argv)>1:
        for q in 'tev':
            a,z,i=tile((L[q],442500,4592500,500));print(q,i)
        sys.exit()
    j=[(L[q],x,y,500) for q in 'tev' for x in range(441000,445000,500) for y in range(4591000,4594500,500)]
    O={q:np.full((3500,4000),np.nan,'f4') for q in 'tev'};inv={v:k for k,v in L.items()}
    with ThreadPoolExecutor(8) as ex:
        for (l,x,y,S),z,i in ex.map(tile,j):
            if z is None:continue
            r=4594500-y-S;O[inv[l]][r:r+S,x-441000:x-441000+S]=z
            if isinstance(i,tuple) and i[1]>.6:print(inv[l],x,y,i)
    np.savez_compressed('lidar.npz',**O)
    for q in O:print(q,np.nanmin(O[q]),np.nanmax(O[q]),np.isnan(O[q]).mean())
