# Adreces amb número (carrer, número i punt) perquè qui comença triï on té la casa -> adreces.js
# Ús: python3 adreces.py CARPETA_DEL_JOC   (a la carpeta de treball de fes.sh, amb ov/address.parquet: get.py addresses/address)
# Font: CartoCiudad (Instituto Geográfico Nacional, CC BY 4.0), a través d'OpenAddresses i Overture Maps. Hi porta els carrers en majúscules i sense accents:
# es posa el nom del mapa del carrer que hi passa a prop i, si no n'hi ha cap, s'arregla amb ACC
import sys,json,re,math,unicodedata,collections,shapely,pyarrow.parquet as pq
from shapely.geometry import LineString,Point
from shapely import STRtree
s=open(sys.argv[1]+'/mapa.js').read();D=json.loads(s[s.index('{'):s.rindex('}')+1]);W,H=D['W'],D['H']
def dec(q):
    x,y=q[0],q[1];o=[(x,y)]
    for i in range(2,len(q),2):x+=q[i];y+=q[i+1];o.append((x,y))
    return o
E=[(D['noms'][e[5]],LineString(dec(e[6]))) for e in D['are'] if e[5]];T=STRtree([g for _,g in E])
MUN=['El Masnou','Alella','Teià','Premià de Dalt','Montgat']
sa=lambda t:''.join(c for c in unicodedata.normalize('NFD',re.sub(r'(?<=[lL])[·.](?=[lL])','',t)) if not unicodedata.combining(c)).upper()
VIA={'CALLE':'Carrer','AVENIDA':'Avinguda','AVINGUDA':'Avinguda','PLAZA':'Plaça','PLACA':'Plaça','PASEO':'Passeig','PASSEIG':'Passeig','PASAJE, PASADIZO':'Passatge','PASSATGE':'Passatge','CAMINO':'Camí','CARRETERA':'Carretera','VIA':'Carrer','JARDIN':'Jardins','RONDA':'Ronda','RAMBLA':'Rambla','BAIXADA':'Baixada','TRAVESIA':'Travessera','PARQUE':'Parc','CARRERO':'Carreró','CALLEJON':'Carreró','CUESTA':'Pujada','PUJADA':'Pujada','TORRENTE':'Torrent','LUGAR':'','URBANIZACION':'','DISEMINADOS':'-','DISEMINADO':'-','POLIGONO INDUSTRIAL':'','CARRER':'Carrer','CAMI':'Camí'}
BUIT=set("DE DEL DELS LA LES EL ELS D L I EN N CARRER AVINGUDA PASSEIG PASSATGE PLACA CAMI CARRETERA RAMBLA".split())
AB=dict(DR='DOCTOR',JOHN='',F='',PRESIDENT='',PINTOR='',CAPITA='',MOSSEN='',CIUTAT='',FRANSITORRA='',TRUC='TRUCH',PRINCIPAL='',FORTUNET='FURTUNET',SENYORS='',J='JAUME',OLFART='OLEART')
clau=lambda t:frozenset(AB.get(w,w) for w in re.split(r"[^A-Z0-9]+",sa(t)) if w not in BUIT)-{''}
# Paraules amb accent que no surten en cap nom del mapa
ACC={sa(w):w for w in "Ramon Maristany Agustí Àfrica Agrícola Constitució Cristòfol República Reina Església Llibertat Marcel·lina Mil·lenari Tèxtil Germà Güell Tarragó Jardí Teixidó Lluís Mossèn Pàrroc Doctor Núria Déu Màrtirs Sòl Félix Romà Marià Joan Pòlit Emili Rius Escardó Acàcies Magnòlies Avellaners Til·lers Pilós Guifré Humà Martí Canàries Pies Xarxars Farigola Ginebró Espígol Corb Isidre Bosco Onofre Cusí Vallès Penedès Sebastià Jeroni Mimoses Mediterrània Empedrat Ramón Capità Sant Sèneca València Màlaga Còrdova Múrcia Bòbila Tramuntana Òmnium Montsià Berguedà Empordà Priorat Bages Garraf Alt Baix Solsonès Ripollès Montseny Pirineus Canigó Pedraforca Turó Ràfols Àngel Antoni Cisa Lourdes Rossell Mare Pau Verge Vila Anna Garriga Miquel Ametllers Víctor Gaietà Aurèlia Mercè Maria Ferrer Mosset Estapé Pagès Noé Agell Genové Olivé Gumà Villà Reial Lleó Nau Esperança Òscar Bergantí Sectorial Domènech Farré Moragas Barceló Dalí Miró Picasso Tàpies Gaudí Casals Verdaguer Àusiàs March Llull Guimerà Muñoz Colón Colom Colònia Ponç Bernat Tallaferro Berlín Londres París Roma Lisboa Mèxic Perú Panamà Bogotà Xile Brasil Cuba Veneçuela".split()}
for n in D['noms']:
    for w in re.findall(r"[\w·]+",n):ACC.setdefault(sa(w),w)
