// Treu del joc la llista de llocs i el mapa que fa servir l'editor.
// Ús: node extreu.js   (des de joc/editor; cal Playwright)
const fs=require('fs'),path=require('path'),{chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{
  const joc=path.join(__dirname,'..'),b=await chromium.launch(),p=await b.newPage();
  await p.goto('file://'+joc+'/index.html',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.joc&&joc.LLOCS,null,{timeout:60000});
  const{o:llocs,GEN,CAR,ZC}=await p.evaluate(()=>{const r=Math.round,o=[];
    // El joc dona tots els preus; l'editor només vol els diferents del general
    const GEN=typeof GENERAL=='undefined'?{p:60,r:150,t:400,m:90,v:100}:GENERAL,propis=z=>{const q={};if(z.k=='taller'||z.k=='ferralla')for(const k in GEN)if(z.preus?.[k]!=null&&z.preus[k]!=GEN[k])q[k]=z.preus[k];return Object.keys(q).length?{preus:q}:{}};
    for(const z of joc.LLOCS)o.push({id:z.id,k:z.k,n:z.n,x:r(z.x),y:r(z.y),col:z.col,ll:z.ll,...(z.k=='taller'?{serv:'prtmv'.split('').filter(k=>(z.serv??(z.petit?'mv':z.mat?'prtm':'prt')).includes(k)).join('')}:{}),...propis(z),...(z.k=='benz'?{preu:z.preu||40}:{}),...(z.desc?{desc:z.desc}:{}),...(z.preu&&z.k!='benz'?{preu:z.preu,llocs:z.llocs,obrador:!!z.obrador}:{})});
    for(const z of joc.VENDES||[])o.push({id:z.id,k:z.k,n:z.n,x:r(z.x),y:r(z.y),col:z.col,ll:z.ll});
    for(const z of joc.PISTES)o.push({id:'pista-'+z.k,k:'pista',n:z.n,x:r(z.x),y:r(z.y),col:z.col,ll:z.ll,q:z.q.map(q=>q.map(r)),cam:joc.CIRC.filter(c=>joc.PISTES[c.p]==z).at(-1).s.filter((_,i)=>i%4==0).map(s=>[r(s.x),r(s.y)])});
    for(const z of joc.CURSES)o.push({id:'cursa-'+z.id,k:'cursa',n:z.n,x:r(z.x),y:r(z.y),col:z.col,ll:z.ll,tancat:z.tancat,cam:z.s.filter((_,i)=>i%6==0).map(s=>[r(s.x),r(s.y)])});
    return{o,GEN,CAR:typeof CARRERS=='undefined'?{}:CARRERS,ZC:MASNOU.zcotxe||[]}});
  await b.close();
  fs.writeFileSync(path.join(__dirname,'llocs.js'),'// Llocs, preus generals i sentits canviats que ja té el joc (generat per extreu.js)\nconst GENERAL='+JSON.stringify(GEN)+',CARRERS='+JSON.stringify(CAR)+',ZONES_COTXE='+JSON.stringify(ZC)+';\nconst BASE=[\n'+llocs.map(l=>' '+JSON.stringify(l)).join(',\n')+'];\n');
  const M=new Function(fs.readFileSync(joc+'/mapa.js','utf8')+';return MASNOU')();
  for(const k of['arb','park','llocs','edx','pal','calc','vora','vor','mur','fan','pas','arh','nov','illa','ram','esc','placa','pont'])delete M[k];
  fs.writeFileSync(path.join(__dirname,'mapa.js'),'// El Masnou. Dades © col·laboradors d’OpenStreetMap (ODbL), Overture Maps Foundation, IGN i Microsoft. Cartografia © Institut Cartogràfic i Geològic de Catalunya (CC BY 4.0)\nconst MASNOU='+JSON.stringify(M)+';\n');
  console.log(llocs.map(l=>[l.id,l.k,l.n,l.x,l.y].join(' ')).join('\n'));
})();
