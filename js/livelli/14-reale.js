// Sezione 14 · Allenamento «Quanto è più lunga?» (da soli)
// La carta misura in orizzontale (distanza planimetrica); camminando lungo il pendio la strada è più
// lunga: distanza reale = √(distanza² + dislivello²) (Pitagora). Per pendenze normali la differenza è
// piccola (10% → +0,5%); diventa grande solo sui pendii molto ripidi (100% → +41%).

import {casuale} from "../motore/caso.js";
import {tastierino} from "../motore/tasti.js";
import {eseguiQuiz, domandaScelta} from "../motore/quiz.js";

const num = v => v.toLocaleString("it-IT");

function calcolo(r){
  const d = r.scegli([100, 200, 300, 400]), pc = r.scegli([30, 40, 50, 60, 75, 100]), dz = d * pc / 100, vera = Math.round(Math.hypot(d, dz));
  return {
    testo: `Sulla carta il tratto è lungo <b>${d} m</b> e sale di <b>${dz} m</b>. Quanti metri cammini davvero lungo il pendio?`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<p class="hint centro">Distanza reale = √(distanza² + dislivello²)</p><div class="tastiera-box"></div>`;
      tastierino(corpo.querySelector(".tastiera-box"), {cifre: 4, unita: " m", onInvio: n => rispondi(Math.abs(n - vera) <= Math.max(2, vera * .02),
        `√(${d}² + ${dz}²) = √(${num(d * d)} + ${num(dz * dz)}) ≈ <b>${vera} m</b>: ${vera - d} m in più (${Math.round((vera / d - 1) * 100)}%).`)});
    },
  };
}

const FISSE = [
  {testo: "La distanza misurata sulla carta, rispetto alla strada vera lungo un pendio, è…", opzioni: [{t: "Sempre più corta (o uguale, se è in piano)", ok: true}, {t: "Sempre più lunga"}, {t: "Uguale"}],
    spiega: "La carta misura in <b>orizzontale</b> (distanza planimetrica). Lungo un pendio si cammina in salita o in discesa: la strada vera è sempre un po' più lunga."},
  {testo: "Un sentiero sale del 10%. Di quanto è più lunga la strada vera rispetto alla carta?", opzioni: [{t: "Pochissimo: circa lo 0,5%", ok: true}, {t: "Del 10%"}, {t: "Del doppio"}],
    spiega: "Con il 10% la differenza è minima: 1 km sulla carta sono circa 1005 m veri. In salita però servono molti più passi: è il passo che si accorcia, non la strada che si allunga."},
  {testo: "Sali un pendio del 100% (45°). Sulla carta il tratto è lungo 100 m. Quanto cammini davvero?", opzioni: [{t: "Circa 141 m", ok: true}, {t: "100 m"}, {t: "200 m"}, {t: "110 m"}],
    spiega: "√(100² + 100²) ≈ <b>141 m</b>: sui pendii molto ripidi la differenza diventa grande (+41%)."},
];

export function avvia(el, api){
  const r = casuale();
  const d = [calcolo(r), calcolo(r), calcolo(r), ...FISSE.map(x => domandaScelta(r, x))];
  eseguiQuiz(el, api, {domande: d, minimo: 4});
}
