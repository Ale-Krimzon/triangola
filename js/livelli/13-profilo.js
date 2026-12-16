// Sezione 13 · Allenamento «Disegna il profilo» (da soli)
// Sulla carta c'è un percorso dritto da A a B: quale di questi profili è il suo?
// Tra le risposte: quello giusto, lo stesso al contrario (da B ad A) e quello di un altro percorso.

import {casuale} from "../motore/caso.js";
import {creaRilievo, profilo} from "../motore/rilievo.js";
import {eseguiQuiz, domandaScelta} from "../motore/quiz.js";
import {cartina} from "./13-sali.js";

const f = v => Math.round(v * 10) / 10;

function grafico(p, min, max){
  const W = 220, H = 70, x = i => 12 + i / (p.length - 1) * (W - 24), y = v => H - 12 - (v - min) / (max - min || 1) * (H - 24);
  return `<svg viewBox="0 0 ${W} ${H}" class="profilo-svg" role="img" aria-label="Profilo"><line x1="12" y1="${H - 12}" x2="${W - 12}" y2="${H - 12}" stroke="#8f8677"/>`
    + `<polyline points="${p.map((v, i) => `${f(x(i))},${f(y(v))}`).join(" ")}" fill="none" stroke="#a86b2d" stroke-width="3" stroke-linejoin="round"/>`
    + `<text x="8" y="${H - 1}" font-size="10" font-weight="700">A</text><text x="${W - 14}" y="${H - 1}" font-size="10" font-weight="700">B</text></svg>`;
}

function domanda(r){
  for (let k = 0; k < 500; k++){
    const ril = creaRilievo(r), z0 = {x: 50 + r.intero(500), y: 50 + r.intero(500)};
    const pt = () => ({x: z0.x + 40 + r() * 320, y: z0.y + 40 + r() * 320});
    const A = pt(), B = pt(), C = pt(), E = pt();
    if (Math.hypot(A.x - B.x, A.y - B.y) < 220 || Math.hypot(C.x - E.x, C.y - E.y) < 200) continue;
    const p = profilo(ril, A, B, 30), q = profilo(ril, C, E, 30), rev = p.slice().reverse();
    const span = Math.max(...p) - Math.min(...p);
    if (span < 30 || Math.abs(p[0] - p.at(-1)) < 20) continue;
    // l'altro profilo deve essere ben diverso
    const diff = (u, v) => u.reduce((s, x, i) => s + Math.abs((x - Math.min(...u)) - (v[i] - Math.min(...v))), 0) / u.length;
    if (diff(p, q) < 12 || diff(rev, q) < 12) continue;
    const min = Math.min(...p, ...q), max = Math.max(...p, ...q);
    return {testo: "Quale è il <b>profilo</b> del percorso da <b>A</b> a <b>B</b>?", figura: cartina(ril, z0, {segni: [{...A, testo: "A"}, {...B, testo: "B"}], linea: [A, B]}),
      opzioni: [{t: grafico(p, min, max), ok: true}, {t: grafico(rev, min, max)}, {t: grafico(q, min, max)}],
      spiega: "Il profilo si legge da sinistra (A) a destra (B): dove attraversi le curve salendo la linea sale, dove le curve sono fitte è più ripida."};
  }
}

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: [...Array(5)].map(() => domandaScelta(r, domanda(r))), minimo: 3});
}
