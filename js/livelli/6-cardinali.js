// Sezione 6 · Allenamento «I punti cardinali sulla carta girata» (da soli)
// Le domande di 4.a3, ma la carta è girata ogni volta in un altro modo: il nord lo dice solo la freccia.
// Per aiutarsi c'è la 🧭 rosa dei venti trasparente, che esiste solo qui: si trascina sulla carta e si gira
// finché la sua N è parallela alla freccia del nord. Nelle prime tre domande parte già allineata.
import {casuale} from "../motore/caso.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {domandeCardinali} from "./4-cardinali.js";

export function avvia(el, api){
  eseguiQuiz(el, api, {domande: domandeCardinali(casuale(), {girata: true}), minimo: 7});
}
