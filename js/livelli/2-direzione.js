// Sezione 2 · Allenamento «Che direzione è?» (da soli)
// Il gesto completo, con le lettere al posto dei gradi:
//   1. girati verso l'oggetto (la freccia di direzione lo punta)
//   2. gira la ghiera finché la punta rossa è dentro la casa
//   3. leggi la lettera sull'indice
// Nel panorama non c'è il nastro: l'unico aiuto è la bussola.

import {casuale} from "../motore/caso.js";
import {DIREZIONI} from "../motore/direzioni.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {scenaConBussola} from "../motore/bussola.js";

export const OGGETTI = [
  {icona: "🏰", nome: "il castello"}, {icona: "⛺", nome: "la tenda"}, {icona: "🏠", nome: "la casa"},
  {icona: "⛲", nome: "la fontana"}, {icona: "🐄", nome: "la mucca"}, {icona: "⛪", nome: "la chiesa"},
  {icona: "🌉", nome: "il ponte"}, {icona: "⛰️", nome: "la montagna"},
];

function domanda(r){
  const dirs = r.mescola(DIREZIONI).slice(0, 5);
  const ogg = r.mescola(OGGETTI).slice(0, 5).map((o, k) => ({id: k, ...o, gradi: dirs[k].gradi}));
  const meta = r.scegli(ogg), giusta = DIREZIONI.find(d => d.gradi === meta.gradi);
  return {
    testo: `In che direzione è <b>${meta.nome}</b> ${meta.icona}?`,
    disegna(corpo, rispondi){
      scenaConBussola(corpo, r, {oggetti: ogg});
      corpo.insertAdjacentHTML("afterbegin", `<p class="hint">Girati verso ${meta.nome}, gira la ghiera finché la punta rossa è nella casa, poi leggi la lettera sull'indice.</p>`);
      corpo.insertAdjacentHTML("beforeend", `<div class="scelte lettere">${DIREZIONI.map(d => `<button class="btn scelta" data-g="${d.gradi}">${d.sigla}</button>`).join("")}</div>`);
      corpo.querySelectorAll(".lettere [data-g]").forEach(b => b.onclick = () => {
        const ok = Number(b.dataset.g) === giusta.gradi;
        corpo.querySelectorAll(".lettere [data-g]").forEach(x => x.classList.toggle("giusta", Number(x.dataset.g) === giusta.gradi));
        if (!ok) b.classList.add("sbagliata");
        rispondi(ok, `${meta.nome.charAt(0).toUpperCase() + meta.nome.slice(1)} è a <b>${giusta.nome}</b> (${giusta.sigla}).${ok ? "" : " Punta la freccia di direzione verso l'oggetto, metti il rosso nella casa e leggi la lettera sull'indice."}`);
      });
    },
  };
}

export const domandeDirezione = (r, n = 6) => Array.from({length: n}, () => domanda(r));

export function avvia(el, api){
  eseguiQuiz(el, api, {domande: domandeDirezione(casuale()), minimo: 5});
}
