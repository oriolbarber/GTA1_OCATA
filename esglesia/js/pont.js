// El pont amb el joc, quan l'escena s'obre des del joc (escenes.js) i no com a pàgina a part. Serveix igual per a qualsevol escena:
//   PONT.dins     cert si s'ha obert des del joc
//   PONT.inici    promesa amb les dades que passa el joc ({} si no és dins)
//   PONT.surt(r)  torna al joc amb un resultat (només dades)
//   PONT.enrere   funció que es crida amb Esc o amb el botó Enrere de l'Android
let resol; const dins = parent !== window && /[?&]joc\b/.test(location.search);
// Deixa anar el ratolí i espera que el navegador ho confirmi: si la pàgina es treu amb el ratolí encara capturat, el joc es pot quedar sense cursor
const solta = async () => { try { document.exitPointerLock?.(); } catch { } for (let i = 0; i < 20 && document.pointerLockElement; i++) await new Promise(r => setTimeout(r, 25)); };
export const PONT = { dins, inici: dins ? new Promise(r => resol = r) : Promise.resolve({}), surt: async r => { if (!dins) return; await solta(); parent.postMessage({ gto: 'surt', r }, '*'); }, enrere: null };
if (dins) { addEventListener('message', e => { if (e.source !== parent || !e.data) return; if (e.data.gto == 'inici') resol(e.data.dades || {}); else if (e.data.gto == 'enrere') PONT.enrere?.(); }); parent.postMessage({ gto: 'hola' }, '*'); }
// Sense memòria gràfica, l'escena es quedaria congelada: si el navegador no la torna en 4 segons, es torna al joc
if (dins) { let q = 0; addEventListener('webglcontextlost', () => { clearTimeout(q); q = setTimeout(() => PONT.surt(null), 4000); }, true); addEventListener('webglcontextrestored', () => clearTimeout(q), true); }
