// Sezione 3 · Allenamento «Leggi la ghiera» (da soli)
// La ghiera è girata su un azimut: bisogna leggerlo sull'indice e scriverlo con tre cifre.
// Metà delle domande ha la lente (si legge il grado esatto: ±1° va bene),
// metà no (si stima tra i segni da 5°: ±3° va bene).

import {casuale} from "../motore/caso.js";
import {bussolaSvg, lenteSvg, scarto} from "../motore/bussola.js";
import {tastierino} from "../motore/tasti.js";
import {eseguiQuiz} from "../motore/quiz.js";

const tre = g => String(g).padStart(3, "0");

function domanda(r, conLente){
  const v = r.intero(360), tolleranza = conLente ? 1 : 3;
  return {
    testo: `Che azimut si legge sull'indice? Scrivilo con <b>tre cifre</b>.${conLente ? "" : " <span class=\"hint\">(Senza lente: stima tra i segni.)</span>"}`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="bussola-grande">${bussolaSvg({gradi: true, ghiera: v, ago: r.intero(360)})}</div>
        ${conLente ? `<div class="lente-box">${lenteSvg(v)}</div>` : ""}
        <div class="tastiera-box"></div>`;
      tastierino(corpo.querySelector(".tastiera-box"), {cifre: 3, tre: true, unita: "°", onInvio: (n, t) => {
        const e = scarto(n, v), ok = n < 360 && e <= tolleranza;
        rispondi(ok, `${ok && e === 0 ? "Perfetto: " : ""}sull'indice c'è <b>${tre(v)}°</b>${e && n < 360 ? `; tu hai scritto ${t}°, ${e}° di differenza` : ""}.${n >= 360 ? " Ricorda: l'azimut va da 000° a 359°." : ""}${ok ? "" : " Leggi sempre il numero sotto l'indice, non vicino all'ago."}`);
      }});
    },
  };
}

export function domandeGhiera(r, n = 8){
  return r.mescola(Array.from({length: n}, (_, i) => domanda(r, i % 2 === 0)));
}

export function avvia(el, api){
  eseguiQuiz(el, api, {domande: domandeGhiera(casuale()), minimo: 6});
}
