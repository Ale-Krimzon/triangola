// Lezione 19.7 · Allenamento «I conti per aggirare» (da soli)
// Triangolo dei 60° e metodo dei 90°: gli azimut di ogni tratto, con il giro oltre i 360°.
import {casuale} from "../motore/caso.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {scelta, tre} from "./19-comune.js";

function sessanta(r){
  const az = r.intero(36) * 10, destra = r() < .5, primo = r() < .5;
  const a1 = destra ? az + 60 : az - 60, a2 = destra ? az - 60 : az + 60;
  const lato = destra ? "a destra" : "a sinistra";
  if (primo)
    return scelta(r, `Cammini a <b>${tre(az)}°</b> e c'è un ostacolo. Lo aggiri con il triangolo dei 60°, ${lato}. Che azimut prendi per il <b>primo</b> tratto?`,
      `${tre(a1)}°`, [`${tre(a2)}°`, `${tre(destra ? az + 90 : az - 90)}°`, `${tre(az + 180)}°`],
      `${destra ? "A destra si aggiunge" : "A sinistra si toglie"}: ${tre(az)} ${destra ? "+" : "−"} 60 = <b>${tre(a1)}°</b>${(a1 < 0 || a1 >= 360) ? " (con il giro dei 360°)" : ""}.`);
  return scelta(r, `Cammini a <b>${tre(az)}°</b>. Hai fatto il primo tratto del triangolo dei 60° ${lato} (a ${tre(a1)}°). Che azimut prendi per il <b>secondo</b> tratto?`,
    `${tre(a2)}°`, [`${tre(az)}°`, `${tre(a1 + 180)}°`, `${tre(a1)}°`],
    `Il secondo tratto è dall'altra parte della linea: ${tre(az)} ${destra ? "−" : "+"} 60 = <b>${tre(a2)}°</b>. Poi riprendi ${tre(az)}°.`);
}
function distanza(r){
  const d = r.scegli([30, 40, 50, 60, 80]);
  return scelta(r, `Con il triangolo dei 60° fai due tratti da <b>${d} m</b>. Di quanto sei andato avanti sulla tua linea?`,
    `${d} m`, [`${2 * d} m`, `${Math.round(d / 2)} m`, `${Math.round(d * 1.73)} m`],
    `I tre lati del triangolo sono uguali (triangolo equilatero): sei avanti di <b>${d} m</b>.`);
}
function novanta(r){
  const az = r.intero(36) * 10;
  return scelta(r, `Cammini a <b>${tre(az)}°</b>. Aggiri un ostacolo di sbieco con i 90°, a destra. Che azimut ha l'<b>ultimo</b> tratto, quello per tornare sulla linea?`,
    `${tre(az - 90)}°`, [`${tre(az + 90)}°`, `${tre(az)}°`, `${tre(az + 180)}°`],
    `Primo tratto ${tre(az + 90)}°, poi ${tre(az)}° per superare l'ostacolo, poi ${tre(az)} − 90 = <b>${tre(az - 90)}°</b> per gli stessi passi del primo tratto.`);
}

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: [sessanta(r), sessanta(r), sessanta(r), distanza(r), novanta(r), novanta(r)], minimo: 4});
}
