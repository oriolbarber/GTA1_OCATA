# Places fetes a mà damunt del mapa generat. Ús: python3 placa.py mapa.js (fes.sh el crida després de gen.py; es pot repetir sense fer mal)
# Plaça d'Ocata: contorn, escales i parterres del plànol 1:1000; rajoles, bancs, plàtans, fanals, font i terrasses, de fotos del lloc
import sys,json,math
from pyproj import Transformer
LON,LAT,K=2.2950,41.4960,111320*math.cos(math.radians(41.48));T=Transformer.from_crs(25831,4326,always_xy=True)
def joc(x,y):
    lo,la=T.transform(x,y);return (lo-LON)*K*8,(LAT-la)*111320*8
def dec(q):
    x=y=0;r=[]
    for i in range(0,len(q),2):x+=q[i];y+=q[i+1];r.append((x,y))
    return r
A,B=joc(443384.79,4592416.61),joc(443406.51,4592423.76) # cantonades de dalt: nord-oest i nord-est
a=math.atan2(B[1]-A[1],B[0]-A[0]);W,H=188,214
# Mides en unitats del joc, amb l'origen a la cantonada nord-oest: u cap a Jaume I a l'est, v cap a Mestres Villà
P=dict(n="Plaça d'Ocata",x=round(A[0],1),y=round(A[1],1),a=round(a,4),w=W,h=H,
 llits=[[1,13,15,157],[173,13,14,157]],                                      # parterres [u,v,ample,llarg]
 vor=[-1,214,190,13],                                                       # vorera davant del mur, amb la vorada cap al carrer
 murs=[[2,212,84,212],[109,212,186,212],[84,195,84,212],[109,195,109,212]],  # mur blanc amb remat vermell
 font=[122,215],                                                             # font de nínxol blau, mirant al carrer
 bancs=[[v,s] for s in(0,1) for v in(45,91,137)],                        # davant de cada parterre
 arb=[41,70,41,115,41,160,147,70,147,115,147,160,62,194,134,194,64,42,122,42],
 fan=[79,205,114,205,24,114,164,114,70,10,113,10],
 taules=[[26,12,0],[41,12,0],[56,13,0],[34,28,0],[124,11,1],[140,11,1],[156,11,1],[146,27,1]]) # 0: cadires vermelles; 1: fosques
M=json.loads((s:=open(sys.argv[1]).read())[s.index('{'):s.rindex('}')+1]);cap=s[:s.index('{')]
def loc(x,y):
    x-=A[0];y-=A[1];return x*math.cos(a)+y*math.sin(a),y*math.cos(a)-x*math.sin(a)
def dins(x,y,m=0):
    u,v=loc(x,y);return -m<u<W+m and -m-46<v<H+m
t=[i for i in range(len(M['arb'])//3) if not dins(M['arb'][3*i],M['arb'][3*i+1],12)]
print('arbres trets',len(M['arb'])//3-len(t));M['arb']=[v for i in t for v in M['arb'][3*i:3*i+3]];M['arh']=[M['arh'][i] for i in t]
f=M['fan'];M['fan']=[v for i in range(0,len(f),3) if not dins(f[i],f[i+1],8) for v in f[i:i+3]]
n=len(M['zones']);M['zones']=[z for z in M['zones'] if not(z[0]=='p' and all(dins(x,y,45) for x,y in dec(z[1])))];print('gespa treta',n-len(M['zones']))
n=len(M['mur']);M['mur']=[q for q in M['mur'] if not(all(dins(x,y,38) for x,y in dec(q)))];print('murs trets',n-len(M['mur']))
M['placa']=[P];print(P['x'],P['y'],P['a'])
open(sys.argv[1],'w').write(cap+json.dumps(M,ensure_ascii=False,separators=(',',':'))+';\n')
