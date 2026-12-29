/* El telèfon: una pantalla d'inici amb aplicacions, que es fa servir sense aturar el joc.
   Missatges: a qui coneixes (missions, festivals, port...) li dones el número i li pots escriure. Banc: pagar amb els diners del compte.

   Per afegir una aplicació n'hi ha prou amb una entrada a APPS (al final del fitxer):
     n, svg, col   nom, dibuix de la icona i els dos colors del seu fons
     avisos()      si hi és, el número de la rodona vermella
     pinta(c,boto) omple la pantalla: c és la part de dalt (text) i boto(text, detall, què fa, marca) afegeix una opció a sota
     viu()         si hi és, es crida a cada pas per posar al dia el que canvia sol, sense refer els botons
     colors        a index.html, #tel[data-app=id]{--fons, --tinta, --clar}

   index.html li passa el que necessita (K) i crida pas(dt), condueix(c,dt), figures(), xerres() i, amb el teclat, tecla(k).

   Per afegir un contacte n'hi ha prou amb una entrada a GENT:
     nom, col   com surt al telèfon i color de la seva xapa
     nou()      cert quan ja us coneixeu. Es mira cada segon, també a les partides d'abans
     q()        el personatge del joc (aspecte i lloc on és habitualment); mentre és amb tu porta absent:1 i no es dibuixa allà
     mis        missions en què fa falta: mentre en dura una, no es mou del seu lloc
     on()       {x,y,t}: on és ara i com ho diu. Sense x, només ho diu
     hola, com, si, ve, soc, adeu   el que escriu: en donar-te el número, si li preguntes com va, si accepta quedar, si et porta el cotxe, quan ja hi és i quan se'n va
     sol        si hi és, el que contesta a tot: no es deixa veure
   El Número ocult truca de tant en tant, quan no es fa cap missió, i encarrega les feines de MIS.telefon(). Si no se li contesta, se li pot demanar feina per missatge.
   Desat: S.tel = {c: {id: {n: missatges per llegir, m: [{j: 1 si és teu, t: text, x, y, n: lloc que es pot marcar al mapa}]}}, p: [ids que tenien alguna cosa a mitges], q: segons per a la pròxima trucada, o: 1 si l'ocult ja ha trucat}
   S.mov = [{t: concepte, n: euros que entren o surten del compte}], els darrers moviments del banc · S.pagam: com es paga (cobra, a index.html) */