PET={'DE','DEL','DELS','LA','LES','EL','ELS','I','EN','AL',"D'","L'"}
# Errades i noms repetits de la font
CANVI={"Carrer Pol·lacra Goleta Constanç":"Carrer Pol·lacra Goleta Constança","Carrer Val d'Aran":"Carrer de la Vall d'Aran","Passeig Roman Fabra":"Passeig de Romà Fabra","Carrer Josep Pujadas Truch":"Carrer de Josep Pujades i Truch","Carrer M. Aurèlia Capmany":"Carrer Maria Aurèlia Capmany","Carrer Pintor Domènech Farré":"Carrer del Pintor Domènec i Farré","Carrer Pintor Domènech Ferrer":"Carrer del Pintor Domènec i Farré","N-2":"Carretera Nacional II","Passeig Riera":"Passeig de la Riera","Plaça Ocata":"Plaça d'Ocata","Carrer Gaietà de Planellas":"Carrer de Gaietà Planella","Carretera Masnou A Granollers":"Carretera de Granollers al Masnou","Carrer Josep Pujades i Truch":"Carrer de Josep Pujades i Truch"}
def maco(st):
    v=next((k for k in sorted(VIA,key=len,reverse=True) if sa(st).startswith(k+' ')),None);r=st[len(v)+1:] if v else st;V=VIA.get(v,'')
    r=re.sub(r"\((.*?)\)",r"\1",r).strip();m=re.match(r"(.*?),? (LA|LES|EL|ELS|DEL|DELS|DE LA|DE L'|L'|A)$",r) # article al final
    if m:r=m[2].replace('DE ','').replace('DEL','EL').replace('L\' ','L\'')+('' if m[2].endswith("'") else ' ')+m[1] if m[2]!='A' else m[1]
    o=[]
    for w in r.split():
        a,b=(w[:2],w[2:]) if w[1:2] in("'",'’') else ('',w);k=sa(b)
        if k in PET or k in('XXIII','XIII','II'):t=b.lower() if k in PET else k
        else:t='-'.join(ACC.get(sa(q),q.capitalize() if not re.search('[À-ú]',q) else q.capitalize()) for q in b.split('-'))
        o.append(a.lower()+t if a else t)
    if o and o[-1]=='i':o[-1]='I'
    if not o:return V
    t=' '.join(o)
    if V:return V+' '+(re.sub('^de el(s?) ',r'del\1 ','de '+t) if re.match("(la|les|els?) |l'",t) else t)
    return t[0].upper()+t[1:]
G=collections.defaultdict(list)
for x in pq.read_table('ov/address.parquet').to_pylist():
    n=str(x['number'] or '');m=x['address_levels'][0]['value']
    if not re.match(r'\d+$',n) or int(n)==0 or m not in MUN[:4] or re.match('DISEMINADO|CARRETERA C-32|LUGAR PP',x['street']):continue
    p=shapely.from_wkb(x['geometry']);X,Y=(p.x-2.295)*W/.0418,(41.496-p.y)*H/.026
    if 60<X<W-60 and 60<Y<H-60:G[m,x['street']].append((int(n),str(x['unit'] or '').strip().upper(),X,Y))
R=collections.defaultdict(dict);sense=collections.Counter()
for (m,st),l in sorted(G.items()):
    v=next((k for k in sorted(VIA,key=len,reverse=True) if sa(st).startswith(k+' ')),'');k=clau(st[len(v):]);V=collections.Counter()
    for *_,x,y in l[:80]:
        P=Point(x,y)
        for j in T.query(P,predicate='dwithin',distance=400):
            q=clau(E[j][0]);u=len(q&k)/max(1,len(q|k))
            if u>=.6 and (E[j][0].split()[0]==VIA.get(v) or VIA.get(v)=='Carrer' or not(E[j][0].startswith('Carrer') and VIA.get(v) in('Plaça','Passatge'))):V[E[j][0]]+=u*u/(1+E[j][1].distance(P)/40)
    nom=V.most_common(1)[0][0] if V else maco(st);nom=CANVI.get(nom,nom)
    if not V:sense[m,st,nom]+=len(l)
    for n,u,x,y in l:R[MUN.index(m),nom].setdefault((n,u),(x,y))
# El mateix carrer amb dos noms del mapa (Carrer Navarra i Carrer de Navarra): es queda el que té més números
K=collections.defaultdict(list)
for (m,n) in R:K[m,n.split()[0],clau(n)].append(n)
for (m,_,_),l in K.items():
    l.sort(key=lambda n:-len(R[m,n]))
    for n in l[1:]:
        for q,p in R.pop((m,n)).items():R[m,l[0]].setdefault(q,p)
out=[];tot=0
for (m,n),d in sorted(R.items(),key=lambda q:(q[0][0],sa(q[0][1]))):
    # la lletra (bloc, bis) només es diu si no és al mateix punt que el número
    net={}
    for (a,u),p in sorted(d.items()):
        if u and re.match(r'[A-Z0-9]{1,3}$',u) and all(math.dist(p,q)>40 for (b,_),q in net.items() if b==a):net[a,u if (a,'') in d or sum(b==a for b,_ in d)>1 else '']=p
        elif not u:net[a,u]=p
        elif not any(b==a for b,_ in net):net[a,'']=p
    x0=y0=0;q=[]
    for x,y in net.values():x,y=round(x),round(y);q+=[x-x0,y-y0];x0,y0=x,y
    out.append([m,n,' '.join(f'{a}{u}' for a,u in net),q]);tot+=len(net)
open(sys.argv[1]+'/adreces.js','w').write("// Adreces del Masnou i dels voltants. Es genera amb mapa/adreces.py. © Instituto Geográfico Nacional (CartoCiudad), CC BY 4.0 scne.es, adaptat; OpenAddresses i Overture Maps\n// a: [municipi, carrer, números, punts (el primer i, després, diferències)]\nconst ADRECES="+json.dumps({'mun':MUN[:4],'a':out},ensure_ascii=False,separators=(',',':'))+';\n')
print(len(out),'carrers',tot,'números')
if '-v' in sys.argv:
    for k,n in sense.items():print(n,*k,sep=' | ')
    print([o[1] for o in out if o[0]==0])
