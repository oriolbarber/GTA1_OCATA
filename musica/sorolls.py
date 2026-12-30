"""Prepara so-sorolls.js a partir de les gravacions de musica-lliure/sons. Des de joc/musica: mkdir -p fx && python3 -I sorolls.py   (cal ffmpeg i librosa). La carpeta fx/ és de treball i es pot esborrar"""
import librosa,numpy as np,soundfile as sf,subprocess,base64,json
from concurrent.futures import ThreadPoolExecutor
M='/mnt/project-files/musica-lliure/sons/';K=M+'kenney/';SR=44100;V=.1
L=lambda p:librosa.load(p,sr=SR)[0]
def rms(x,db):
    x=x-x.mean();x=x*10**(db/20)/np.sqrt((x**2).mean());p=abs(x).max();return x if p<.95 else np.tanh(x)*.95
def bucle(x,X,db=-17):
    X=int(X*SR);w=np.linspace(0,1,X);y=x[:-X].copy();y[:X]=y[:X]*np.sqrt(w)+x[-X:]*np.sqrt(1-w);y=rms(y,db);v=int(V*SR);return np.concatenate([y[-v:],y,y[:v]]),len(y)/SR
def cua(x,s):
    k=int(s*SR);x=x.copy();x[-k:]*=np.linspace(1,0,k)**1.5;return x
def pic(x,p=.9):return x*p/abs(x).max()
def tros(x,a,b):return x[int(a*SR):int(b*SR)]
R={}
# Motor que accelera: s'hi segueix l'explosió i es redreça a 150 Hz (4.500 rpm amb quatre cilindres)
y=tros(L(M+'r19.wav'),3.72,5);h=256;f=librosa.yin(np.pad(y,2048,mode='reflect'),fmin=70,fmax=230,sr=SR,frame_length=4096,hop_length=h)[8:]
f=np.where(f<125,f*2,f);f=np.where(f>250,f/2,f);from numpy.lib.stride_tricks import sliding_window_view as sw
f=np.median(sw(np.pad(f,8,mode='edge'),17),1);f=np.convolve(np.pad(f,8,mode='edge'),np.ones(17)/17,'valid');print('r19 Hz',f[::12].round().tolist())
fi=np.interp(np.arange(len(y))/h,np.arange(len(f)),f);fase=np.cumsum(fi)/SR;out=np.interp(np.arange(0,fase[-1],150/SR),fase,np.arange(len(y)));z=np.interp(out,np.arange(len(y)),y)
# volum parell
e=np.sqrt(np.convolve(z**2,np.ones(6615)/6615,'same'));z=z/np.maximum(e,e.max()*.2)*.2
R['motor']=bucle(z,.2)
R['ralenti']=bucle(tros(L(M+'ralenti.wav'),.05,4.95),.4)
R['moto']=bucle(tros(L(M+'moto.wav'),.05,4.95),.4);R['diesel']=bucle(tros(L(M+'camio.wav'),.05,4.95),.4)
R['heli']=bucle(tros(L(M+'heli.wav'),.05,4.95),.3);R['sirena']=bucle(tros(L(M+'sirena.wav'),.1,4.95),.35)
R['tren']=bucle(tros(L(M+'tren.wav'),.05,4.95),.8);R['mar']=bucle(tros(L(M+'mar.wav'),1,4.95),1.1,-19)
c=L(M+'claxon.wav');R['alarma']=bucle(tros(c,.98,2.02),.02)
# Derrapada: el so triat, repetit amb trossos encavalcats i una mica diferents
d=L(M+'derrapa.mp3');e=np.where(abs(d)>.03*abs(d).max())[0];d=d[e[0]:e[-1]];r=np.random.default_rng(5);T=int(3.2*SR);o=np.zeros(T+SR);g=int(.42*SR);p=0
while p<T:
    k=r.uniform(.93,1.07);q=np.interp(np.arange(0,len(d)-1,k),np.arange(len(d)),d);a=int(r.uniform(.04,max(.05,len(q)/SR-.46))*SR);q=q[a:a+g];q=q*np.sin(np.linspace(0,np.pi,len(q)));o[p:p+len(q)]+=q;p+=int(.17*SR)
R['derrapa']=bucle(o[int(.3*SR):T],.2)
# Xoc: el cop triat, i els trossos que cauen, de Kenney
x=L(M+'xoc.mp3');n=int(1.4*SR);y=np.zeros(n);a=x[:int(.3*SR)].copy();k=int(.1*SR);a[-k:]*=np.linspace(1,0,k);y[:len(a)]=a
for f_,t,v in[('impactGlass_medium_002',.2,.5),('impactMetal_light_003',.27,.35),('impactPlate_light_001',.42,.3),('impactGlass_light_001',.5,.3),('impactMetal_light_001',.68,.2)]:
    q=pic(L(K+f_+'.mp3'),v*abs(a).max());i=int(t*SR);m=min(len(q),n-i);y[i:i+m]+=q[:m]
R['xoc']=pic(cua(y,.2)),0
R['gavina']=pic(cua(L(M+'gavina.mp3'),.2),.8),0
R['campanes']=pic(cua(tros(L(M+'campanes.wav'),1.02,5),.9),.85),0
for i in range(4):R[f'pas{i}']=pic(L(K+f'footstep_concrete_00{i}.mp3')[:int(.35*SR)],.8),0
for i in range(3):R[f'sorra{i}']=pic(L(K+f'footstep_grass_00{i}.mp3')[:int(.35*SR)],.7),0
J={}
def fes(n):
    x,D=R[n];sf.write(f'fx/{n}.wav',x,SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'fx/{n}.wav','-ac','1','-c:a','libmp3lame','-b:a','72k',f'fx/{n}.mp3'],check=True);return n,[round(D,5),base64.b64encode(open(f'fx/{n}.mp3','rb').read()).decode()]
with ThreadPoolExecutor(4) as p:
    for n,v in p.map(fes,R):J[n]=v;print(n,v[0],len(v[1]))
open('../so-sorolls.js','w').write('// Sons gravats, tots CC0. Els autors són a ⋮ > Sobre el joc i al README\nSons.so('+json.dumps(J).replace('], ','],\n')+')\n')
