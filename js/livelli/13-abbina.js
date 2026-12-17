// Sezione 13 · Allenamento «Abbina profilo e montagna» (da soli)
// Si vede il profilo di una montagna (di lato) e si sceglie il suo simbolo con le curve di livello (dall'alto).

import { casuale } from '../motore/caso.js';
import { eseguiQuiz, domandaScelta } from '../motore/quiz.js';
import { MONTAGNE, sagomaSvg, simboloSvg, scalaComune } from '../motore/montagne.js';

function domanda(r, giusta) {
  const altre = r.mescola(Object.keys(MONTAGNE).filter((k) => k !== giusta)).slice(0, 2);
  const scelte = [giusta, ...altre].map((k) => MONTAGNE[k]);
  return {
    testo: 'Questo è il profilo di una montagna, vista da sud. Quale è il suo simbolo?',
    figura: sagomaSvg(MONTAGNE[giusta], scalaComune(scelte)),
    opzioni: scelte.map((m, i) => ({ t: simboloSvg(m, { lettere: true }), ok: i === 0 })),
    spiega: `È <b>${MONTAGNE[giusta].nome.toLowerCase()}</b>.`,
  };
}

export function avvia(el, api) {
  const r = casuale();
  const tipi = r.mescola(Object.keys(MONTAGNE)).slice(0, 5);
  eseguiQuiz(el, api, { domande: tipi.map((k) => domandaScelta(r, domanda(r, k))), minimo: 3 });
}
