// Sezione 3 · Rilevare l'azimut di oggetti nel panorama (da soli)
// Usato da «Punta e leggi» (allenamento) e «Cinque rilevamenti precisi» (prova finale).
// Per ogni oggetto: girati finché è davanti a te (al centro), gira la ghiera finché
// la punta rossa è nella casa, leggi l'azimut nella lente e scrivilo con tre cifre.
// Le stelle dipendono dall'errore medio, in gradi.

import {generatore, casuale} from "../motore/caso.js";
import {scenaConBussola, scarto} from "../motore/bussola.js";
import {tastierino} from "../motore/tasti.js";
import {OGGETTI} from "./2-direzione.js";

const tre = g => String(Math.round(g) % 360).padStart(3, "0");

// oggetti a azimut interi, lontani almeno 25° tra loro
export function oggettiSparsi(r, n = 8){
  const ogg = [];
  for (const o of r.mescola(OGGETTI)){
    if (ogg.length >= n) break;
    for (let t = 0; t < 50; t++){
      const g = r.intero(360);
      if (ogg.every(x => scarto(x.gradi, g) >= 25)){ ogg.push({id: ogg.length, ...o, gradi: g}); break; }
    }
  }
  return ogg;
}

export function rilievi(el, api, {quanti = 5, soglie, maxSingolo = Infinity, etichetta}){
  const r = casuale();
  const oggetti = oggettiSparsi(r, 8), bersagli = r.mescola(oggetti).slice(0, quanti);
  const errori = [];
  let k = 0;

  function prossimo(){
    const o = bersagli[k];
    el.innerHTML = `<div class="missione">
        <div class="quiz-testa"><span>${etichetta} · ${k + 1} di ${quanti}</span><span>${errori.length ? `Errore medio: ${(errori.reduce((a, b) => a + b, 0) / errori.length).toFixed(1)}°` : ""}</span></div>
        <p class="domanda">Rileva l'azimut di <b>${o.nome}</b> ${o.icona}.</p>
        <p class="hint">Girati finché ${o.nome} è sulla linea rossa, gira la ghiera finché la punta rossa è nella casa, poi leggi nella lente.</p>
        <div id="scena"></div>
        <div class="tastiera-box"></div>
        <div id="esito" aria-live="polite"></div>
      </div>`;
    scenaConBussola(el.querySelector("#scena"), generatore(String(r())), {oggetti, gradi: true});
    const t = tastierino(el.querySelector(".tastiera-box"), {cifre: 3, tre: true, unita: "°", onInvio: (n, testo) => {
      t.blocca(true);
      const e = n < 360 ? scarto(n, o.gradi) : 180;
      errori.push(e);
      el.querySelector("#esito").innerHTML = `<div class="msg ${e <= 2 ? "bene" : e <= 5 ? "" : "avviso"}">L'azimut giusto era <b>${tre(o.gradi)}°</b>, tu hai scritto ${testo}°: ${e === 0 ? "preciso al grado!" : `${e}° di errore.`}${e >= 170 ? " Forse hai messo il bianco nella casa?" : ""}</div>
        <p class="centro"><button class="btn primario grande-btn" id="avanti">${k + 1 < quanti ? "Prossimo →" : "Vedi il risultato"}</button></p>`;
      el.querySelector("#avanti").onclick = () => { k++; k < quanti ? prossimo() : fine(); };
    }});
  }

  function fine(){
    const media = errori.reduce((a, b) => a + b, 0) / errori.length, peggiore = Math.max(...errori);
    const stelle = media <= soglie[0] ? 3 : media <= soglie[1] ? 2 : media <= soglie[2] ? 1 : 0;
    const superato = stelle > 0 && peggiore <= maxSingolo;
    api.fine({stelle: superato ? stelle : 0, superato, messaggio: `Errore medio: <b>${media.toFixed(1)}°</b> (errori: ${errori.map(e => e + "°").join(", ")}).${superato ? "" : ` Per superare il livello l'errore medio deve essere al massimo ${soglie[2]}°${maxSingolo < Infinity ? ` e nessun rilevamento può sbagliare di più di ${maxSingolo}°` : ""}.`}`});
  }

  prossimo();
}
