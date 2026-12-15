// Sezione 1 · Prova finale «Descrivi il paesaggio» (in coppia)
// L'esploratore vede 6 oggetti intorno a sé e dice dove sono («la mucca è a sud-ovest»).
// Il navigatore li mette sulla rosa dei venti. Con almeno 5 giusti su 6: distintivo.
//
// Lo stesso gioco serve anche alla sezione 2 («Descrivi il paesaggio, con la bussola»):
// lì il panorama non ha il nastro con le lettere e l'esploratore usa la bussola.
// Vedi descrivi(el, api, {prefisso, conBussola, etichetta}).

import {generatore} from "../motore/caso.js";
import {DIREZIONI, perGradi, punto} from "../motore/direzioni.js";
import {creaPanorama} from "../motore/panorama.js";
import {scenaConBussola} from "../motore/bussola.js";
import {rosaSvg} from "../motore/rosa.js";

const TIPI = [
  {icona: "⛺", nome: "tenda"}, {icona: "🌳", nome: "albero"}, {icona: "🏠", nome: "casa"},
  {icona: "🏰", nome: "castello"}, {icona: "⛲", nome: "fontana"}, {icona: "🐄", nome: "mucca"},
];

export function scena(codice, prefisso = "1.p"){
  const r = generatore(`${prefisso}-${codice}`);
  const dirs = r.mescola(DIREZIONI).slice(0, 6);
  return {oggetti: TIPI.map((t, k) => ({id: k, ...t, gradi: dirs[k].gradi})), inizio: r.intero(360)};
}

export const avvia = (el, api) => descrivi(el, api);

export function descrivi(el, api, {prefisso = "1.p", conBussola = false, etichetta = "Prova finale"} = {}){
  const {oggetti, inizio} = scena(api.codice, prefisso);

  if (api.ruolo === "esp"){
    el.innerHTML = `<div class="missione">
        <div class="quiz-testa"><span>${etichetta}</span><span>Codice ${api.codice}</span></div>
        <p class="domanda">Guardati intorno: ci sono <b>6 cose</b>. ${conBussola ? "Usa la <b>bussola</b> per dire" : "Di'"} al navigatore dove si trova ognuna, per esempio «la mucca è a sud-ovest».</p>
        ${conBussola ? `<p class="hint">Girati verso un oggetto, gira la ghiera finché la punta rossa è nella casa e leggi la lettera sull'indice.</p>` : ""}
        <div id="pano"></div>
        <div id="risultato"></div>
      </div>`;
    if (conBussola) scenaConBussola(el.querySelector("#pano"), generatore(`${prefisso}-${api.codice}-vista`), {oggetti});
    else creaPanorama(el.querySelector("#pano"), {oggetti, seme: `${prefisso}-${api.codice}`, inizio});
    api.chiediRisultato(el.querySelector("#risultato"), "Quando il navigatore ha controllato, sul suo telefono compare un <b>codice risultato</b> di 4 cifre. Fattelo dire e scrivilo qui.");
    return;
  }

  // navigatore: mette gli oggetti sulla rosa
  const posti = {};          // gradi → id oggetto
  let scelto = null, controllato = false;
  const dove = id => { for (const g in posti) if (posti[g] === id) return Number(g); return null; };

  function disegna(){
    const messi = oggetti.filter(o => dove(o.id) !== null).map(o => ({...o, gradi: dove(o.id)}));
    let extra = "";
    if (controllato) for (const o of messi){
      const p = punto(o.gradi, 72), ok = oggetti.find(x => x.id === o.id).gradi === o.gradi;
      extra += `<text x="${p.x + 15}" y="${p.y - 10}" font-size="14" text-anchor="middle">${ok ? "✅" : "❌"}</text>`;
    }
    const vassoio = oggetti.filter(o => dove(o.id) === null);
    el.innerHTML = `<div class="missione">
        <div class="quiz-testa"><span>${etichetta}</span><span>Codice ${api.codice}</span></div>
        <p class="domanda">${controllato ? "Ecco come è andata." : "L'esploratore ti dice dove sono le cose. <b>Tocca un oggetto</b> e poi <b>il posto</b> sulla rosa."}</p>
        ${controllato ? "" : `<div class="vassoio">${vassoio.map(o => `<button class="pezzo${scelto === o.id ? " scelto" : ""}" data-id="${o.id}" aria-label="${o.nome}">${o.icona}</button>`).join("") || `<span class="hint">Tutti al loro posto!</span>`}</div>`}
        <div id="rosa">${rosaSvg({oggetti: messi, posti: !controllato, extra, centro: "🧭"})}</div>
        <div id="esito"></div>
        <p class="centro">${controllato ? `<button class="btn primario grande-btn" id="continua">Continua</button>`
          : `<button class="btn primario grande-btn" id="controlla" ${vassoio.length ? "disabled" : ""}>Controlla</button>`}</p>
        ${controllato ? "" : `<p class="hint centro">Per spostare un oggetto già messo, tocca il suo posto.</p>`}
      </div>`;
    if (controllato){
      const giusti = oggetti.filter(o => dove(o.id) === o.gradi).length;
      el.querySelector("#esito").innerHTML = `<div class="msg ${giusti >= 5 ? "bene" : "avviso"}">${giusti} oggetti giusti su 6.${giusti < 6 ? " Da correggere: " + oggetti.filter(o => dove(o.id) !== o.gradi).map(o => `${o.icona} andava a ${perGradi(o.gradi).nome}`).join(", ") + "." : ""}</div>`;
      el.querySelector("#continua").onclick = () => {
        const stelle = giusti === 6 ? 3 : giusti === 5 ? 2 : giusti === 4 ? 1 : 0;
        api.fine({stelle, superato: giusti >= 5, messaggio: `${giusti} oggetti giusti su 6.${giusti >= 5 ? "" : " Ne servono almeno 5."}`});
      };
      return;
    }
    el.querySelectorAll(".pezzo").forEach(b => b.onclick = () => { scelto = Number(b.dataset.id); disegna(); });
    el.querySelectorAll("[data-posto]").forEach(c => c.onclick = () => {
      const g = Number(c.dataset.posto);
      if (scelto !== null){ delete posti[dove(scelto)]; posti[g] = scelto; scelto = null; }
      else if (posti[g] !== undefined){ scelto = posti[g]; delete posti[g]; }
      disegna();
    });
    const ctrl = el.querySelector("#controlla");
    if (ctrl) ctrl.onclick = () => { controllato = true; disegna(); };
  }
  disegna();
}
