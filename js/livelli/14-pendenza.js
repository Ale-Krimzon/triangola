// Sezione 14 · Allenamento «Calcola la pendenza» (da soli)
// Pendenza (%) = dislivello ÷ distanza sulla carta × 100. Prima con i numeri, poi leggendo il
// dislivello sulle curve di livello tra due punti che stanno proprio su una curva.

import {casuale} from "../motore/caso.js";
import {creaRilievo, quota} from "../motore/rilievo.js";
import {tastierino} from "../motore/tasti.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {cartina} from "./13-sali.js";

function numeri(r){
  const d = r.scegli([100, 150, 200, 250, 300, 400, 500]), pc = r.scegli([5, 8, 10, 12, 15, 20, 25, 30, 40]), dz = Math.round(d * pc / 100);
  const giusta = Math.round(dz / d * 100);
  return {testo: `Sulla carta un tratto è lungo <b>${d} m</b> e sale di <b>${dz} m</b>. Qual è la sua pendenza?`, giusta,
    spiega: `${dz} ÷ ${d} × 100 = <b>${giusta}%</b>: ogni 100 m di strada sulla carta sali di ${giusta} m.`};
}

function dallaCarta(r){
  for (let k = 0; k < 800; k++){
    const ril = creaRilievo(r), z0 = {x: 50 + r.intero(500), y: 50 + r.intero(500)};
    const pt = () => ({x: z0.x + 50 + r() * 300, y: z0.y + 50 + r() * 300});
    const A = pt(), B = pt(), qa = quota(ril, A), qb = quota(ril, B), La = Math.round(qa / 10) * 10, Lb = Math.round(qb / 10) * 10;
    if (Math.abs(qa - La) > 1 || Math.abs(qb - Lb) > 1 || La === Lb) continue;
    const d = Math.round(Math.hypot(A.x - B.x, A.y - B.y) / 10) * 10;
    if (d < 120 || d > 320) continue;
    // il dislivello deve essere una salita o una discesa sola (niente colline in mezzo)
    let mono = true, prev = qa;
    for (let i = 1; i <= 30; i++){ const q = quota(ril, {x: A.x + (B.x - A.x) * i / 30, y: A.y + (B.y - A.y) * i / 30}); if ((q - prev) * (Lb - La) < -0.3) mono = false; prev = q; }
    if (!mono) continue;
    const dz = Math.abs(Lb - La), giusta = Math.round(dz / d * 100);
    return {testo: `<b>A</b> e <b>B</b> stanno proprio su due curve di livello; sulla carta sono distanti <b>${d} m</b>. Leggi il dislivello e calcola la pendenza.`,
      figura: cartina(ril, z0, {segni: [{...A, testo: "A"}, {...B, testo: "B"}], linea: [A, B]}), giusta,
      spiega: `A è a ${La} m, B a ${Lb} m: dislivello ${dz} m. ${dz} ÷ ${d} × 100 ≈ <b>${giusta}%</b>.`};
  }
}

const domanda = q => ({
  testo: q.testo,
  disegna(corpo, rispondi){
    corpo.innerHTML = `${q.figura ? `<div class="figura-quiz">${q.figura}</div>` : ""}<div class="tastiera-box"></div>`;
    tastierino(corpo.querySelector(".tastiera-box"), {cifre: 3, unita: " %", onInvio: n => rispondi(Math.abs(n - q.giusta) <= Math.max(1, q.giusta * .1), q.spiega)});
  },
});

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: [numeri(r), numeri(r), numeri(r), dallaCarta(r), dallaCarta(r), dallaCarta(r)].map(domanda), minimo: 4});
}
