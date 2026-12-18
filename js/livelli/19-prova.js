// Sezione 19 · Prova «Dal GPS alla carta» (in coppia)
// Tre tappe date solo con le coordinate UTM (le ha l'esploratore), la partenza non si sa, l'esploratore ha il GPS e
// la bussola segna il nord magnetico (declinazione). Il navigatore segna esploratore e tappe sul reticolato e
// guida di tappa in tappa, contando i doppi passi. Per superarla: al massimo 3 urti e 40 minuti.
import {dist, cammina, azimutTra, urtoIn} from "../motore/campo.js";
import {missioneCampo} from "./campo-missione.js";
import {mil} from "./19-comune.js";

const TAPPE = [{icona: "⛺", nome: "la tappa 1"}, {icona: "🪵", nome: "la tappa 2"}, {icona: "🚩", nome: "la bandiera"}];

// le tappe: lontane tra loro, fuori dagli ostacoli, con un tratto dritto libero dalla precedente
function prepara(campo, r){
  let da = campo.partenza;
  const tappe = [];
  for (const t of TAPPE){
    let scelta = null;
    for (let k = 0; k < 80 && !scelta; k++){
      const a = r() * Math.PI * 2, d = 250 + r() * 250, q = {x: da.x + Math.cos(a) * d, y: da.y + Math.sin(a) * d};
      if (q.x < 80 || q.y < 80 || q.x > 920 || q.y > 920 || urtoIn(campo, q, 25)) continue;
      if (cammina(campo, da, azimutTra(campo, da, q), dist(da, q)).urto) continue;
      if ([campo.partenza, ...tappe].some(p => dist(p, q) < 200)) continue;
      scelta = {...q, ...t};
    }
    if (!scelta) return false;
    tappe.push(scelta); da = scelta;
  }
  campo.tappe = tappe; campo.bandiera = tappe.at(-1);
  return true;
}

const elenco = (campo, utm) => `<ol class="coord-tappe">${campo.tappe.map(t => `<li>${t.icona} <b>E ${mil(utm.e0 + t.x)} · N ${mil(utm.n0 + t.y)}</b></li>`).join("")}</ol>`;

export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "19.p", ruotata: false, densita: .14, declinazione: true, passi: true, utm: true, gps: true, prepara,
  titolo: "Prova: dal GPS alla carta", arrivo: "Tutte le tappe raggiunte", prova: {urti: 3, minuti: 40},
  cartaNav: {partenza: false, fissi: [], segnaPunti: TAPPE},
  istruzioniNav: "Sulla carta non ci sono né l'esploratore né le tappe: hai solo il reticolato UTM (una riga ogni 100 m). L'esploratore ti detta le coordinate delle <b>tre tappe</b> e quelle del suo <b>GPS</b>: segnale tutte (strumenti «Segna…»), poi guidalo di tappa in tappa con azimut e metri. Attento alla <b>declinazione</b>: la sua bussola segna il nord magnetico. Per superare la prova: al massimo 3 urti e 40 minuti.",
  istruzioniEsp: (campo, utm) => `Le tre tappe, in ordine (UTM fuso ${utm.fuso}): ${elenco(campo, utm)} Dettale al navigatore, poi premi <b>📡 GPS</b> e detta anche dove sei. Conta i doppi passi. Al massimo 3 urti e 40 minuti.`});
