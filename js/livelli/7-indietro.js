// Sezione 7 · Allenamento «Torna indietro: il bianco nella casa» (da soli)
// Sei arrivato da qualche parte camminando con un azimut. Per tornare indietro non serve fare
// conti: lasci la ghiera com'era e ti giri finché è la parte BIANCA dell'ago a entrare nella casa.

import {casuale} from "../motore/caso.js";
import {scenaConBussola, scarto} from "../motore/bussola.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {OGGETTI} from "./2-direzione.js";

const tre = g => String(g).padStart(3, "0");

function domanda(r){
  const az = r.intero(36) * 10 + r.intero(10), meta = r.scegli(OGGETTI);
  return {
    testo: `Sei arrivato a ${meta.nome} ${meta.icona} camminando con azimut <b>${tre(az)}°</b>. Ora torna indietro: metti ${tre(az)} sulla ghiera e girati finché il <b>bianco</b> è nella casa.`,
    disegna(corpo, rispondi){
      const {pano} = scenaConBussola(corpo, r, {gradi: true});
      corpo.insertAdjacentHTML("beforeend", `<p class="centro"><button class="btn primario grande-btn">✋ Ci sono: guardo da dove sono venuto</button></p>`);
      corpo.querySelector(".grande-btn").onclick = () => {
        const dir = Math.round(pano.direzione()), giusto = (az + 180) % 360, e = scarto(dir, giusto);
        rispondi(e <= 8, `Per tornare dovevi guardare verso <b>${tre(giusto)}°</b>, tu guardavi verso ${tre(dir)}°.${e <= 8 ? "" : e > 150 ? " Hai messo il rosso nella casa: così riparti nella stessa direzione dell'andata!" : " Controlla che la ghiera sia su " + tre(az) + " e che il bianco sia proprio dentro la casa."}`);
      };
    },
  };
}

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: Array.from({length: 6}, () => domanda(r)), minimo: 5});
}
