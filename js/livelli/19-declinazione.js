// Lezione 19.1 · Allenamento «La declinazione di oggi» (da soli)
// Da una declinazione stampata su una carta vecchia (con la variazione annua) alla declinazione di oggi.
import {casuale} from "../motore/caso.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {scelta, gp} from "./19-comune.js";

function domanda(r){
  const anno = r.scegli([1990, 1995, 2000, 2005, 2010, 2015]), oggi = 2026, anni = oggi - anno;
  const d0 = (r.intero(30) * 5 + 30) / 60, va = r.scegli([4, 5, 6, 7, 8]);   // gradi; primi all'anno
  const giusta = d0 + anni * va / 60;
  return scelta(r,
    `Sulla tua carta c'è scritto: «Declinazione magnetica al ${anno}: <b>${gp(d0)} Est</b>. Variazione annua: <b>+${va}'</b>». Quanto è la declinazione nel ${oggi}?`,
    `${gp(giusta)} Est`,
    [`${gp(d0)} Est`, `${gp(d0 + anni * va / 100)} Est`, `${gp(d0 + va / 60)} Est`, `${gp(d0 - anni * va / 60)} Est`, `${gp(giusta + 1)} Est`],
    `Sono passati ${anni} anni: ${anni} × ${va}' = ${anni * va}' = ${gp(anni * va / 60)}. ${gp(d0)} + ${gp(anni * va / 60)} = <b>${gp(giusta)} Est</b>. Ricorda: un grado ha 60 primi.`);
}

const CONCETTI = r => [
  scelta(r, "Perché sulle carte la declinazione ha una data?", "Perché il nord magnetico si sposta piano piano ogni anno",
    ["Perché la carta si consuma", "Perché la Terra gira", "Perché cambia con le stagioni"],
    "Il polo magnetico si sposta: la declinazione cambia un po' ogni anno. Per questo accanto al valore c'è l'anno e la variazione annua."),
  scelta(r, "Quanti primi ci sono in un grado?", "60", ["100", "10", "360"], "Un grado = 60 primi (60'), come un'ora = 60 minuti."),
];

export function avvia(el, api){
  const r = casuale();
  const d = [domanda(r), domanda(r), domanda(r), domanda(r), ...CONCETTI(r)];
  eseguiQuiz(el, api, {domande: r.mescola(d), minimo: 4});
}
