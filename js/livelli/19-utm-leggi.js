// Lezione 19.4 · Allenamento «Leggi le coordinate UTM» (da soli)
// Un pezzo di carta con il reticolato chilometrico (4 × 4 km, con i numeri ai bordi): si leggono Est e Nord di un punto.
import {casuale} from "../motore/caso.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {scelta} from "./19-comune.js";

const mil = v => v.toLocaleString("it-IT").replace(/\./g, " ");   // 4 655 300
const K = 100;   // pixel per km nel disegno

function figura(e0, n0, p){
  const X = e => 40 + (e - e0 * 1000) / 1000 * K, Y = n => 40 + 4 * K - (n - n0 * 1000) / 1000 * K;
  let s = `<svg viewBox="0 0 ${4 * K + 80} ${4 * K + 80}" class="cartina-svg" role="img" aria-label="Reticolato chilometrico">`;
  s += `<rect x="40" y="40" width="${4 * K}" height="${4 * K}" fill="#f6f1e3" stroke="#26241f" stroke-width="2"/>`;
  for (let i = 0; i <= 4; i++){
    s += `<line x1="${40 + i * K}" y1="40" x2="${40 + i * K}" y2="${40 + 4 * K}" stroke="#1f6fb3" stroke-width="1.5"/>`;
    s += `<line x1="40" y1="${40 + i * K}" x2="${40 + 4 * K}" y2="${40 + i * K}" stroke="#1f6fb3" stroke-width="1.5"/>`;
    const e = e0 + i, n = n0 + 4 - i;
    s += `<text x="${40 + i * K}" y="30" font-size="15" text-anchor="middle"><tspan font-size="11">${String(e).slice(0, -2)}</tspan><tspan font-weight="700">${String(e).slice(-2)}</tspan></text>`;
    s += `<text x="34" y="${45 + i * K}" font-size="15" text-anchor="end"><tspan font-size="11">${String(n).slice(0, -2)}</tspan><tspan font-weight="700">${String(n).slice(-2)}</tspan></text>`;
  }
  s += `<circle cx="${X(p.e)}" cy="${Y(p.n)}" r="9" fill="#c62828" stroke="#fff" stroke-width="3"/><text x="${X(p.e) + 13}" y="${Y(p.n) - 9}" font-size="18" font-weight="700">P</text>`;
  s += `<text x="${40 + 4 * K}" y="${4 * K + 72}" font-size="12" text-anchor="end" fill="#6d6a5f">righe ogni 1 km · fuso 33T</text>`;
  return s + `</svg>`;
}

function domanda(r){
  const e0 = 370 + r.intero(25), n0 = 4640 + r.intero(30);
  const ke = r.intero(4), kn = r.intero(4), de = (1 + r.intero(9)) * 100, dn = (1 + r.intero(9)) * 100;
  const p = {e: (e0 + ke) * 1000 + de, n: (n0 + kn) * 1000 + dn};
  const c = (e, n) => `E ${mil(e)} · N ${mil(n)}`;
  return scelta(r, "Quali sono le coordinate UTM del punto <b>P</b>? (Le righe sono ogni chilometro.)",
    c(p.e, p.n),
    [c(p.n, p.e), c(p.e - de + (1000 - de), p.n), c(p.e, p.n - dn + (1000 - dn)), c(p.e + 1000, p.n - 1000), c(p.e - 1000, p.n)],
    `La riga verticale a sinistra di P è ${e0 + ke} km, e P è ${de} m più a destra: <b>E ${mil(p.e)}</b>. La riga orizzontale sotto P è ${mil(n0 + kn)} km, e P è ${dn} m più su: <b>N ${mil(p.n)}</b>. Prima l'Est, poi il Nord.`,
    figura(e0, n0, p));
}
const concetti = r => [
  scelta(r, "Nelle coordinate UTM, cosa si dice per primo?", "L'Est", ["Il Nord", "La quota", "Il fuso, poi il Nord"],
    "Prima l'<b>Est</b> (righe verticali), poi il <b>Nord</b> (righe orizzontali): come «prima la lettera, poi il numero» del reticolo della sezione 5."),
];

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: [domanda(r), domanda(r), domanda(r), domanda(r), ...concetti(r)], minimo: 3});
}
