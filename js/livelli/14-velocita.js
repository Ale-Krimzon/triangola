// Sezione 14 · Allenamento «La mia velocità» (da soli)
// Doppi passi contati in un tempo → metri al minuto; metri al minuto × minuti di cammino → metri.
// Le soste non contano (il cronometro si ferma). In salita la velocità cala.

import {casuale} from "../motore/caso.js";
import {tastierino} from "../motore/tasti.js";
import {eseguiQuiz} from "../motore/quiz.js";

const num = v => v.toLocaleString("it-IT");

function domanda(r, tipo){
  const passo = r.scegli([1.4, 1.5, 1.6]);
  let testo, giusta, spiega, unita = " m/min";
  if (tipo === "minuto"){
    const n = 50 + r.intero(16);
    giusta = Math.round(n * passo);
    testo = `In <b>1 minuto</b> conti <b>${n} doppi passi</b>. Il tuo doppio passo è di ${num(passo)} m. Quanti metri fai in un minuto?`;
    spiega = `${n} × ${num(passo)} = <b>${giusta} m al minuto</b>: è la tua velocità media in piano.`;
  } else if (tipo === "due"){
    const n = 100 + r.intero(31);
    giusta = Math.round(n * passo / 2);
    testo = `In <b>2 minuti</b> conti <b>${n} doppi passi</b> da ${num(passo)} m. Qual è la tua velocità, in metri al minuto?`;
    spiega = `${n} × ${num(passo)} = ${num(Math.round(n * passo))} m in 2 minuti, cioè <b>${giusta} m al minuto</b>.`;
  } else if (tipo === "strada"){
    const v = 60 + 5 * r.intero(7), t = 8 + r.intero(13);
    giusta = v * t; unita = " m";
    testo = `Cammini a <b>${v} m al minuto</b> per <b>${t} minuti</b>, senza soste. Quanti metri hai fatto?`;
    spiega = `${v} × ${t} = <b>${num(giusta)} m</b>.`;
  } else if (tipo === "sosta"){
    const v = 60 + 5 * r.intero(7), t = 15 + r.intero(16), s = 3 + r.intero(8);
    giusta = v * (t - s); unita = " m";
    testo = `Sei partito <b>${t} minuti</b> fa e ti sei fermato <b>${s} minuti</b> a bere, con il cronometro fermo. Vai a ${v} m al minuto. Quanta strada hai fatto?`;
    spiega = `Contano solo i minuti di cammino: ${t} − ${s} = ${t - s}; ${v} × ${t - s} = <b>${num(giusta)} m</b>.`;
  } else {
    const d = 600 + 60 * r.intero(15), t = r.scegli([8, 10, 12, 15]);
    giusta = Math.round(d / t);
    testo = `Hai fatto <b>${num(d)} m</b> in <b>${t} minuti</b> di cammino. Qual è la tua velocità media?`;
    spiega = `${num(d)} ÷ ${t} = <b>${giusta} m al minuto</b>.`;
  }
  return {
    testo,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="tastiera-box"></div>`;
      tastierino(corpo.querySelector(".tastiera-box"), {cifre: 4, unita, onInvio: n => rispondi(Math.abs(n - giusta) <= Math.max(2, giusta * .02), spiega)});
    },
  };
}

export function avvia(el, api){
  const r = casuale();
  const tipi = ["minuto", "due", "strada", "sosta", "media", r.scegli(["sosta", "strada"])];
  eseguiQuiz(el, api, {domande: tipi.map(t => domanda(r, t)), minimo: 4});
}