function Telefon(K){
'use strict';
const{P,G,$}=K,{random,floor,round,min,max,abs,hypot,atan2,cos,sin,PI}=Math,tria=a=>a[floor(random()*a.length)],lluny=(a,b)=>hypot(a.x-b.x,a.y-b.y);
// cita: segons que triga a arribar (mínim, màxim) i quant s'espera · fel i felLloc: felicitat de trobar-vos al carrer o en un lloc per passar-s'ho bé, un cop cada descans · cotxe: segons fins que surt (mínim, màxim) · aprop: a quina distància pel carrer se'l comença a veure venir · v: velocitat · guarda: missatges de cada contacte
const TEL={cita:[14,40],espera:240,fel:8,felLloc:16,descans:300,cotxe:[6,22],aprop:1500,v:190,guarda:40,camina:44,/* trucades del Número ocult: segons de joc fins a la primera, entre trucades, després de penjar-li i quant sona */truca:[45,240,420,17]};
const mis=()=>K.S.mis?.fets||{},gus=k=>K.S.gus?.[k]>0,F=K.MIS.FESTIVALS,festa=()=>Object.values(F).find(f=>f.muntat),lloc=id=>K.PASSAHO.find(z=>z.id==id),amb=(q,t)=>q?{x:q.x,y:q.y,t}:{t};
const figura=n=>K.MIS.figures().find(q=>q.n===n);
const GENT={
 annie:{nom:'Annie',col:'#d9530f',mis:['noia','tresor'],nou:()=>mis().noia||mis().annieP,q:()=>K.MIS.NOIA,on:()=>K.MIS.ANP.hi?{x:K.MIS.ANP.x,y:K.MIS.ANP.y,t:'Al port, al costat de la barca vermella. Vine!'}:K.S.mis?.sos?{x:K.S.mis.sos.vx,y:K.S.mis.sos.vy,t:'Aturada al mig del carrer. Sí, un altre cop sense benzina. No riguis'}:{t:tria(['Conduint i mirant l\'agulla del dipòsit, t\'ho juro','A la benzinera. Aquesta vegada he arribat jo sola!','Fent una cigarreta amb vistes al mar'])},
  hola:'Soc l\'Annie! Desa\'t el número, que tal com vaig de benzina ens tornarem a veure',com:['Bé! Mig dipòsit i mig paquet de tabac','Avui no m\'he quedat tirada. Encara','He après a mirar l\'agulla. Més o menys'],si:['Vinc! Si la benzina vol','Fet! Hi vaig a peu, per si de cas'],ve:['Vinc! Mira que ara la que porta el cotxe soc jo','D\'acord. Té benzina, oi?'],soc:'Ei! Soc aquí!',adeu:'Apa, me\'n vaig!'},
 nutri:{nom:'El Nutri',col:'#c2500a',mis:[],nou:()=>P.abr?.f,q:()=>({...(festa()?.nutri||{n:.97}),roba:'#19191d',pell:'#e5b48c',cab:'#e8640e',pan:'#b3202c',cresta:1,gran:1.12}),casa:()=>festa()?.nutri,on:()=>{const f=festa();return f?amb(f.nutri,`A ${f.nom}, amb les cerveses ben fresques`):{t:'Comprant cerveses per al proper festival'}},
  hola:'SOC EL NUTRI!! Si vols cervesa o una abraçada, escriu-me',com:['DE CONYA!! T\'envio una abraçada per telèfon','Afònic, però feliç','Se m\'ha punxat una roda del carretó. Punk és això'],si:['VINC!! Prepara les costelles','Hi seré! Porto l\'abraçada posada'],ve:['VINC!! Que hi puc posar la meva música?','El teu cotxe? Mare meva, quin honor'],soc:'ABRAÇADA!!',adeu:'Visca el punk!'},
 aleix:{nom:'Aleix',col:'#1f8a9c',mis:['picant'],nou:()=>mis().picant||K.MIS.ara()?.don?.includes(0),q:()=>K.MIS.AMICS[0],on:()=>amb(K.MIS.AMICS[0],'A l\'hort del carrer Agricultura, regant bé. No com altres'),
  hola:'Hola, soc l\'Aleix, el dels pebrots bons',com:['Bé, si no fos per l\'Az','Els meus pebrots creixen. Els seus, no ho sé','Hem estat cinc minuts sense discutir. Rècord'],si:['Vinc. Però no ho diguis a l\'Az','Hi vaig, i així em descansa el cap'],ve:['Vinc. Jo sí que sé conduir','D\'acord, però no hi pujo l\'Az'],soc:'Has vist l\'Az? Millor',adeu:'Torno a l\'hort'},
 az:{nom:'Az',col:'#d8482f',mis:['picant'],nou:()=>mis().picant||K.MIS.ara()?.don?.includes(1),q:()=>K.MIS.AMICS[1],on:()=>amb(K.MIS.AMICS[1],'A l\'hort, vigilant que l\'Aleix no ho espatlli tot'),
  hola:'Soc l\'Az. No facis cas del que t\'hagi escrit l\'Aleix',com:['Bé! L\'Aleix diu que no, però sí','Discutint. O sigui, normal','Els meus pebrots ja piquen de lluny'],si:['Vinc! L\'Aleix diu que faré tard. Ja veurà','Hi seré abans que l\'Aleix trobi les sabates'],ve:['Vinc! Condueixo molt millor que l\'Aleix','Ja hi vaig. L\'Aleix es queda regant'],soc:'He arribat, i sense perdre\'m!',adeu:'Me\'n vaig, que l\'Aleix regarà massa'},
 pablo:{nom:'Pablo',col:'#3d4a5c',mis:['crancs'],nou:()=>mis().crancs||K.MIS.ara()?.id=='crancs',q:()=>lloc('gu3')?.qui,on:()=>amb(lloc('gu3')?.qui,'Al Wimpi. Tu no preguntis i vine a sopar'),
  hola:'Soc el Pablo, del Wimpi. Aquest número, només per a coses de marisc',com:['Tot tranquil. Massa tranquil','M\'he fet un tatuatge nou. Un cranc','La cuina treu fum, o sigui que bé'],si:['Vinc. Sola, eh?','Hi seré. Portaré jaqueta'],ve:['Dona\'m un moment i te\'l porto','Vinc. No miraré el maleter'],soc:'Soc aquí. Ningú m\'ha seguit',adeu:'Torno a la cuina'},
 eva:{nom:'Eva',col:'#2f8f83',mis:['crancs'],nou:()=>mis().crancs||K.MIS.ara()?.id=='crancs',q:()=>figura(.31),on:()=>amb(figura(.31),'A la porta del Wimpi, amb el Pablo fent-se l\'interessant'),
  hola:'Hola! Soc l\'Eva, del Wimpi. Quan vulguis taula, m\'escrius',com:['Molt bé! Avui la plaça és plena','Cansada, però amb ganes de sortir','El Pablo torna a parlar de crancs. Ajuda'],si:['Sí! Em ve molt de gust','Vinc de seguida!'],ve:['Vinc! M\'agrada el teu cotxe','És clar! Ja surto'],soc:'Ja soc aquí! Quina alegria',adeu:'Me\'n torno, que hi ha feina!'},
 pescador:{nom:'Pescador',col:'#0b6fa4',mis:['crancs'],nou:()=>mis().crancs||K.MIS.ara()?.id=='crancs'&&K.MIS.ara().f>0,q:()=>K.MIS.PORTPEIX,on:()=>amb(K.MIS.PORTPEIX,'Al moll. On vols que sigui?'),
  hola:'Aquest és el meu número. Peix, quan vulguis. Del paquet, ni una paraula',com:['La mar, plana','Han picat dos sards i una sabata','Fa olor de garbí'],si:['Vinc. A pas de pescador','D\'acord, plego la canya'],ve:['Vinc. Farà una mica d\'olor de peix','Fa anys que no porto res sense rem. Vinc'],soc:'Aquí em tens',adeu:'Torno al moll, que el peix no espera'},
 trena:{nom:'Trenatroman',col:'#e8181e',mis:[],nou:()=>gus('trena'),q:()=>K.MIS.trena,on:()=>amb(K.MIS.trena,'Pel port, cantant! Segueix la guitarra'),
  hola:'Trena-tró! Soc el Trenatroman. Desa\'t el número i no et faltarà mai una cançó',com:['Amb el nas més vermell que mai!','Trena-tró, trena-tró!','Una corda trencada, però en queden cinc'],si:['Vinc cantant! Trena-tró!','Hi seré! La guitarra també'],ve:['Vinc! Cantaré tot el camí','El teu cotxe té ràdio? Tant és, canto jo'],soc:'Trena-tró! Soc aquí!',adeu:'Me\'n torno al port, cantant!'},
 ali:{nom:'Ali',col:'#b0123c',mis:[],nou:()=>gus('rosa')||gus('barret')||K.S.rosa,q:()=>K.NITS.ali.ali,on:()=>{const q=K.NITS.ali.ali;return q.hi?amb(q,'Al port, amb roses i barrets. Passa a veure\'m!'):{t:'Buscant roses fresques. A la nit em trobaràs al port'}},
  hola:'Hola, amiga! Soc l\'Ali. Per a roses i barrets, escriu-me quan vulguis',com:['Molt bé, amiga! Avui he venut quatre barrets','Una mica cansat, però content','Porto sis barrets al cap. Fa calor!'],si:['Vinc, amiga! Et guardo una rosa','És clar que sí! Ara vinc'],ve:['Vinc, amiga! Vaig amb compte','El teu cotxe? El cuidaré com una rosa'],soc:'Hola, amiga! Ja soc aquí',adeu:'Fins aviat, amiga!'},
 punk:{nom:'Cal Àngel',col:'#c2185b',mis:['punk'],nou:()=>mis().punk,q:()=>F.punk.zona?.qui,on:()=>amb(F.punk.zona?.qui,'A la porta de Cal Àngel, com sempre'),
  hola:'Aquí Cal Àngel! Gràcies per portar els altaveus d\'OcataPunk. Desa\'t el número',com:['Encara em xiulen les orelles del concert','Bé! Ja pensem en el festival de l\'any que ve','Fent tapes i escoltant punk'],si:['Vinc! Tanco i surto','Fet! Ens hi veiem'],ve:['Vinc! Si vaig portar un camió, porto el teu cotxe','D\'acord, però trio jo la música'],soc:'Ei! Oi! Soc aquí!',adeu:'Torno al bar!'},
 dub:{nom:'El Voramar',col:'#1f8a4c',mis:['dub'],nou:()=>mis().dub,q:()=>F.dub.zona?.qui,on:()=>amb(F.dub.zona?.qui,'Davant del Voramar, amb bona música'),
  hola:'Bones! Som els del Voramar. Gràcies per l\'equip de so d\'OcataDub. Quedem en contacte',com:['Tranquils, amb els greus ben posats','Bé, molt bé. Tot flueix','Mirant el mar i posant discos'],si:['Vinc, sense pressa però vinc','I tant! Ens hi veiem'],ve:['Vinc. A poc a poc i bona música','Te\'l porto, tranquil·lament'],soc:'Bones! Ja soc aquí',adeu:'Me\'n torno al Voramar. Pau!'},
 caravel:{nom:'Caravel',col:'#24527a',mis:[],nou:()=>K.S.mis?.barca?.c>0,q:()=>lloc('gu2')?.qui,on:()=>amb(lloc('gu2')?.qui,'Al Caravel, parant taules'),
  hola:'Hola! Som els del Caravel. T\'escriurem quan hi hagi partit',com:['Nerviosos, que el Barça sempre fa patir','Bé! El menú d\'avui, boníssim','Traient la bufanda de l\'armari'],si:['Vinc! Si no hi ha partit','D\'acord, plego el davantal i surto'],ve:['Vinc! Hi puc posar la bufanda?','Fet, ara te\'l porto'],soc:'Visca el Barça! Ja soc aquí',adeu:'Me\'n torno, que hi ha taules'},
 sergent:{nom:'El sergent',col:'#1f3a6e',mis:['mur'],nou:()=>mis().mur||K.MIS.ara()?.id=='mur',q:()=>({roba:'#1d2f57',pan:'#141d33',pell:'#dba981',cab:'#3a2a1e',gorra:'#0a1a3c',n:.71}),on:()=>{const z=K.ZONES.find(z=>z.k=='comi');return z?amb(z,'A comissaria. I tu, on hauries de ser?'):{t:'De servei'}},
  hola:'No em desis com a «sergent». Bé, tant és. Del mur, ni piu',com:['Quin mur? Jo no sé res de cap mur','Molta feina. Una part, per culpa teva','Oficialment, bé'],si:['Vinc. De paisà. Bé, gairebé','D\'acord, però jo no hi he estat'],ve:['Te\'l porto. I respectaré els semàfors, no com tu','Vinc. Els papers són en regla, oi?'],soc:'Bona tarda. Circulem, circulem',adeu:'Torno al servei'},
 jordi:{nom:'Jordi',col:'#0b62ad',mis:[],nou:()=>K.NAVEGA.C.fase>0,q:()=>K.NAVEGA.JORDI,no:()=>K.NAVEGA.C.fase>0&&K.NAVEGA.C.fase<5&&'Primer acaba de preparar el patí, que t\'espero al club',on:()=>K.NAVEGA.obert()?amb(K.NAVEGA.JORDI,'Al Club Ocata Vent. Fa garbí, vine a navegar!'):{t:'A casa, plegant veles. El club obre de dia'},
  hola:'Soc en Jordi, del Club Ocata Vent. T\'avisaré si entra bon vent',com:['Garbí de força tres. Perfecte!','Bé! Avui, un patí bolcat i moltes rialles','Amb sal fins a les celles'],si:['Vinc! El vent va a favor','Fet! Deixo la vela i surto'],ve:['Vinc! Amb quatre rodes no hi estic avesat','Ara surto, vent en popa'],soc:'Bon vent! Ja soc aquí',adeu:'Torno al club. Bon vent!'},
 thais:{nom:'Thaïs',col:'#d6336c',mis:[],nou:()=>K.S.verm?.n>0,q:()=>({...K.NAVEGA.THAIS,seu:0,balla:null,extres:{cap:['rossa'],pit:['collaret','faldilla']}}),casa:()=>K.NAVEGA.THAIS,no:()=>K.NAVEGA.hiSon()&&'Ara som a la platja fent el vermut. Vine tu!',on:()=>K.NAVEGA.festa()?amb(K.NAVEGA.THAIS,`Al port, ballant amb en David a ${K.NAVEGA.festa()}. Vine!`):K.NAVEGA.hiSon()?amb(K.NAVEGA.ZVER,'A la platja amb en David, al costat de l\'Ocata Vent, fent el vermut. Queden patates!'):{t:'A casa. El dia que tornis a sortir en patí, ens trobaràs a la platja'},
  hola:'Soc la Thaïs! Quin vermut més bo. El dia que tornis a navegar, el repetim',com:['Molt bé! Pensant ja en el pròxim vermut','Amb sorra a les sabates i ganes de platja','De meravella. T\'envio una abraçada de les fortes'],si:['Vinc! Porto patates?','I tant! Ara surto'],ve:['Vinc! Poso música pel camí','Fet! Ara te\'l porto'],soc:'Ja soc aquí! Abraçada!',adeu:'Me\'n vaig, que en David m\'espera. Un petó!'},
 maleti:{nom:'El del maletí',col:'#23262e',mis:['maleti'],nou:()=>mis().maleti||K.MIS.ara()?.id=='maleti'&&K.MIS.ara().f>0,q:()=>K.MIS.CAMP.HOME,on:()=>amb(K.MIS.CAMP.HOME,'A prop del caixer, com sempre. Mirant com treuen diners'),
  hola:'Aquest número l\'esborres si algú t\'ho demana. Del maletí, ni una paraula',com:['Bé. L\'esport és salut','M\'he comprat un altre maletí. Els gasto molt','Nerviós. Diumenge tornem a jugar'],si:['Vinc. Sense maletí, tranquil·la','D\'acord. Sigues discreta'],ve:['Te\'l porto. No obris el maleter','Vinc. Jo conduint soc molt net'],soc:'Aquí em tens. No em coneixes',adeu:'No ens hem vist'},
 antiquari:{nom:'L\'antiquari',col:'#7a4a1e',mis:['tresor','santpere'],nou:()=>mis().tresor,q:()=>K.MIS.ANTIQ,on:()=>({t:'A la botiga, netejant monedes amb un raspall de dents'}),
  hola:'Soc l\'antiquari del moll. El cofre ja és a la vitrina. Si trobes res més al fons, truca\'m',com:['Envoltat de pols. O sigui, molt bé','He venut un gerro del 1700. O del 1970, no n\'estic segur','Mirant mapes amb la lupa'],si:['Vinc. A poc a poc, que porto un rellotge del 1800','Amb molt de gust. Porto la lupa'],ve:['Te\'l porto. Aquest cotxe algun dia serà una antiguitat','Vinc. Condueixo com si portés porcellana'],soc:'Ja hi soc. Quina peça, aquest lloc!',adeu:'Torno amb les meves andròmines'},
 arbitre:{nom:'L\'àrbitre',col:'#8a6d00',mis:['maleti'],nou:()=>mis().maleti,q:()=>K.MIS.CAMP.ARBITRE,on:()=>({t:'Repassant el reglament. La part dels penals me la sé molt bé'}),
  hola:'Soc l\'àrbitre. Jo només xiulo el que veig, eh? Gràcies pel... material',com:['Afònic de tant xiular','M\'he canviat el cotxe! No preguntis com','Era penal. Claríssim'],si:['Vinc. Xiulo l\'inici d\'aquí a una estona','D\'acord. Sense targetes'],ve:['Vinc! I si corres massa, targeta groga','Te\'l porto, a joc net'],soc:'Piiip! Ja soc aquí',adeu:'Final del partit. Adeu!'},
 encarna:{nom:'Encarna',col:'#b5492b',mis:[],nou:()=>mis().petanca,q:()=>K.MIS.ENCARNA,on:()=>amb(K.MIS.ENCARNA,'A les pistes de Pau Claris, on vols que sigui?'),
  hola:'Soc l\'Encarna, la de la petanca. Quan vulguis la revenja, ja saps on soc',com:['Molt bé, reina. Avui les boles rodaven soles','El genoll em fa mal, però el braç, no','Prenent un cafè. Vine i en fem una'],si:['Vinc, però porto les boles','Hi vaig. A poc a poc, eh?'],ve:['Jo, conduir? Tinc el carnet del 1961. Vinc!','Te\'l porto. En primera, però te\'l porto'],soc:'Ja soc aquí, maca',adeu:'Me\'n torno a la pista, que m\'esperen'},
 quim:{nom:'Quim',col:'#1f8f45',mis:['marley'],nou:()=>mis().marley||K.MIS.ara()?.id=='marley',q:()=>K.MIS.QUIM?.qui,on:()=>amb(K.MIS.QUIM?.qui,'A prop de La Calàndria, amb els dits plens de pintura'),
  hola:'Soc en Quim, el dels esprais. Desa\'t el número i que no s\'apagui el reggae',com:['Tot flueix. One love','Buscant parets. Amb permís, eh?','No em surt la pintura verda de les ungles'],si:['Vinc! Porto els esprais?','I tant, sense presses'],ve:['Vinc! No el pintaré, t\'ho prometo','El teu cotxe? El duré com una seda'],soc:'Ei! Ja soc aquí',adeu:'Me\'n vaig, que tinc una paret a mitges'},
 ocult:{nom:'Número ocult',col:'#3a3a3a',mis:[],nou:()=>mis().paquets||mis().port||tel().o,feina:1,hola:'Aquest número no existeix. Si vols feina, demana-me-la',com:['No fem amics','Preguntes massa'],on:()=>({t:'No t\'importa'}),sol:['Tu i jo no ens hem de veure mai','Jo no surto. Truco']}};
const IDS=Object.keys(GENT);

/* ---------- Dades ---------- */
let S0=null,fora=[],cua=[],escriu={},tick=0,anuncis=[],obert=false,pant={v:'inici'},canvi=1,ops=[];
const tel=()=>K.S.tel||(K.S.tel={c:{},p:[]}),fil=id=>tel().c[id],coneguts=()=>IDS.filter(id=>fil(id)),perLlegir=()=>coneguts().reduce((a,id)=>a+(fil(id).n||0),0);
const desaP=()=>{tel().p=fora.filter(o=>o.f!='marxa').map(o=>o.id);K.desa()};
function posa(id,m){const f=fil(id);if(!f)return;f.m.push(m);if(f.m.length>TEL.guarda)f.m.splice(0,f.m.length-TEL.guarda);canvi=1}
// Un missatge que t'arriba. El so i l'avís, només si no el veus arribar
function rep(id,t,on){posa(id,{t,...(on&&on.x!=null&&lluny(on,P)>150?{x:round(on.x),y:round(on.y),n:on.n||''}:{})});const veu=obert&&pant.id==id;if(!veu){fil(id).n=(fil(id).n||0)+1;anuncis.push(`${GENT[id].nom}: ${t}`)}K.nota(...(veu?[988]:[1318,1318,1568]));if(!veu)K.vibra()}
// Contesta al cap d'un moment, com si escrivís. fes: què passa llavors
function contesta(id,t,on,fes){escriu[id]=(escriu[id]||0)+1;canvi=1;cua.push({id,t:min(3.2,1+t.length*.022),fes:()=>{escriu[id]--;rep(id,t,on);fes?.()}})}
const envia=(id,t)=>{posa(id,{j:1,t});K.nota(1175)};

/* ---------- On ---------- */
const carrer=(x,y)=>K.viaProp(x,y,700,e=>e.n)?.e.n||'',minus=n=>/^(Carrer|Camí|Passeig|Passatge|Torrent|Avinguda|Plaça|Carretera|Riera|Ronda|Rambla|Travessera|Baixada)/.test(n)?n[0].toLowerCase()+n.slice(1):n;
function a(n){n=minus(n);return/^(carrer|camí|passeig|passatge|torrent)/.test(n)?'al '+n:/^avinguda/.test(n)?"a l'"+n:/^(plaça|carretera|riera|ronda|rambla|travessera|baixada)/.test(n)?'a la '+n:/^El /.test(n)?'al '+n.slice(3):/^Cinema /.test(n)?'al cinema '+n.slice(7):/^Llibreria /.test(n)?'a la llibreria '+n.slice(10):/^La /.test(n)?'a '+n:/^aquest/.test(n)?'a '+n:'al '+n}
// Un lloc lliure a la vorera, el més a prop possible de (x,y)
function vora(x,y,l=500){const v=K.viaProp(x,y,l,K.circulable);if(!v)return null;const p=K.punt(v.e,v.t),s0=(x-p.x)*-p.dy+(y-p.y)*p.dx>0?1:-1;
 for(let k=0;k<40;k++){const s=k%2&&k>7?-s0:s0,t=v.t+(k%4<2?1:-1)*floor(k/4)*13;if(t<8||t>v.e.L-8)continue;const[X,Y]=K.vorera(v.e,t,s);if(!K.topa(X,Y,5)&&!K.enTanca(X,Y)&&!K.ZONES.some(z=>z.qui&&lluny(z.qui,{x:X,y:Y})<9)&&!fora.some(o=>o.q&&lluny(o.q,{x:X,y:Y})<10))return{x:X,y:Y,e:v.e,t,s}}return null}
const LLOCS=()=>{const l=[],hi=(n,o,z)=>{if(o)l.push({n,x:o.x,y:o.y,z})};hi('Aquí mateix',P.car||P);if(G.dest)hi('Al destí del mapa',G.dest);hi('A casa meva',K.CASA);
 return[...l,...K.PASSAHO.map(z=>({n:z.n,x:z.x,y:z.y,z})).sort((p,q)=>lluny(p,P)-lluny(q,P))]};

/* ---------- Quedar ---------- */
const marca=o=>{const q=GENT[o.id].casa?GENT[o.id].casa():GENT[o.id].q?.();if(q){if(o.absent&&o.absent!=q)o.absent.absent=0;o.absent=q;q.absent=1}},torna=o=>{if(o.absent)o.absent.absent=0;o.absent=null};
const ocupat=id=>GENT[id].mis.includes(K.MIS.ara()?.id)&&'Ara no puc, que tenim una feina a mitges!'||GENT[id].no?.()||id=='annie'&&K.S.mis?.sos&&'No puc moure\'m: torno a estar sense benzina!'||'';
const aspecte=id=>{const q=GENT[id].q()||{};return{pell:'#e0ac7e',cab:'#2a1c14',roba:'#3f74b5',...q,absent:0,fa:null,balla:null,cer:null,regal:null,extres:q.extres&&{...q.extres},v:0,ph:0}};
const entre=(d,[a,b],v)=>max(a,min(b,d/v));
function quedem(id,l){const g=GENT[id];envia(id,l.n=='Aquí mateix'?'Ens veiem aquí on soc?':l.z?`Ens veiem ${a(l.n)}?`:l.n=='A casa meva'?'Ens veiem a casa meva?':`Ens veiem ${a(carrer(l.x,l.y)||'aquest punt del mapa')}?`);pant.m=null;
 if(g.sol)return contesta(id,tria(g.sol));const no=ocupat(id);if(no)return contesta(id,no);if(G.est)return contesta(id,'Tens la policia al darrere! Despista-la i en parlem');
 const v=vora(l.x,l.y);if(!v||P.sub&&l.n=='Aquí mateix')return contesta(id,'Uf, allà no hi sé arribar. Digues-me un altre lloc');
 const n=l.z?l.n:carrer(v.x,v.y),de=g.on();treu(id);const o={id,k:'cita',f:'ve',x:v.x,y:v.y,v,n,z:l.z,t:entre(de.x==null?1500:lluny(de,v),TEL.cita,130)};fora.push(o);desaP();contesta(id,tria(g.si),{x:v.x,y:v.y,n})}
// Arriba caminant per la vorera si hi ets a prop i ho veuries; si no, ja hi és quan hi arribes
function arribaCita(o){o.q={...aspecte(o.id),x:o.x,y:o.y,a:0};marca(o);o.f='espera';o.t=TEL.espera;o.cami=[];const{e,t,s}=o.v;
 if(lluny(P,o)<K.vistaR()+60){const d=t>e.L/2?-1:1;for(let u=min(t,e.L-t,0)||0,k=0;k<34;k++){u=t+d*k*18;if(u<6||u>e.L-6)break;const[x,y]=K.vorera(e,u,s);if(K.topa(x,y,4)||K.enTanca(x,y))break;o.cami.unshift([x,y])}if(o.cami.length>2){[o.q.x,o.q.y]=o.cami.shift();o.cami.push([o.x,o.y]);o.f='camina'}}
 if(o.f=='espera')rep(o.id,`Ja soc ${a(o.n||'lloc')}!`,o)}
function treu(id){const o=fora.find(o=>o.id==id);if(!o)return;if(o.c)atura(o);torna(o);if(o.q)vianant(o);fora.splice(fora.indexOf(o),1);desaP()}
// Se'n va caminant, com un vianant més
function vianant(o){const q=o.q;if(!q||q.fi)return;q.fi=1;const g=K.creaGent(q.x,q.y,{roba:q.roba,pell:q.pell,cab:q.cab,pan:q.pan,afro:q.afro,extres:q.extres});g.a=q.a;o.q=null}

/* ---------- El teu cotxe ---------- */
// Els teus vehicles: els que són al carrer (c) i els desats en un garatge (g)
function cotxes(){const l=[],r=K.cotxes();for(const c of r)if(K.esTeu(c)&&c!=P.car&&!c.feina&&!c.enf)l.push({c,gid:c.gid,t:c.t,d:lluny(c,P),on:c.xofer?'ja ve cap aquí':`a ${K.metres(lluny(c,P))}`});
 for(const g of K.S.gar)if(K.TIPUS[g.t]&&!r.some(c=>c.gid==g.id)){const z=K.LLOCS.find(z=>z.id==(g.on||'casa'))||K.CASA;l.push({gid:g.id,t:g.t,d:lluny(z,P),z,on:'al garatge'})}
 return l.filter(o=>K.TIPUS[o.t].ve!='maquina'&&!K.TIPUS[o.t].rem).sort((a,b)=>a.d-b.d)}
const nomC=o=>K.TIPUS[o.t].n;
function vine(id,r){const g=GENT[id];pant.m=null;const l=cotxes();if(!r&&l.length>1){pant.m='cotxe';canvi=1;return}r=r||l[0];envia(id,r?`Vine'm a buscar amb el meu ${nomC(r)}!`:"Vine'm a buscar amb el meu cotxe!");
 if(g.sol)return contesta(id,tria(g.sol));const no=ocupat(id);if(no)return contesta(id,no);
 if(!r)return contesta(id,P.car?'Però si ja en condueixes un!':'Amb quin cotxe? Si encara no en tens cap de teu!');if(P.car)return contesta(id,'Però si ja en condueixes un! Baixa\'n primer');
 if(r.c?.xofer)return contesta(id,'Aquest ja te\'l porta algú!');if(r.c&&r.d<130)return contesta(id,'Però si el tens aquí al costat!');
 if(r.c&&(r.c.hp<=0||r.c.ben<=0))return contesta(id,r.c.hp<=0?'No arrenca: té el motor trencat':'No arrenca: té el dipòsit buit');const s=r.gid&&K.S.gar.find(o=>o.id==r.gid);if(!r.c&&s?.hp<=0)return contesta(id,'No arrenca: té el motor trencat');
 if(P.sub||P.pati||P.vol||P.aig||!K.viaProp(P.x,P.y,1500,K.circulable))return contesta(id,'Aquí on ets no hi puc arribar en cotxe. Surt a un carrer i m\'escrius');
 treu(id);const o={id,k:'cotxe',f:'busca',c0:r.c||null,gid:r.gid,x:(r.c||r.z).x,y:(r.c||r.z).y,nc:nomC(r),t:entre(r.d,TEL.cotxe,350)};fora.push(o);desaP();contesta(id,tria(g.ve))}
const falla=(o,t)=>{if(o.c)atura(o);torna(o);fora.splice(fora.indexOf(o),1);desaP();rep(o.id,t,o.c)};
// Cap a on va: el punt de carrer més proper a tu. D: distància legal fins allà des de cada cruïlla
function desti(o){const v=K.viaProp(P.x,P.y,1500,K.circulable);if(!v)return false;const p=K.punt(v.e,v.t);o.T={x:p.x,y:p.y,hw:v.e.hw,px:P.x,py:P.y};o.D=K.distancies(p.x,p.y,!o.contra);if(o.c?.q)o.c.q.length=1;return!!o.D.v}
// La cruïlla des d'on surt: a la distància que toca pel carrer, fora de la vista i, de totes, la més propera al cotxe
function cruilla(o,l0,l1){const R=K.vistaR()+80;let m=null,b=1e9;K.NODES.forEach((n,i)=>{const D=o.D.D[i];if(D<l0||D>l1||lluny(n,P)<R||K.cotxes().some(c=>lluny(c,n)<70))return;const d=lluny(n,o);if(d<b){let s=null,e=1e9;for(const q of n.ad)if(K.circulable(q.e)&&(q.d>0||!q.e.o)){const w=q.e.L+o.D.D[q.n];if(w<e){e=w;s=q}}if(s&&e<l1*1.5){b=d;m=s}}});if(!m)return null;
 const t=min(24,m.e.L/3),p=K.punt(m.e,m.d>0?t:m.e.L-t);return{x:p.x,y:p.y,a:atan2(p.dy*m.d,p.dx*m.d),q:[{e:m.e,d:m.d}]}}
const sortida=o=>cruilla(o,TEL.aprop*.55,TEL.aprop*1.35)||cruilla(o,250,6000);
function surt(o){if(!desti(o))return falla(o,'No trobo com arribar on ets. Torna-m\'ho a demanar des d\'un altre carrer');
 let c=o.gid?K.cotxes().find(c=>c.gid==o.gid):K.cotxes().includes(o.c0)?o.c0:null;const s=o.gid&&K.S.gar.find(g=>g.id==o.gid);if(!c&&!s||c&&(c==P.car||c.xofer||c.enf||c.hp<=0||c.ben<=0))return falla(o,c==P.car?'Ja el tens tu! Doncs no vinc':'No trobo el teu cotxe enlloc');
 // Si ja és a prop, surt d'on és; si no, se'l veu venir pel carrer
 const v=c&&!c.sub&&K.viaProp(c.x,c.y,90,K.circulable),prop=v&&min(o.D.D[v.e.a],o.D.D[v.e.b])<TEL.aprop,q=prop?null:sortida(o)||(o.contra=1,desti(o),sortida(o)); /* contra: si no s'hi pot arribar respectant els sentits únics */
 if(!prop&&!q)return falla(o,'Hi ha massa embús, no hi puc arribar');
 if(!c){const{id,...d}=s;c=K.creaCotxe(s.t,q.x,q.y,q.a,{...d,gid:id,propi:true,meu:true,net:1});c.ben=max(c.ben??100,K.RESERVA+5)}else if(q){if(c.pl)c.pl.car=null;Object.assign(c,{x:q.x,y:q.y,a:q.a,sub:0,bo:0,vx:0,vy:0})}
 c.pl=null;c.quiet=false;c.xofer=o;c.q=q?q.q:null;c.gx=null;if(c.m.seu)c.pil={q:{...aspecte(o.id),casc:'#f1ead8'}};o.c=c;o.f='condueix';o.lent=o.tt=o.t=0;marca(o);if(prop)rep(o.id,'Ja soc al volant. No et moguis d\'aquí!')}
const atura=o=>{const c=o.c;if(!c)return;if(c.xofer==o)c.xofer=null;c.pil=null;c.q=null;c.passa=0;c.thr=c.st=0;if(c!=P.car)c.quiet=true;if(c.gid&&K.cotxes().includes(c))K.guardaPropi(c)};
// Al volant (es crida des de pas(), a index.html, en lloc del trànsit normal)
function condueix(c,dt){const o=c.xofer;if(!o.D){c.thr=0;return}const T=o.T,d=lluny(c,T),vf=K.velF(c);o.t+=dt;
 if((o.tt+=dt)>1.5){o.tt=0;if(hypot(P.x-T.px,P.y-T.py)>90&&!P.sub&&!P.pati&&!P.vol)desti(o)}
 if(d<max(62,T.hw+24)){c.thr=vf>30?-.6:0;c.st=0;c.vx*=.95;c.vy*=.95;if(abs(vf)<9)arriba(o);return}
 // Encallada: primer passa entre els altres cotxes; si no n'hi ha prou i no la veus, continua des d'una altra cruïlla
 o.lent=abs(vf)<22?o.lent+dt:max(0,o.lent-dt*2);if(o.lent>2.5)c.passa=K.temps()+1.6;if(d<300)c.cedeix=K.temps()+.6;
 if(o.lent>9||o.t>100){if(lluny(c,P)<420&&!K.enTanca(c.x,c.y))return arriba(o);const q=o.salts>2?null:cruilla(o,200,2600);if(!q||lluny(c,P)<K.vistaR())return o.t>130||!q?falla(o,'M\'he quedat encallada al trànsit. Et deixo el cotxe aquí'):0;o.salts=(o.salts||0)+1;o.lent=o.t=0;Object.assign(c,{x:q.x,y:q.y,a:q.a,vx:0,vy:0,q:q.q,sub:0,bo:0});return}
 K.transit(c,dt,s=>K.capD(s,o.D),d<300?90+d*.3:TEL.v)}
// Baixa del cotxe i te'l deixa. Si hi has pujat tu, també
function arriba(o){const c=o.c;atura(o);for(const s of[1,-1]){o.q={...aspecte(o.id),x:c.x-sin(c.a)*(c.r+9)*s,y:c.y+cos(c.a)*(c.r+9)*s,a:c.a};if(!K.topa(o.q.x,o.q.y,4))break}o.c=null;o.cc=c;o.f='dona';o.t=14;o.fr='Aquí el tens!';desaP();
 if(P.car!=c){rep(o.id,`Aquí tens el ${o.nc}! ${lluny(c,P)>140?`És ${a(carrer(c.x,c.y)||'carrer')}`:'Tot teu'}`,{x:c.x,y:c.y,n:'El teu cotxe'})}}

/* ---------- Trucades ---------- */
// Truca quan es pot agafar la feina: sense cap missió ni policia, i sense res entre mans. Mentre no es pot, el temps no corre
let truc=0,rin=0,feia=0;const cx=$('#truc');
const potSonar=()=>!K.MIS.ara()&&!G.est&&!G.cursa&&!G.gar&&!G.mort&&!P.pati&&!P.vol&&!P.sub&&!P.aig&&!P.rob&&!P.va&&!P.cul&&!P.ab&&!P.abr&&!P.balla&&!(P.terra>0||P.salt>0);
function calla(){truc=0;cx.hidden=true;btn.classList.remove('sona')}
function sona(){truc=TEL.truca[3];rin=0;cx.hidden=false;btn.classList.add('sona')}
function contestaTruc(){if(!truc)return false;calla();const t=tel();t.o=1;t.q=TEL.truca[1];tanca();K.MIS.telefon();K.desa();return true}
function penja(perduda){calla();const t=tel(),ja=fil('ocult');t.o=1;t.q=TEL.truca[perduda?1:2];if(ja)rep('ocult',perduda?'T\'he trucat. Si vols feina, demana-me-la':'Tu mateixa. Si canvies d\'idea, demana\'m feina');K.desa()}
function pasTruc(dt){const t=tel();if(K.MIS.ara()){feia=1;if(truc)calla();return}if(feia){feia=0;t.q=max(t.q||0,TEL.truca[1]*.5)}
 if(truc){if(!potSonar()){calla();t.q=40;return}if((truc-=dt)<=0)return penja(1);if((rin-=dt)<=0){rin=2.4;K.nota(1180,1480,1180,1480);K.vibra()}return}
 if(t.q==null)t.q=TEL.truca[0];if(potSonar()&&(t.q-=dt)<=0)sona()}

/* ---------- Un pas de joc ---------- */
const gira=(q,a,k)=>{let g=a-q.a;g-=2*PI*round(g/2/PI);q.a+=max(-k,min(k,g))},mira=(q,dt)=>gira(q,atan2(P.y-q.y,P.x-q.x),6*dt);
const lliure=()=>!(P.car||P.pati||P.vol||P.sub||P.aig||P.rob||P.va||P.terra>0||P.salt>0||G.cursa);
function reinicia(){for(const o of fora){torna(o);if(o.c){o.c.xofer=null;o.c.quiet=true}}fora=[];cua=[];escriu={};anuncis=[];S0=K.S;calla();gastat=0;pant={v:'inici'};canvi=1;const t=tel();for(const id of t.p||[])if(fil(id))cua.push({id,t:3,fes:()=>rep(id,'Al final se m\'ha fet tard. Si encara em necessites, escriu-me')});t.p=[]}
function pas(dt){if(K.S!=S0)reinicia();pasTruc(dt);
 if((tick-=dt)<=0){tick=1;const n=IDS.filter(id=>!fil(id)&&GENT[id].nou());for(const id of n)tel().c[id]={n:0,m:[]};
  if(n.length){if(n.length>3){for(const id of n){posa(id,{t:GENT[id].hola});fil(id).n=1}anuncis.push(`Tens ${n.length} contactes al telèfon. Escriu-los!`)}else for(const id of n){anuncis.push(`Contacte nou al telèfon: ${GENT[id].nom}`);cua.push({id,t:6,mut:1,fes:()=>rep(id,GENT[id].hola)})}K.desa();canvi=1}
  if(fora.some(o=>o.id=='annie')&&K.S.mis&&!K.S.mis.sos)K.S.mis.sosT=max(K.S.mis.sosT||0,20)}
 for(const m of[...cua])if((m.t-=dt)<=0){cua.splice(cua.indexOf(m),1);if(fil(m.id))m.fes()}
 if(gastat&&(tpag-=dt)<=0){anuncis.push(`Pagat amb el mòbil: ${K.euros(gastat)} del banc`);gastat=0;canvi=1}
 if(anuncis.length&&K.avisLliure())K.avis(anuncis.shift());
 for(const o of[...fora]){const q=o.q;if(!['dona','marxa'].includes(o.f)&&ocupat(o.id)){const h=o.f!='ve'&&o.f!='busca';treu(o.id);rep(o.id,h?'Ho deixo aquí, que tenim feina!':'Ho deixem per després: tenim feina!');continue}
  if(o.f=='ve'){if((o.t-=dt)<=0)arribaCita(o);continue}
  else if(o.f=='busca'){if((o.t-=dt)<=0)surt(o);continue}
  else if(o.f=='condueix'){if(P.car==o.c)arriba(o);else if(!K.cotxes().includes(o.c)||o.c.enf||o.c.hp<=0)falla(o,'Hi ha hagut un problema amb el cotxe. Ho sento!');continue}
  else if(o.f=='camina'){const[x,y]=o.cami[0],d=hypot(x-q.x,y-q.y),v=min(TEL.camina*dt,d);if(d<2){o.cami.shift();if(!o.cami.length){o.f='espera';rep(o.id,'Ja soc aquí!',o)}}else{gira(q,atan2(y-q.y,x-q.x),7*dt);q.x+=(x-q.x)/d*v;q.y+=(y-q.y)/d*v}if(lliure()&&lluny(q,P)<20)o.f='espera',o.cami=[]}
  if(o.f=='espera'){const d=lluny(q,P);if(d<260)mira(q,dt);q.fa=d<260&&d>30?'crida':null;o.fr=d<90?P.car?'Baixa, que no mossego!':GENT[o.id].soc:null;
   if(d<30&&lliure()&&!G.est){o.f='amb';o.t=16;const g=K.S.gus||(K.S.gus={}),k='tel_'+o.id,n=g[k]>0?0:round(K.alegra(o.z?TEL.felLloc:TEL.fel));g[k]=TEL.descans;K.nota(659,784,988);K.avis(`${GENT[o.id].nom}: quina alegria!${n>0?` + ${n} de felicitat`:''}`);desaP()}
   else if((o.t-=dt)<=0){rep(o.id,'He esperat una bona estona i no has vingut. Un altre dia!');treu(o.id)}}
  else if(o.f=='amb'||o.f=='dona'){o.t-=dt;mira(q,dt);const d=lluny(q,P),T=o.f=='amb'?16:14;q.fa=T-o.t<2.4?o.f=='amb'?'contenta':'dona':d<60?'renya0':null;if(o.f=='amb')o.fr=T-o.t<4?GENT[o.id].soc:T-o.t<10?null:GENT[o.id].adeu;else if(T-o.t>7)o.fr=GENT[o.id].adeu;if(o.f=='dona'&&P.car==o.cc)o.t=min(o.t,3);if(o.t<=0||d>500){torna(o);if(d<=500)vianant(o);fora.splice(fora.indexOf(o),1);desaP()}}}
 pinta()}
const figures=()=>fora.filter(o=>o.q).map(o=>o.q),xerres=()=>fora.filter(o=>o.q&&lluny(o.q,P)<700).map(o=>({q:o.q,nom:GENT[o.id].nom,col:GENT[o.id].col,cos:1,t:o.fr||null}));

/* ---------- La pantalla ---------- */
// Un mòbil de l'any 2000. No atura el joc: les opcions es toquen o es trien amb els números del teclat
const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},caixa=$('#tel'),btn=$('#btel');
function opcions(id){const g=GENT[id],o=fora.find(o=>o.id==id);
 if(pant.m=='lloc')return LLOCS().map(l=>[l.n,()=>quedem(id,l),l.n=='Aquí mateix'?carrer(l.x,l.y):K.metres(lluny(l,P))]);
 if(pant.m=='cotxe')return cotxes().map(r=>[nomC(r),()=>vine(id,r),r.on]);
 const l=[['On ets?',()=>{envia(id,'On ets?');const f=fora.find(o=>o.id==id),c=f?.c||f?.q,w=c?{x:c.x,y:c.y,t:f.c?`Conduint el teu ${f.nc}, ${a(carrer(c.x,c.y)||'carrer')}. Ja vinc!`:f.k=='cita'?`${a(f.n||'lloc').replace(/^./,x=>x.toUpperCase())}, esperant-te`:'Al costat del teu cotxe'}:f?{t:f.k=='cita'?`De camí ${a(f.n||'lloc')}`:'Anant a buscar el teu cotxe'}:g.on();contesta(id,w.t,w.x!=null?{x:w.x,y:w.y,n:g.nom}:null)}],
  ['Ens veiem a…?',()=>{pant.m='lloc';canvi=1},'Tria el lloc'],["Vine'm a buscar amb el meu cotxe",()=>vine(id)],['Com va tot?',()=>{envia(id,'Com va tot?');contesta(id,tria(g.com))}]];
 if(g.feina)l.push(['Tens feina?',()=>{envia(id,'Tens feina?');contesta(id,K.MIS.ara()?'Acaba primer la que tens':G.est?'Amb la policia al darrere, no':'Potser sí. Escolta bé',null,()=>{if(!K.MIS.ara()&&!G.est&&!G.cursa&&!G.pausa)K.MIS.telefon()})}]);
 if(o&&!['amb','dona'].includes(o.f))l.push(['Deixa-ho córrer',()=>{envia(id,'Deixa-ho córrer, ja m\'espavilo');treu(id);contesta(id,'Cap problema!')}]);return l}
