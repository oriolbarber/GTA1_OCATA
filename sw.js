// Guarda el joc sencer per jugar sense connexió. Quan hi ha versió nova la baixa tota de cop i la posa al proper inici.
const VERSIO='1b54a2d24120',PREFIX='matricula-falsa-',CAU=PREFIX+VERSIO;
const FITXERS=["index.html", "mapa.js", "cotxes.js", "missions.js", "vehicles.js", "adreces.js", "escenes.js", "petanca.js", "danys.js", "taller3d.js", "persones.js", "mon3d.js", "motors.js", "sons.js", "musica.js", "radio.js", "nits.js", "graffiti.js", "camp.js", "pati.js", "heli.js", "busseig.js", "selfie.js", "telefon.js", "top10.js", "relleu.js", "portada-v.jpg", "portada-h.jpg", "manifest.webmanifest", "icones/gto1-192.png", "fonts/barlow-condensed-latin-500-normal.woff2", "fonts/barlow-condensed-latin-600-normal.woff2", "fonts/barlow-condensed-latin-700-normal.woff2", "fonts/barlow-condensed-latin-800-normal.woff2"];
addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CAU);
 // ?v= evita que un servidor intermedi doni un fitxer de la versió anterior
 await Promise.all(FITXERS.map(async f=>{const r=await fetch(f+'?v='+VERSIO,{cache:'reload'});if(!r.ok)throw Error(f+' '+r.status);await c.put(f,r)}));
 await skipWaiting()})()));
// El domini es comparteix amb altres webs: només s'esborren les versions velles d'aquest joc
addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!=CAU)await caches.delete(k);
 await clients.claim()})()));
addEventListener('fetch',e=>{
 const u=new URL(e.request.url),arrel=new URL('./',location);
 if(e.request.method!='GET'||!u.href.startsWith(arrel.href))return;
 const f=u.pathname.slice(arrel.pathname.length)||'index.html';
 // Cançons: la versió de la xarxa i, sense connexió, l'última que s'ha sentit
 if(/^so-\w+\.js$/.test(f))return e.respondWith((async()=>{const c=await caches.open('gto1-so');try{const r=await fetch(e.request);if(r.ok)await c.put(f,r.clone());return r}catch(x){const r=await c.match(f);if(r)return r;throw x}})());
 // Escenes en 3D: pesen molt i només es baixen quan s'hi entra; després també van sense connexió
 if(/^(petanca|wimpi|esglesia|llibreria|tres)\/.+/.test(f))return e.respondWith((async()=>{const c=await caches.open('gto1-3d');try{const r=await fetch(e.request);if(r.ok)await c.put(f,r.clone());return r}catch(x){const r=await c.match(f);if(r)return r;throw x}})());
 if(!FITXERS.includes(f))return;
 e.respondWith((async()=>await(await caches.open(CAU)).match(f)||fetch(e.request))());
});
