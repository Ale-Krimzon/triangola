// Sezione 20 · Allenamento «La legenda della carta reale» (da soli). Non serve nessuna carta scaricata.
import { casuale } from '../motore/caso.js';
import { eseguiQuiz } from '../motore/quiz.js';
import { scelta } from './19-comune.js';

const DOMANDE = (r) => [
  scelta(r, 'Sulle carte topografiche, di che colore sono di solito le curve di livello?', 'Marroni', ['Blu', 'Verdi', 'Rosse'],
    'Le curve di livello sono di solito <b>marroni</b> (o arancio-bruno), con le curve maestre più marcate.'),
  scelta(r, 'Di che colore sono di solito fiumi, torrenti, laghi e sorgenti?', 'Azzurri o blu', ['Marroni', 'Neri', 'Gialli'],
    "L'acqua è <b>azzurra o blu</b>: fiumi, torrenti, laghi, sorgenti, e anche le curve sui ghiacciai."),
  scelta(r, 'Cosa indica di solito il colore verde?', 'Boschi e vegetazione', ['Prati in salita', 'Zone protette sempre', 'Acqua ferma'],
    'Il <b>verde</b> indica boschi e vegetazione; a volte con simboli diversi per bosco, cespugli, frutteti.'),
  scelta(r, 'Su una carta dei sentieri vedi una linea rossa tratteggiata con un numero. Cos\'è, di solito?', 'Un sentiero segnato, con il suo numero',
    ['Un confine', 'Una linea elettrica', 'Un torrente secco'],
    'Sulle carte escursionistiche i sentieri segnati sono spesso <b>rossi tratteggiati</b>, con il numero del sentiero (come sui segnavia bianco-rossi).'),
  scelta(r, 'Vicino a una cima c\'è un puntino con accanto «2486». Cos\'è?', 'Un punto quotato: la quota di quel punto, in metri',
    ['Il numero del sentiero', "L'anno della carta", 'La distanza dal paese'],
    'Il <b>punto quotato</b> è un punto con la sua quota scritta accanto, in metri sul livello del mare.'),
  scelta(r, 'Dove trovi la scala, l\'equidistanza e il datum di una carta?', 'A margine della carta, nella legenda', ['Sul retro della bussola', 'Non ci sono mai', 'Solo su internet'],
    "A margine (o nella legenda) ci sono scala, equidistanza delle curve, datum e coordinate, declinazione, e il significato dei simboli."),
  scelta(r, 'Sulla carta 1:25 000 l\'equidistanza è di 25 m. Attraversi 4 curve salendo: di quanto sei salito?', '100 m', ['4 m', '25 m', '40 m'],
    '4 curve × 25 m = <b>100 m</b>. Attenzione: nel gioco le curve erano ogni 10 m, sulle carte vere spesso no.'),
];

export function avvia(el, api) {
  const r = casuale();
  eseguiQuiz(el, api, { domande: r.mescola(DOMANDE(r)), minimo: 5 });
}