/* ---------- Banc ---------- */
let gastat=0,tpag=0;
function mov(t,n){const l=K.S.mov||(K.S.mov=[]),u=l.at(-1);if(u&&u.t==t&&gastat&&n<0)u.n+=n;else l.push({t,n});if(l.length>25)l.splice(0,l.length-25);if(!gastat)canvi=1}
// S'ha pagat amb diners del compte. La benzina arriba d'euro en euro: s'avisa quan s'acaba
function pagat(n,t='Compra'){mov(t,-n);gastat+=n;tpag=.8}
const PAGAM=[['falta','Només si em falten diners'],['banc','Sempre amb el banc'],['no','Mai']];
const BANC={saldo:null,sobre:null,pinta(c,boto){const S=K.S,d=E('div','saldo'),q=(t,k)=>{const x=E('span','',t);x.append(BANC[k]=E('b'));d.append(x)};q('Al compte','saldo');q('A sobre','sobre');c.append(d);BANC.viu();
  c.append(E('h4','','Últims moviments'));const l=(S.mov||[]).slice(-8).reverse();if(!l.length)c.append(E('p','','Encara no n\'hi ha cap. Els diners s\'ingressen als caixers.'));
  for(const m of l){const r=E('div','mov',m.t);r.append(E('b',m.n>0?'mes':'',(m.n>0?'+ ':'− ')+K.euros(abs(m.n))));c.append(r)}
  c.scrollTop=0;const p=S.pagam||'falta';ops.t='Pagar amb el mòbil';for(const[k,t]of PAGAM)boto(t,'',()=>{S.pagam=k;K.nota(988);K.desa()},p==k?'✓':' ');
  const z=K.ZONES.filter(z=>z.k=='caixer').sort((a,b)=>lluny(a,P)-lluny(b,P))[0];if(z)boto('Ruta al caixer més proper',`${z.n}, a ${K.metres(lluny(z,P))}`,()=>{G.dest=z;K.avis('Ruta cap a: '+z.n)})},
 viu(){if(!BANC.saldo)return;const a=K.euros(K.S.banc),b=K.euros(K.S.din);if(BANC.saldo.textContent!=a)BANC.saldo.textContent=a;if(BANC.sobre.textContent!=b)BANC.sobre.textContent=b}};

