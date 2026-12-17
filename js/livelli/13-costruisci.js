// Sezione 13 · Allenamento «Costruisci il profilo, punto per punto» (da soli)
// Come si fa un profilo altimetrico: lungo la linea da A a B si segnano i punti dove si incrocia una
// curva di livello (numerati 1, 2, 3…). Nel grafico, sopra ogni numero, si mette il punto alla quota
// di quella curva. Uniti i punti, ecco il profilo.

import {casuale} from "../motore/caso.js";
import {creaRilievo, quota} from "../motore/rilievo.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {cartina} from "./13-sali.js";

const f = v => Math.round(v * 10) / 10;
const W = 320, H = 190, X0 = 34, X1 = W - 14, Y0 = 16, Y1 = H - 22;

function scena(r){
  for (let k = 0; k < 600; k++){
    const ril = creaRilievo(r), z0 = {x: 50 + r.intero(500), y: 50 + r.intero(500)};
    const pt = () => ({x: z0.x + 40 + r() * 320, y: z0.y + 40 + r() * 320});
    const A = pt(), B = pt();
    if (Math.hypot(A.x - B.x, A.y - B.y) < 240) continue;
    const n = 240, z = [...Array(n + 1)].map((_, i) => quota(ril, {x: A.x + (B.x - A.x) * i / n, y: A.y + (B.y - A.y) * i / n}));
    const incroci = [];
    for (let i = 1; i <= n; i++){
      const a = Math.floor(z[i - 1] / 10), b = Math.floor(z[i] / 10);
      if (a !== b) incroci.push({t: i / n, L: Math.max(a, b) * 10});
    }
    if (incroci.length < 4 || incroci.length > 8) continue;
    if (incroci.some((c, i) => i && c.t - incroci[i - 1].t < .06) || incroci[0].t < .05 || incroci.at(-1).t > .95) continue;
    return {ril, z0, A, B, zA: z[0], zB: z[n], incroci};
  }
}

function grafico(sc, scelte, giusto = false){
  const livelli = [...sc.incroci.map(c => c.L), sc.zA, sc.zB];
  const lo = Math.floor(Math.min(...livelli) / 10) * 10 - 10, hi = Math.ceil(Math.max(...livelli) / 10) * 10 + 10;
  const x = t => X0 + t * (X1 - X0), y = q => Y1 - (q - lo) / (hi - lo) * (Y1 - Y0);
  let s = `<svg viewBox="0 0 ${W} ${H}" class="costruisci-svg" role="img" aria-label="Il grafico del profilo da completare">`;
  s += `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" fill="#fffdf7" stroke="#8f8677"/>`;
  for (let q = lo; q <= hi; q += 10) s += `<line x1="${X0}" y1="${f(y(q))}" x2="${X1}" y2="${f(y(q))}" stroke="#26241f" stroke-opacity="${q % 50 ? .12 : .3}"/><text x="${X0 - 4}" y="${f(y(q) + 3.5)}" font-size="9" text-anchor="end" fill="#6d6a5f">${q}</text>`;
  sc.incroci.forEach((c, i) => { s += `<line x1="${f(x(c.t))}" y1="${Y0}" x2="${f(x(c.t))}" y2="${Y1}" stroke="#c9581f" stroke-dasharray="3 3" stroke-opacity=".6"/><text x="${f(x(c.t))}" y="${Y1 + 14}" font-size="10" font-weight="700" text-anchor="middle" fill="#c9581f">${i + 1}</text>`; });
  s += `<text x="${X0}" y="${Y1 + 14}" font-size="10" font-weight="700" text-anchor="middle">A</text><text x="${X1}" y="${Y1 + 14}" font-size="10" font-weight="700" text-anchor="middle">B</text>`;
  const linea = (pts, colore, largo) => `<polyline points="${pts.map(p => `${f(p[0])},${f(p[1])}`).join(" ")}" fill="none" stroke="${colore}" stroke-width="${largo}" stroke-linejoin="round"/>`;
  if (giusto) s += linea([[x(0), y(sc.zA)], ...sc.incroci.map(c => [x(c.t), y(c.L)]), [x(1), y(sc.zB)]], "#2e7d32", 4);
  const miei = [[x(0), y(sc.zA)], ...sc.incroci.map((c, i) => scelte[i] != null ? [x(c.t), y(scelte[i])] : null).filter(Boolean), [x(1), y(sc.zB)]];
  s += linea(miei, "#a86b2d", 2.5);
  for (const p of miei) s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="4" fill="#a86b2d"/>`;
  return {svg: s + `</svg>`, lo, hi, x, y};
}

function domanda(r){
  const sc = scena(r), scelte = sc.incroci.map(() => null);
  const segni = [{...sc.A, testo: "A"}, {...sc.B, testo: "B"}, ...sc.incroci.map((c, i) => ({x: sc.A.x + (sc.B.x - sc.A.x) * c.t, y: sc.A.y + (sc.B.y - sc.A.y) * c.t, testo: String(i + 1)}))];
  return {
    testo: `Lungo la linea da <b>A</b> (${Math.round(sc.zA)} m) a <b>B</b> (${Math.round(sc.zB)} m) i numeri segnano dove si incrocia una curva di livello. <b>Nel grafico, tocca sopra ogni numero</b> all'altezza della quota di quella curva.`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="figura-quiz">${cartina(sc.ril, sc.z0, {segni, linea: [sc.A, sc.B]})}</div>
        <p class="hint centro">Curve ogni 10 m; le curve marcate hanno la quota scritta.</p>
        <div class="profilo-box"></div>
        <p class="centro"><button class="btn primario" id="controlla">Controlla il profilo</button></p>`;
      const box = corpo.querySelector(".profilo-box");
      let g;
      const disegna = (giusto = false) => { g = grafico(sc, scelte, giusto); box.innerHTML = g.svg; };
      disegna();
      if (window.__TRIANGOLA_TEST !== undefined) box.dataset.test = JSON.stringify(sc.incroci.map(c => [g.x(c.t), g.y(c.L)]));
      box.onclick = e => {
        const svg = box.querySelector("svg"), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        let best = -1, bd = 14;
        sc.incroci.forEach((c, i) => { const d = Math.abs(g.x(c.t) - p.x); if (d < bd){ bd = d; best = i; } });
        if (best < 0) return;
        const q = Math.round((g.lo + (Y1 - p.y) / (Y1 - Y0) * (g.hi - g.lo)) / 10) * 10;
        scelte[best] = Math.max(g.lo, Math.min(g.hi, q));
        disegna();
      };
      corpo.querySelector("#controlla").onclick = () => {
        if (scelte.some(v => v == null)){ corpo.querySelector("#controlla").textContent = "Mancano dei punti: completa tutti i numeri"; return; }
        box.onclick = null; corpo.querySelector("#controlla").remove();
        const giuste = sc.incroci.filter((c, i) => scelte[i] === c.L).length;
        disegna(true);
        rispondi(giuste === sc.incroci.length, `Punti giusti: <b>${giuste} su ${sc.incroci.length}</b>. In verde il profilo giusto. Per ogni incrocio conta le curve dalla curva marcata più vicina: ognuna vale 10 m, e guarda se sali o scendi.`);
      };
    },
  };
}

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: [domanda(r), domanda(r), domanda(r)], minimo: 2});
}
