// Sezione 14 · Allenamento «Percentuale o gradi?» (da soli)
// La pendenza si dice in percentuale (metri di salita ogni 100 m di strada sulla carta) o in gradi
// (l'angolo del pendio). Non sono la stessa cosa: 100% = 45°, non 90°. Gradi = arcotangente della pendenza.

import {casuale} from "../motore/caso.js";
import {eseguiQuiz, domandaScelta} from "../motore/quiz.js";

const gradi = pc => Math.round(Math.atan(pc / 100) * 180 / Math.PI);

function aGradi(r, pc){
  const g = gradi(pc), altre = [pc, Math.round(pc * .9), Math.round(g / 2), g + 12].filter((x, i, a) => x !== g && a.indexOf(x) === i).slice(0, 3);
  return {testo: `Un pendio ha una pendenza del <b>${pc}%</b>. Più o meno, di quanti gradi è inclinato?`,
    opzioni: [{t: `circa ${g}°`, ok: true}, ...altre.map(x => ({t: `circa ${x}°`}))],
    spiega: `Il ${pc}% vuol dire ${pc} m di salita ogni 100 m: è un angolo di circa <b>${g}°</b>. I gradi sono sempre <b>meno</b> della percentuale.`};
}

const FISSE = [
  {testo: "Un pendio del <b>100%</b> è…", opzioni: [{t: "Inclinato di 45°: sali 1 m ogni metro", ok: true}, {t: "Una parete verticale (90°)"}, {t: "In piano"}],
    spiega: "100% = per ogni metro avanti sali di un metro: è un angolo di <b>45°</b>. Una parete verticale avrebbe una pendenza infinita."},
  {testo: "Che cosa vuol dire una pendenza del <b>10%</b>?", opzioni: [{t: "Sali di 10 m ogni 100 m di strada sulla carta", ok: true}, {t: "Sali di 10 m ogni metro"}, {t: "Il pendio è inclinato di 10°"}],
    spiega: "La percentuale dice quanti metri sali ogni <b>100 m</b> in orizzontale. Il 10% è circa 6°."},
  {testo: "Un sentiero sale del 20%. Un altro sale di 20°. Quale è più ripido?", opzioni: [{t: "Quello di 20°", ok: true}, {t: "Quello del 20%"}, {t: "Sono uguali"}],
    spiega: "20° sono circa il <b>36%</b>, mentre il 20% è circa 11°: è più ripido quello di 20°."},
];

export function avvia(el, api){
  const r = casuale();
  const d = [aGradi(r, r.scegli([10, 15, 20])), aGradi(r, r.scegli([30, 40, 50])), aGradi(r, r.scegli([70, 80, 150])), ...FISSE];
  eseguiQuiz(el, api, {domande: r.mescola(d).map(x => domandaScelta(r, x)), minimo: 4});
}