/* ---------- Aplicacions ---------- */
const APPS={
 llista:{n:'Missatges',col:['#5fd46e','#149a3c'],svg:'<path d="M12 4C6.800 4 3 7.200 3 11.300c0 2.300 1.200 4.300 3.200 5.600L5.500 20.500l4.200-2.100c.7.100 1.500.2 2.300.2 5.200 0 9-3.200 9-7.300S17.200 4 12 4z" fill="#fff"/>',avisos:perLlegir,pinta(c,boto){const l=coneguts();if(!l.length)c.append(E('p','buit','Encara no tens cap número. Fes missions i coneix gent del poble: us els intercanviareu.'));
  for(const i of l.sort((a,b)=>(fil(b).n||0)-(fil(a).n||0))){const m=fil(i).m.at(-1);boto(GENT[i].nom,m?(m.j?'Tu: ':'')+m.t:'',()=>obreFil(i),fil(i).n||'')}}},
 banc:{n:'Banc',col:['#4c8dff','#1546b8'],svg:'<path d="M12 3 3 8v2h18V8zM5 11.500h2.500V17H5zM10.750 11.500h2.500V17h-2.500zM16.500 11.500H19V17h-2.500zM3 18.500h18V21H3z" fill="#fff"/>',pinta:BANC.pinta,viu:BANC.viu}
};
function pinta(){const n=perLlegir();if(btn._n!==n){btn._n=n;btn.querySelector('em').textContent=n||'';btn.querySelector('em').hidden=!n;btn.setAttribute('aria-label',n?`Telèfon: ${n} missatges per llegir`:'Telèfon');if(pant.v=='inici')canvi=1}
 if(!obert)return;const cap=caixa.querySelector('header b'),v=pant.v;if(v=='inici'){const h=K.hora();if(cap.textContent!=h)cap.textContent=h}else APPS[v]?.viu?.();
 if(!canvi)return;canvi=0;const c=caixa.querySelector('.cos'),op=caixa.querySelector('.ops'),id=pant.id,yy=op.scrollTop,cy=c.scrollTop,ant=op._k,k=v+(id||'')+(pant.m||'');caixa.querySelector('.enr').hidden=v=='inici';
 if(v!='inici')cap.textContent=id?pant.m=='lloc'?'On ens veiem?':pant.m=='cotxe'?'Amb quin cotxe?':GENT[id].nom:APPS[v].n;caixa.dataset.app=v=='fil'?'llista':v;c.replaceChildren();op.replaceChildren();ops=[];op._k=k;
 const boto=(t,s,f,em)=>{const fes=()=>{f();canvi=1;pinta()},i=ops.push(fes)-1,b=E('button');b.type='button';if(i<9)b.append(E('kbd','',i+1));const q=E('span','',t);if(s)q.append(E('small','',s));b.append(q);if(em)b.append(E('em',em==' '?'no':'',em));b.onclick=()=>{b.blur();fes()};op.append(b);return b};
 if(v=='inici')for(const[a,o]of Object.entries(APPS)){const b=boto(o.n,'',()=>{pant={v:a};K.nota(988)}),i=E('i'),x=o.avisos?.();i.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${o.svg}</svg>`;i.style.background=`linear-gradient(${o.col})`;if(x)i.append(E('em','',x));b.prepend(i)}
 else if(v!='fil'){APPS[v].pinta(c,boto);if(ops.t)op.prepend(E('h4','',ops.t))}
 else{fil(id).n=0;for(const m of fil(id).m){const d=E('div',m.j?'sms jo':'sms',m.t);if(m.x!=null){const b=E('button','','Marca-hi la ruta');b.type='button';b.onclick=()=>{b.blur();G.dest={x:m.x,y:m.y,n:m.n||GENT[id].nom,r:40,col:GENT[id].col};K.avis('Ruta cap a: '+G.dest.n)};d.append(b)}c.append(d)}if(escriu[id]>0)c.append(E('div','sms esc','Escrivint…'));
  for(const[t,f,s]of opcions(id))boto(t,s,f)}
 c.hidden=!!pant.m||!c.childElementCount;caixa.classList.toggle('tria',c.hidden||v=='llista');c.scrollTop=v=='fil'?1e6:ant==k?cy:0;op.scrollTop=ant==k?yy:0}
function obreFil(id){pant={v:'fil',id};canvi=1;pinta()}
function obre(){if(contestaTruc())return;obert=true;caixa.hidden=false;btn.setAttribute('aria-expanded','true');pant={v:'inici'};canvi=1;K.nota(880);pinta()}
function tanca(){obert=false;caixa.hidden=true;btn.setAttribute('aria-expanded','false')}
const enrere=()=>{if(pant.m)pant.m=null;else if(pant.id)pant={v:'llista'};else if(pant.v!='inici')pant={v:'inici'};else return tanca();canvi=1;pinta()},commuta=()=>obert?tanca():obre();
btn.onclick=()=>{btn.blur();if(!contestaTruc())commuta()};cx.querySelector('.conte').onclick=contestaTruc;cx.querySelector('.penja').onclick=()=>penja();caixa.querySelector('.enr').onclick=enrere;caixa.querySelector('.tancat').onclick=tanca;
// Quants píxels ha de baixar la ciutat perquè es vegi qui juga per sota del telèfon (només al mòbil dret)
let bx=0,bk='';const baixa=()=>{const W=innerWidth,H=innerHeight,k=[obert,W,H,caixa.hidden,document.body.classList.contains('tactil')].join();if(k!=bk){bk=k;const r=obert&&H>W&&document.body.classList.contains('tactil')?caixa.getBoundingClientRect():null;bx=r?max(0,min(r.bottom+62,H-90)-H/2):0}return bx};
// Retorna cert si la tecla és per al telèfon
function tecla(k){if(k=='t'){if(!contestaTruc())commuta();return true}if(truc&&k=='Backspace'){penja();return true}if(!obert)return false;if(k=='Backspace'){enrere();return true}if(/^[1-9]$/.test(k)){ops[k-1]?.();return true}return false}
// Un missatge de part d'una missió, si ja es té el número (o si s'acaba de donar)
const diu=(id,t,on)=>{cua.push({id,t:2.5,mut:1,fes:()=>rep(id,t,on)})};
return{diu,sona,penja,sonant:()=>truc>0,pagat,mov,APPS,pas,condueix,figures,xerres,tecla,obre,tanca,enrere,baixa,obert:()=>obert,GENT,TEL,vine,quedem,obreFil,LLOCS,cotxes,fora:()=>fora}}
