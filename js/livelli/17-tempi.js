// Sezione 17 · Allenamento «Calcola i tempi» (da soli)
// Regola del gioco (una stima, ogni gruppo la adatta alla propria velocità, sezione 15):
//   15 minuti per ogni km di strada + 15 minuti per ogni 100 m di salita + 5 minuti per ogni 100 m di discesa.

import {casuale} from "../motore/caso.js";
import {tastierino} from "../motore/tasti.js";
import {eseguiQuiz} from "../motore/quiz.js";

export const tempo = (km, su, giu) => Math.round(km * 15 + su / 100 * 15 + giu / 100 * 5);
const num = v => v.toLocaleString("it-IT");

function domanda(r, tipo){
  const km = r.scegli([1, 1.5, 2, 2.5, 3, 4]);
  const su = tipo === "piano" ? 0 : tipo === "giu" ? 0 : 100 * (1 + r.intero(5));
  const giu = tipo === "giu" || tipo === "misto" ? 100 * (1 + r.intero(4)) : 0;
  const giusta = tempo(km, su, giu);
  const pezzi = [`${num(km)} km → ${num(km * 15)} min`];
  if (su) pezzi.push(`${su} m di salita → ${su / 100 * 15} min`);
  if (giu) pezzi.push(`${giu} m di discesa → ${giu / 100 * 5} min`);
  return {
    testo: `Una tappa è lunga <b>${num(km)} km</b>${su ? `, con <b>${su} m di salita</b>` : ""}${giu ? `${su ? " e" : ","} <b>${giu} m di discesa</b>` : ""}${!su && !giu ? ", tutta in piano" : ""}. Quanti <b>minuti</b> ci vogliono, con la regola del gioco?`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<p class="hint centro">Regola: 15 min per km · 15 min ogni 100 m di salita · 5 min ogni 100 m di discesa</p><div class="tastiera-box"></div>`;
      tastierino(corpo.querySelector(".tastiera-box"), {cifre: 3, unita: " min", onInvio: n => rispondi(Math.abs(n - giusta) <= 2, `${pezzi.join(" · ")}: in tutto <b>${giusta} minuti</b> (${Math.floor(giusta / 60) ? `${Math.floor(giusta / 60)} h ` : ""}${giusta % 60} min), senza le soste.`)});
    },
  };
}

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: ["piano", "su", "su", "giu", "misto", "misto"].map(t => domanda(r, t)), minimo: 4});
}
