"""Retalla una cançó lliure de musica-lliure/musica i en fa so-ID.js. Les de LOOP (compassos per minut, primer temps) fan un tros que es pot repetir sense que es noti; les altres, senceres fins a 132 s.
Des de joc/musica: mkdir -p mus && python3 -I lliures.py ID   (cal ffmpeg i librosa). La carpeta mus/ és de treball i es pot esborrar"""
import librosa,numpy as np,soundfile as sf,subprocess,base64,sys
M='/mnt/project-files/musica-lliure/musica/';n=sys.argv[1]
y,sr=librosa.load(M+n+'.mp3',sr=44100,mono=False)
if y.ndim==1:y=np.stack([y,y])
LOOP={'punk':(120,.036),'funk':(99,.627%(60/99)),'ska':(110,.0697)}
def norm(x):
    r=np.sqrt((x**2).mean());g=min(.13/r,.97/abs(x).max()*1.6);return np.tanh(x*g/.97*1.0)*.97 if g*abs(x).max()>.97 else x*g
V=.1
if n in LOOP:
    bpm,f0=LOOP[n];P=60/bpm;m=librosa.feature.melspectrogram(y=y.mean(0),sr=sr,hop_length=441,n_mels=48);m=np.log(m+1e-3);fr=lambda t:int(round(t*100))
    dur=y.shape[1]/sr;best=None;e=m.mean(0);W=4*P
    for b in range(4,int(dur/P)-8):
        for bars in range(28,46,4):
            L=bars*4*P;s=f0+b*P
            if s+L+W+1>dur or s<W:continue
            a=m[:,fr(s-W):fr(s-W)+fr(2*W)];c=m[:,fr(s+L-W):fr(s+L-W)+fr(2*W)]
            if a.shape!=c.shape:continue
            q=abs(a-c).mean()-.0*bars-.1*e[fr(s):fr(s+L)].mean()+.3*max(0,.0)
            if best is None or q<best[0]:best=(q,s,bars,L)
    q,s,bars,L=best;i=int(round(s*sr));N=int(round(L*sr));X=int(.03*sr);print(n,'inici',round(s,2),'compassos',bars,'dur',L,'q',q)
    x=y[:,i:i+N].copy();w=np.linspace(0,1,X);x[:,:X]=x[:,:X]*np.sqrt(w)+y[:,i+N:i+N+X]*np.sqrt(1-w);x=norm(x);v=int(V*sr);x=np.concatenate([x[:,-v:],x,x[:,:v]],1);D=N/sr
else:
    e=np.where(abs(y).max(0)>.01)[0];y=y[:,e[0]:e[-1]];D=min(132,y.shape[1]/sr);x=norm(y[:,:int(D*sr)].copy())
    if D==132:k=int(5*sr);x[:,-k:]*=np.linspace(1,0,k)**1.5
    V=0;print(n,D)
sf.write(f'mus/{n}.wav',x.T,sr);subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'mus/{n}.wav','-codec:a','libmp3lame','-b:a','96k',f'mus/{n}.mp3'],check=True)
b=base64.b64encode(open(f'mus/{n}.mp3','rb').read()).decode();open(f'../so-{n}.js','w').write(f'Musica.so("{n}",{D:.5f},{V},"{b}")\n');print(len(b))
