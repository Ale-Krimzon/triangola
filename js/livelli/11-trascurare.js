// Sezione 11 · Allenamento «Quando si può trascurare?» (da soli)
// Regola pratica: 1° di errore su 1 km sposta di circa 17 m (3° su 1 km ≈ 50 m).

import {casuale} from "../motore/caso.js";
import {eseguiQuiz, domandaScelta} from "../motore/quiz.js";

const tondo = m => m < 20 ? Math.round(m) : m < 100 ? Math.round(m / 5) * 5 : Math.round(m / 10) * 10;
const fuori = (km, g) => km * 1000 * Math.tan(g * Math.PI / 180);

function quanto(r){
  const km = [.5, 1, 1.5, 2, 3][r.intero(5)], g = 2 + r.intero(6), m = tondo(fuori(km, g));
  const altre = [tondo(m / 8), tondo(m * 4), tondo(m / 3 + 1)].filter((x, i, a) => x !== m && a.indexOf(x) === i);
  return {testo: `Cammini <b>${km.toLocaleString("it-IT")} km</b> all'azimut con un errore di <b>${g}°</b>. Di quanto finisci fuori, più o meno?`,
    opzioni: [{t: `circa ${m} m`, ok: true}, ...altre.slice(0, 3).map(x => ({t: `circa ${x} m`}))],
    spiega: `Regola pratica: <b>1° su 1 km ≈ 17 m</b>. Quindi ${g}° su ${km.toLocaleString("it-IT")} km ≈ 17 × ${g} × ${km.toLocaleString("it-IT")} ≈ <b>${m} m</b>.`};
}

const FISSE = r => [
  {testo: "Regola pratica: 1° di errore su 1 km di cammino ti sposta di circa…", opzioni: [{t: "17 m", ok: true}, {t: "1 m"}, {t: "100 m"}, {t: "1 km"}],
    spiega: "Circa <b>17 m</b> per grado e per chilometro. Con 3° su 1 km sono già una cinquantina di metri."},
  (() => { const km = [.6, .8, 1.2][r.intero(3)], g = 4 + r.intero(4), m = tondo(fuori(km, g));
    return {testo: `Cerchi una tenda nascosta nel bosco a <b>${Math.round(km * 1000)} m</b>, marciando all'azimut. La declinazione è di <b>${g}°</b>. La correggi?`,
      opzioni: [{t: `Sì: senza correzione finirei circa ${m} m fuori`, ok: true}, {t: "No: pochi gradi non contano mai"}],
      spiega: `Nel bosco non vedi lontano: ${m} m di errore bastano per non trovare la tenda. Qui la declinazione <b>va corretta</b>.`}; })(),
  {testo: "Segui un sentiero ben segnato fino al rifugio. La declinazione conta?", opzioni: [{t: "No: è il sentiero a guidarti", ok: true}, {t: "Sì, va corretta a ogni passo"}],
    spiega: "Se segui un sentiero non marci all'azimut: è il sentiero a portarti. La bussola serve solo per controllare di essere su quello giusto."},
  {testo: "Vai verso un lungo torrente 300 m davanti a te, poi lo segui fino al ponte. Con 2° di declinazione, la correggi?", opzioni: [{t: "Si può trascurare: arriverei al torrente circa 10 m più in là", ok: true}, {t: "Va corretta: finirei 300 m fuori"}],
    spiega: "2° su 300 m sono circa <b>10 m</b>: il torrente è lungo, lo trovi lo stesso. È la tecnica del <b>corrimano</b> (sezione 17)."},
];

export function avvia(el, api){
  const r = casuale();
  const d = [quanto(r), quanto(r), ...FISSE(r)];
  eseguiQuiz(el, api, {domande: r.mescola(d).map(x => domandaScelta(r, x)), minimo: 4});
}
