// Sezione 2 · Allenamento «Girati verso…» (da soli)
// Panorama in prima persona SENZA il nastro delle direzioni: l'unico aiuto è la bussola.
// Il gesto: metti la lettera giusta sull'indice (gira la ghiera), poi girati finché
// la punta rossa dell'ago è dentro la casa. A quel punto guardi nella direzione chiesta.

import {casuale} from "../motore/caso.js";
import {DIREZIONI, CARDINALI, perGradi} from "../motore/direzioni.js";
import {scenaConBussola, scarto} from "../motore/bussola.js";
import {eseguiQuiz} from "../motore/quiz.js";

const TOLLERANZA = 20;   // gradi di errore accettati
function domanda(r, d){
  return {
    testo: `Girati verso <b>${d.nome.toUpperCase()}</b> (${d.sigla}).`,
    disegna(corpo, rispondi){
      const {pano} = scenaConBussola(corpo, r);
      corpo.insertAdjacentHTML("afterbegin", `<p class="hint">Gira la ghiera finché ${d.sigla} è sull'indice, poi girati (trascina il paesaggio o usa le frecce) finché la punta rossa è nella casa.</p>`);
      const riga = document.createElement("p");
      riga.className = "centro";
      riga.innerHTML = `<button class="btn primario grande-btn">✋ Ci sono: guardo verso ${d.sigla}</button>`;
      corpo.appendChild(riga);
      riga.querySelector("button").onclick = () => {
        const dir = pano.direzione(), ok = scarto(dir, d.gradi) <= TOLLERANZA;
        const vero = perGradi(Math.round(dir / 45) * 45 % 360);
        rispondi(ok, ok ? `Stai guardando verso ${d.nome}.`
          : `Stavi guardando più o meno verso ${vero.nome}. Metti <b>${d.sigla}</b> sull'indice girando la ghiera, poi girati finché la punta rossa è dentro la casa.`);
      };
    },
  };
}

export function domandeGirati(r, n = 8){
  const card = r.mescola(CARDINALI), inter = r.mescola(DIREZIONI.filter(d => d.gradi % 90));
  const scelte = [];
  for (let i = 0; i < n; i++) scelte.push(i % 2 ? inter[(i >> 1) % 4] : card[(i >> 1) % 4]);
  return scelte.map(d => domanda(r, d));
}

export function avvia(el, api){
  eseguiQuiz(el, api, {domande: domandeGirati(casuale()), minimo: 6});
}
