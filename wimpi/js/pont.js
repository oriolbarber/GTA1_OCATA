// El pont amb el joc, quan l'escena s'obre des del joc (escenes.js) i no com a pàgina a part. Serveix igual per a qualsevol escena:
//   PONT.dins     cert si s'ha obert des del joc
//   PONT.inici    promesa amb les dades que passa el joc ({} si no és dins)
//   PONT.surt(r)  torna al joc amb un resultat (només dades)
//   PONT.enrere   funció que es crida amb Esc o amb el botó Enrere de l'Android
let resol; const dins = parent !== window && /[?&]joc\b/.test(location.search);
export const PONT = { dins, inici: dins ? new Promise(r => resol = r) : Promise.resolve({}), surt: r => dins && parent.postMessage({ gto: 'surt', r }, '*'), enrere: null };
if (dins) { addEventListener('message', e => { if (e.source !== parent || !e.data) return; if (e.data.gto == 'inici') resol(e.data.dades || {}); else if (e.data.gto == 'enrere') PONT.enrere?.(); }); parent.postMessage({ gto: 'hola' }, '*'); }
