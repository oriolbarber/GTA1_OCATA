// Passa els dibuixos de dibuix.js a imatges. Ús: node genera.cjs CARPETA_DE_SORTIDA
const{chromium}=require('playwright'),fs=require('fs'),path=require('path');const D=require('./dibuix.js'),S=process.argv[2];
const lletra=fs.readFileSync(process.env.LLETRA||path.join(__dirname,'../android/fonts/barlow-condensed-latin-800-normal.woff2')).toString('base64');
const V={W:1080,H:2160,vx:430,hy:1040,f:1560,ch:2.05,zc:6.100,xc:0,xcot:-.45,zcasa:15,zpal:64,zpoli:30,tren:135,s:11,heli:[330,650,.7],pal:[[-6.200,13,11]],fest:[-19.500,95,6.600],noia:[770,960,1.950]};
// En horitzontal el logotip tapa la platja: del festival només se'n veuen els focus
const A={W:2000,H:1125,vx:1090,hy:520,f:1400,ch:2.050,zc:6.300,xc:0,xcot:.3,zcasa:9,zpal:24,zpoli:26,s:11,heli:[1100,215,.52],pal:[[-11.400,13.500,8.500]],fest:[-27,62,9,1],noia:[1610,455,1.500]};
const nomes=process.argv[3]; // 'portada': només les dues imatges d'inici
(async()=>{const b=await chromium.launch(),p=await b.newPage();
 const foto=async(nom,W,H,dins,o={})=>{await p.setViewportSize({width:o.w||W,height:o.h||H});await p.setContent(`<style>@font-face{font-family:B8;src:url(data:font/woff2;base64,${lletra})}*{margin:0}svg{display:block;width:100vw;height:100vh}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.vb||`0 0 ${W} ${H}`}">${`<defs>${D.DEFS}</defs>`}${dins}</svg>`);await p.evaluate(()=>document.fonts.load('10px B8').then(()=>document.fonts.ready));
  const jpg=/jpg$/.test(nom);await p.screenshot({path:path.join(S,nom),type:jpg?'jpeg':'png',...(jpg?{quality:82}:{omitBackground:true})})};
 await foto('portada-v.jpg',V.W,V.H,D.escena(V));await foto('portada-h.jpg',A.W,A.H,D.escena(A));if(nomes=='portada')return b.close();
 const rod=`<clipPath id="q"><rect width="512" height="512" rx="112"/></clipPath><g clip-path="url(#q)">${D.icona()}</g>`;
 await foto('gto1-512.png',512,512,rod);await foto('gto1-192.png',512,512,rod,{w:192,h:192});await foto('gto1-apple.png',512,512,D.icona(),{w:180,h:180});
 // Icona plena: el sistema la retalla, i el dibuix ha de cabre al cercle central
 const m=`<g transform="translate(256 256) scale(.8) translate(-256 -262)">${D.icona('davant')}</g>`;await foto('gto1-plena-512.png',512,512,D.icona('fons')+m);
 // Capes de l'app: 432 px, amb el centre visible de 288
 await foto('icona_fons.png',512,512,`<g transform="translate(256 256) scale(.8) translate(-256 -256)"><rect x="-80" y="-80" width="672" height="430" fill="#2a1358"/></g>`+D.icona('fons'),{w:432,h:432});
 await foto('icona_davant.png',512,512,`<g transform="translate(256 256) scale(.62) translate(-256 -262)">${D.icona('davant')}</g>`,{w:432,h:432});
 fs.writeFileSync(path.join(S,'logo.svg'),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 126"><defs>${D.DEFS.split('\n').filter(l=>/id="l(cr|so|tu)"/.test(l)).join('')}</defs>${D.logo()}</svg>`);
 await b.close()})();
