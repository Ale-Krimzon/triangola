// Sezione 13 · Allenamento «Sali o scendi?» (da soli)
// Un pezzo di carta con le curve di livello (equidistanza 10 m, ogni 50 m più marcata con la quota).
// Tre tipi di domande: andando da A a B sali, scendi, resti in piano o passi un colle? Dove è più ripido?
// Che quota ha questo punto?

import {casuale} from "../motore/caso.js";
import {creaRilievo, quota, pendenza, profilo, isoipseSvg, trattiniSvg} from "../motore/rilievo.js";
import {eseguiQuiz, domandaScelta} from "../motore/quiz.js";

const f = v => Math.round(v * 10) / 10;
const LATO = 400;

// Un pezzo di carta di 400 m × 400 m con le curve di livello; segni: [{x, y, testo}] in metri, nel pezzo
export function cartina(ril, z0, {segni = [], linea = null, conche = []} = {}){
  const Y = y => LATO - (y - z0.y), X = x => x - z0.x;
  let s = `<svg viewBox="-10 -10 ${LATO + 20} ${LATO + 20}" class="cartina-svg" role="img" aria-label="Carta con le curve di livello">`;
  s += `<rect x="0" y="0" width="${LATO}" height="${LATO}" fill="#f6f1e3" stroke="#26241f" stroke-width="2"/>`;
  s += `<g transform="translate(${-z0.x} 0)">${isoipseSvg(ril, {Y, equi: 10, lato: LATO, passo: 8, x0: z0.x, y0: z0.y, spessore: 1.4})}${conche.map(c => trattiniSvg(ril, c, {equi: 10, Y, spessore: 1.4})).join("")}</g>`;
  if (linea) s += `<line x1="${f(X(linea[0].x))}" y1="${f(Y(linea[0].y))}" x2="${f(X(linea[1].x))}" y2="${f(Y(linea[1].y))}" stroke="#c62828" stroke-width="3" stroke-dasharray="9 6"/>`;
  for (const g of segni) s += `<circle cx="${f(X(g.x))}" cy="${f(Y(g.y))}" r="13" fill="#fff" stroke="#26241f" stroke-width="2"/><text x="${f(X(g.x))}" y="${f(Y(g.y) + 5)}" font-size="15" font-weight="700" text-anchor="middle">${g.testo}</text>`;
  s += `<g transform="translate(${LATO - 100} ${LATO - 16})"><rect width="50" height="5" fill="#26241f"/><rect x="50" width="50" height="5" fill="#fff" stroke="#26241f"/><text x="100" y="-4" font-size="10" text-anchor="end">100 m</text></g>`;
  return s + `<text x="6" y="${LATO - 8}" font-size="10" fill="#6d6a5f">curve ogni 10 m</text></svg>`;
}

const zona = r => ({x: 50 + r.intero(500), y: 50 + r.intero(500)});
const dentro = (z0, p, m = 40) => p.x > z0.x + m && p.x < z0.x + LATO - m && p.y > z0.y + m && p.y < z0.y + LATO - m;

function saliScendi(r){
  for (let k = 0; k < 400; k++){
    const ril = creaRilievo(r), z0 = zona(r);
    const A = {x: z0.x + 40 + r() * 320, y: z0.y + 40 + r() * 320}, B = {x: z0.x + 40 + r() * 320, y: z0.y + 40 + r() * 320};
    if (Math.hypot(A.x - B.x, A.y - B.y) < 200) continue;
    const p = profilo(ril, A, B, 40), a = p[0], b = p.at(-1), max = Math.max(...p), min = Math.min(...p);
    let giusta;
    if (max - Math.max(a, b) > 15 && min > Math.min(a, b) - 4) giusta = "Prima sali, poi scendi";
    else if (Math.min(a, b) - min > 15 && max < Math.max(a, b) + 4) giusta = "Prima scendi, poi sali";
    else if (max - min < 6) giusta = "Resti più o meno in piano";
    else if (b - a > 25 && max <= b + 3 && min >= a - 3) giusta = "Sali";
    else if (a - b > 25 && max <= a + 3 && min >= b - 3) giusta = "Scendi";
    else continue;
    const tutte = ["Sali", "Scendi", "Resti più o meno in piano", "Prima sali, poi scendi", "Prima scendi, poi sali"];
    return {testo: "Vai da <b>A</b> a <b>B</b> lungo la linea rossa. Che cosa fai?", figura: cartina(ril, z0, {segni: [{...A, testo: "A"}, {...B, testo: "B"}], linea: [A, B]}),
      opzioni: [{t: giusta, ok: true}, ...r.mescola(tutte.filter(x => x !== giusta)).slice(0, 3).map(t => ({t}))],
      spiega: "Guarda le quote delle curve marcate e conta le curve che attraversi: ognuna vale 10 m."};
  }
}

function ripido(r){
  for (let k = 0; k < 400; k++){
    const ril = creaRilievo(r), z0 = zona(r);
    const pts = [1, 2, 3].map(() => ({x: z0.x + 50 + r() * 300, y: z0.y + 50 + r() * 300}));
    if (pts.some((p, i) => pts.some((q, j) => j > i && Math.hypot(p.x - q.x, p.y - q.y) < 90))) continue;
    const pe = pts.map(p => pendenza(ril, p)), ord = pe.slice().sort((a, b) => b - a);
    if (ord[0] < 1.7 * ord[1] || ord[0] < .12) continue;
    const i = pe.indexOf(ord[0]);
    return {testo: "In quale punto il pendio è <b>più ripido</b>?", figura: cartina(ril, z0, {segni: pts.map((p, k) => ({...p, testo: String(k + 1)}))}),
      opzioni: [1, 2, 3].map(k => ({t: String(k), ok: k - 1 === i})),
      spiega: "Dove le curve di livello sono più vicine tra loro, il pendio è più ripido."};
  }
}

function quale(r){
  for (let k = 0; k < 600; k++){
    const ril = creaRilievo(r), z0 = zona(r);
    const P = {x: z0.x + 60 + r() * 280, y: z0.y + 60 + r() * 280}, q = quota(ril, P), L = Math.round(q / 10) * 10;
    if (Math.abs(q - L) > 1.2 || L % 50 === 0 || pendenza(ril, P) < .06) continue;
    return {testo: "Il punto <b>P</b> è proprio su una curva di livello. Che quota ha, più o meno?", figura: cartina(ril, z0, {segni: [{...P, testo: "P"}]}),
      opzioni: [{t: `${L} m`, ok: true}, {t: `${L + 10} m`}, {t: `${L - 10} m`}, {t: `${L + 20} m`}],
      spiega: "Parti da una curva marcata con la quota scritta e conta le curve fino a P: ognuna vale 10 m. Attento a capire se sali o scendi."};
  }
}

export function avvia(el, api){
  const r = casuale();
  const d = [saliScendi(r), saliScendi(r), ripido(r), ripido(r), quale(r), quale(r)];
  eseguiQuiz(el, api, {domande: d.map(x => domandaScelta(r, x)), minimo: 4});
}
