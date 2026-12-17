// Sezione 18 · Allenamento «Torna all'ultimo punto sicuro» (da soli)
// Dal diario dei tratti si torna indietro: i tratti al contrario, dall'ultimo al primo, ognuno con il
// reciproco (± 180°) e gli stessi doppi passi.
import {casuale} from "../motore/caso.js";
import {tastierino} from "../motore/tasti.js";
import {eseguiQuiz, domandaScelta} from "../motore/quiz.js";

const tre = g => String(((Math.round(g) % 360) + 360) % 360).padStart(3, "0");
const diario = (r, n) => [...Array(n)].map(() => ({az: 5 * r.intero(72), p: 40 + 10 * r.intero(15)}));
const elenco = d => `<ol class="diario-quiz">${d.map(t => `<li><b>${tre(t.az)}°</b> · ${t.p} doppi passi</li>`).join("")}</ol>`;

function primoRitorno(r){
  const d = diario(r, 2 + r.intero(2)), ult = d.at(-1), giusta = (ult.az + 180) % 360;
  return {
    testo: `Il tuo diario dei tratti, dall'ultimo punto sicuro:${elenco(d)}Ti accorgi di esserti perso. Con che <b>azimut</b> fai il primo tratto per tornare indietro?`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="tastiera-box"></div>`;
      tastierino(corpo.querySelector(".tastiera-box"), {cifre: 3, tre: true, unita: "°", onInvio: n => rispondi(Math.abs(((n - giusta) % 360 + 540) % 360 - 180) <= 1,
        `Si comincia dall'<b>ultimo</b> tratto, al contrario: ${tre(ult.az)} ${ult.az < 180 ? "+" : "−"} 180 = <b>${tre(giusta)}°</b>, per ${ult.p} doppi passi. Oppure: ghiera com'è, e il <b>bianco nella casa</b>.`)});
    },
  };
}

function tuttoIlRitorno(r){
  const d = diario(r, 3), giusta = d.slice().reverse().map(t => `${tre(t.az + 180)}° · ${t.p}`).join(" → ");
  const sbagliate = [d.map(t => `${tre(t.az + 180)}° · ${t.p}`).join(" → "), d.slice().reverse().map(t => `${tre(t.az)}° · ${t.p}`).join(" → "), d.slice().reverse().map(t => `${tre(t.az + 90)}° · ${t.p}`).join(" → ")];
  return {testo: `Il tuo diario dei tratti:${elenco(d)}Per tornare al punto di partenza, quali tratti fai (azimut · doppi passi)?`,
    opzioni: [{t: giusta, ok: true}, ...sbagliate.map(t => ({t}))],
    spiega: "Al contrario sia l'<b>ordine</b> (dall'ultimo al primo) sia la <b>direzione</b> (il reciproco, ± 180°); i doppi passi restano gli stessi."};
}

export function avvia(el, api){
  const r = casuale();
  const d = [primoRitorno(r), primoRitorno(r), primoRitorno(r), domandaScelta(r, tuttoIlRitorno(r)), domandaScelta(r, tuttoIlRitorno(r)), primoRitorno(r)];
  eseguiQuiz(el, api, {domande: d, minimo: 4});
}
