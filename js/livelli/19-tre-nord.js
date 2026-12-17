// Lezione 19.1 · Allenamento «Tre nord sulla carta» (da soli)
// Nord del reticolo, nord vero e nord magnetico: l'angolo M tra reticolo e magnetico e il passaggio
// dall'azimut sulla carta a quello della bussola.
import {casuale} from "../motore/caso.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {scelta, tre} from "./19-comune.js";

const firma = v => (v > 0 ? `${v}° a est` : v < 0 ? `${-v}° a ovest` : "0°");

function angoloM(r){
  const c = r.scegli([-2, -1, 1, 2]), d = r.scegli([2, 3, 4, 5]), m = c + d;
  return scelta(r,
    `Il nord vero è <b>${firma(c)}</b> del nord del reticolo; il nord magnetico è <b>${firma(d)}</b> del nord vero. Di quanto è il nord magnetico rispetto al nord del reticolo?`,
    firma(m), [firma(d - c), firma(d), firma(c), firma(-m)],
    `Si sommano, con il segno: ${c > 0 ? "+" : "−"}${Math.abs(c)}° + ${d}° = <b>${firma(m)}</b> del nord del reticolo.`);
}
function cartaBussola(r){
  const m = r.scegli([3, 4, 5, 6]), az = 20 + r.intero(32) * 10, versoBussola = r() < .5;
  if (versoBussola)
    return scelta(r, `Il nord magnetico è <b>${m}° a est</b> del nord del reticolo. Sulla carta misuri <b>${tre(az)}°</b>. Cosa metti sulla bussola?`,
      `${tre(az - m)}°`, [`${tre(az + m)}°`, `${tre(az)}°`, `${tre(az - 2 * m)}°`],
      `Azimut magnetico = azimut sulla carta − M = ${tre(az)} − ${m} = <b>${tre(az - m)}°</b>.`);
  return scelta(r, `Il nord magnetico è <b>${m}° a est</b> del nord del reticolo. Alla bussola leggi <b>${tre(az)}°</b> verso un campanile. Che angolo tracci sulla carta?`,
    `${tre(az + m)}°`, [`${tre(az - m)}°`, `${tre(az)}°`, `${tre(az + 2 * m)}°`],
    `Azimut sulla carta = azimut magnetico + M = ${tre(az)} + ${m} = <b>${tre(az + m)}°</b>.`);
}
const concetto = r => scelta(r, "Perché le righe del reticolato chilometrico non puntano proprio al nord vero?",
  "Perché sono tutte parallele, mentre i meridiani si avvicinano verso il polo",
  ["Perché sono stampate storte", "Perché seguono il nord magnetico", "Perché la carta è vecchia"],
  "Le righe del reticolo sono parallele; i meridiani no. L'angolo tra loro è la convergenza: zero al centro del fuso.");

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: r.mescola([angoloM(r), angoloM(r), cartaBussola(r), cartaBussola(r), cartaBussola(r), concetto(r)]), minimo: 4});
}
