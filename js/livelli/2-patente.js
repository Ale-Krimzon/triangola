// Sezione 2 · Prova finale «La patente della bussola» (da soli)
// Un po' di tutto: le parti, quando fidarsi, girarsi verso una direzione
// e dire in che direzione è un oggetto. 8 domande, ne servono 6 giuste per il distintivo.

import {casuale} from "../motore/caso.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {domandeParti} from "./2-parti.js";
import {domandeFidi} from "./2-fidi.js";
import {domandeGirati} from "./2-girati.js";
import {domandeDirezione} from "./2-direzione.js";

export function avvia(el, api){
  const r = casuale();
  const domande = [
    ...domandeParti(r, {tocca: 1, nome: 1, serve: 0}),
    ...domandeFidi(r, 2),
    ...domandeGirati(r, 2),
    ...domandeDirezione(r, 2),
  ];
  eseguiQuiz(el, api, {domande, minimo: 6});
}
