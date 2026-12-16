// Sezione 5 · Prova finale «La patente del cartografo» (da soli)
// Un po' di tutto: leggere i quadretti, dire cosa c'è in un quadretto,
// spostarsi sul reticolo e passare dal reticolo alla bussola (direzione e azimut).
// 8 domande, ne servono 6 giuste per il distintivo.

import {casuale} from "../motore/caso.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {domandeLeggi} from "./5-leggi.js";
import {domandeDaQuiALa} from "./5-daquiala.js";

export function avvia(el, api){
  const r = casuale();
  const domande = [
    ...domandeLeggi(r, {dove: 2, tocca: 1, cosa: 1}),
    ...domandeDaQuiALa(r, {passi: 1, direzione: 1, azimut: 1, cammina: 1}),
  ];
  eseguiQuiz(el, api, {domande, minimo: 6});
}
