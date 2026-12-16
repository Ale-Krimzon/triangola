// Sezione 8 · Allenamento «Il reciproco: dal bianco nella casa ai numeri» (da soli)
// Il reciproco di un azimut è la direzione opposta: +180° se l'azimut è meno di 180°, −180° se è di più.
// È il «bianco nella casa» della sezione 7, detto con i numeri.

import {casuale} from "../motore/caso.js";
import {tastierino} from "../motore/tasti.js";
import {eseguiQuiz} from "../motore/quiz.js";

const tre = g => String(g).padStart(3, "0");
const rec = g => (g + 180) % 360;

const conTasti = (corpo, onInvio) => { corpo.innerHTML = `<div class="tastiera-box"></div>`; tastierino(corpo.querySelector(".tastiera-box"), {cifre: 3, tre: true, unita: "°", onInvio}); };
const spiega = g => `${tre(g)} ${g < 180 ? "+ 180" : "− 180"} = <b>${tre(rec(g))}°</b>${g < 180 ? " (era meno di 180: si aggiunge)" : " (era 180 o più: si toglie)"}.`;

const calcola = g => ({
  testo: `Qual è il reciproco dell'azimut <b>${tre(g)}°</b>?`,
  disegna: (corpo, rispondi) => conTasti(corpo, n => rispondi(n === rec(g), spiega(g))),
});
const vista = (g, nome, icona) => ({
  testo: `Dal tuo posto vedi ${nome} ${icona} con azimut <b>${tre(g)}°</b>. Con che azimut ${nome} vede te?`,
  disegna: (corpo, rispondi) => conTasti(corpo, n => rispondi(n === rec(g), `È il reciproco: ${spiega(g)} Sulla carta è la retta che parte da ${nome} e arriva a te.`)),
});
const bianco = g => ({
  testo: `La ghiera è su <b>${tre(g)}°</b> e ti giri finché il <b>bianco</b> è nella casa. Verso che azimut guardi?`,
  disegna: (corpo, rispondi) => conTasti(corpo, n => rispondi(n === rec(g), `Con il bianco nella casa guardi dalla parte opposta: ${spiega(g)}`)),
});

export function avvia(el, api){
  const r = casuale(), g = () => r.intero(360);
  const nomi = [["la torre", "🗼"], ["il campanile", "⛪"], ["l'antenna", "📡"]];
  const q = [calcola(g()), calcola(r.intero(180)), calcola(180 + r.intero(180)), calcola(r.scegli([0, 90, 180, 270])),
    ...nomi.slice(0, 2).map(([n, i]) => vista(g(), n, i)), bianco(g()), bianco(g())];
  eseguiQuiz(el, api, {domande: r.mescola(q), minimo: 6});
}
