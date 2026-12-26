# Llegeix els SVG de l'ICGC i en treu línies (per estil), punts i textos en UTM31N
import re,glob,collections as C,pickle
L=C.defaultdict(list);P=[];T=[]
num=re.compile(r'-?\d+\.?\d*(?:e-?\d+)?')
def tile(f):
    m=re.search(r'_(\d+)_(\d+)\.svg',f);return int(m[1]),int(m[2])
for f in sorted(glob.glob('ct/V22_*_4*.svg')):
    X,Y=tile(f);s=open(f).read();S=500/1400
    s=re.sub(r'<style.*?</style>','',s,flags=re.S)
    for g in re.finditer(r'<g transform="matrix\(([^)]*)\)">\s*(.*?)</g>\s*(?=<g|</g|$)',s,re.S):
        a,b,c,d,e,h=map(float,g[1].split());w=lambda x,y:(X+(a*x+c*y+e)*S,Y+500-(b*x+d*y+h)*S)
        t=g[2]
        if '<path' in t:
            for p in re.finditer(r'<path d="([^"]*)"([^>]*)>',t):
                st=re.search(r'stroke="(#\w+)".*?stroke-width="([\d.]+)"',p[2])
                if not st:st=(0,'fill','0')
                da=re.search(r'dasharray="([^"]*)"',p[2]);k=(st[1],st[2],da[1] if da else '',re.search(r'linejoin="(\w+)"',p[2])[1] if 'linejoin' in p[2] else '',re.search(r'linecap="(\w+)"',p[2])[1] if 'linecap' in p[2] else '')
                for sub in re.split(r'(?=M)',p[1]):
                    n=list(map(float,num.findall(sub)))
                    if len(n)>=4:L[k].append([w(*q) for q in zip(n[::2],n[1::2])]+([w(*n[:2])] if 'Z' in sub else []))
    if '_LN_' in f:continue
    fo=''
    for t in re.finditer(r'<g font-family="\'([^\']*)\'"[^>]*?font-size="([\d.]+)"[^>]*>\s*<g(?: transform="matrix\(([^)]*)\)")? fill="(#\w+)"[^>]*>\s*<text(?: transform="matrix\(([^)]*)\)")?>\s*<tspan(?: x="([-\d.]+)[^"]*")?[^>]*>([^<]*)',s):
        a,b,c,d,e,h=map(float,(t[3] or t[5]).split());(P if '_PN_' in f else T).append((t[7],t[1],t[4],(a,b,c,d),(X+e*S,Y+500-h*S),t[2]))
pickle.dump((dict(L),P,T),open('ct.pkl','wb'))
if __name__=='__main__':
    for k,v in sorted(L.items(),key=lambda q:-len(q[1])):print(len(v),k)
    print(C.Counter((p[0],p[1],p[2],round((p[3][0]**2+p[3][1]**2)**.5,2),p[5]) for p in P).most_common(30))
    print(C.Counter((t[1],t[5]) for t in T));print(P[:3],T[:5])
