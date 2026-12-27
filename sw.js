// Guarda el joc sencer per jugar sense connexió. Quan hi ha versió nova la baixa tota de cop i la posa al proper inici.
const VERSIO='b0d78616344a',PREFIX='matricula-falsa-',CAU=PREFIX+VERSIO;
const FITXERS=["index.html", "mapa.js", "cotxes.js", "missions.js", "vehicles.js", "taller3d.js", "persones.js", "mon3d.js", "motors.js", "musica.js", "nits.js", "pati.js", "top10.js", "relleu.js", "portada-v.jpg", "portada-h.jpg", "manifest.webmanifest", "icones/gto1-192.png", "fonts/barlow-condensed-latin-500-normal.woff2", "fonts/barlow-condensed-latin-600-normal.woff2", "fonts/barlow-condensed-latin-700-normal.woff2", "fonts/barlow-condensed-latin-800-normal.woff2"];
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
 if(!FITXERS.includes(f))return;
 e.respondWith((async()=>await(await caches.open(CAU)).match(f)||fetch(e.request))());
});
