// Sezione 15 · Allenamento «Quanta strada ho fatto?» (da soli)
// Sei partito dal parcheggio 🅿️ lungo il sentiero: con velocità e minuti di cammino calcoli i metri
// e tocchi la carta dove sei. Si giudica la distanza LUNGO il sentiero.
// La carta ha una scala scritta (1:5 000, 1:10 000 o 1:20 000) e c'è un righello che misura a pezzi:
// ogni tocco aggiunge un pezzo, così si segue il sentiero curva per curva e si somma (in centimetri).

import {casuale} from "../motore/caso.js";
import {N, campoSvg, inMetriCampo, lungoLinea, vicinoLinea} from "../motore/campo.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {lunghezza, puntoLungo} from "../motore/scene.js";

const num = v => v.toLocaleString("it-IT");
const cm1 = v => v.toLocaleString("it-IT", {minimumFractionDigits: 1, maximumFractionDigits: 1});
const f = v => Math.round(v * 10) / 10;

// Il righello a pezzi, disegnato sopra la carta (coordinate del campo; y verso l'alto)
function righelloSvg(pts, scala){
  if (!pts.length) return "";
  const Y = y => 1000 - y, mm = scala / 1000;   // metri del campo in 1 mm di carta
  let s = `<g pointer-events="none">`;
  for (let i = 1; i < pts.length; i++){
    const a = pts[i - 1], b = pts[i], d = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
    s += `<line x1="${f(a.x)}" y1="${f(Y(a.y))}" x2="${f(b.x)}" y2="${f(Y(b.y))}" stroke="#c9581f" stroke-width="5" stroke-opacity=".85"/>`;
    for (let k = 0; k * mm <= d; k++){
      const l = k % 10 === 0 ? 26 : k % 5 === 0 ? 18 : 10, x = a.x + ux * k * mm, y = a.y + uy * k * mm;
      s += `<line x1="${f(x)}" y1="${f(Y(y))}" x2="${f(x - uy * l)}" y2="${f(Y(y + ux * l))}" stroke="#c9581f" stroke-width="${k % 10 ? 2.5 : 4}"/>`;
    }
  }
  for (const p of pts) s += `<circle cx="${f(p.x)}" cy="${f(Y(p.y))}" r="9" fill="#c9581f" stroke="#fff" stroke-width="3"/>`;
  return s + `</g>`;
}

// Un sentiero lungo e tortuoso dentro il campo
function sentiero(r){
  for (let k = 0; k < 200; k++){
    const punti = [{x: 60 + r() * 120, y: 60 + r() * 120}];
    let dir = Math.PI / 4 + (r() - .5);
    for (let i = 0; i < 9; i++){
      dir += (r() - .5) * 1.6;
      const p = punti.at(-1), q = {x: p.x + Math.cos(dir) * 170, y: p.y + Math.sin(dir) * 170};
      if (q.x < 50 || q.y < 50 || q.x > 950 || q.y > 950){ dir += Math.PI / 2; continue; }
      punti.push(q);
    }
    const l = {tipo: "sentiero", punti};
    if (punti.length >= 8 && lunghezza(l) > 1300) return l;
  }
}

function domanda(r){
  const l = sentiero(r), scala = r.scegli([5000, 10000, 20000]), mPerCm = scala / 100;
  const v = 60 + 5 * r.intero(7), t = 6 + r.intero(Math.floor(Math.min(14, (lunghezza(l) - 150) / v - 6)));
  const d = v * t;
  const campo = {X: 0, D: 0, griglia: Array.from({length: N}, () => Array(N).fill(null)), punti: [], linee: [l], partenza: l.punti[0], bandiera: l.punti[0]};
  return {
    testo: `Sei partito dal parcheggio 🅿️ lungo il sentiero. Cammini a <b>${v} m al minuto</b> e sono passati <b>${t} minuti</b> di cammino. <b>Tocca la carta dove sei.</b>`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<p class="hint centro">📏 Scala <b>1:${scala.toLocaleString("it-IT")}</b>. Calcola i metri, trasformali in centimetri sulla carta e misurali <b>lungo il sentiero</b> con il righello: un pezzo per ogni curva.</p>
        <div class="schede strumenti centro"><button class="btn primario" data-m="righello">📏 Righello</button><button class="btn" data-m="segna">📍 Segna dove sei</button><button class="btn" id="ricomincia">↺ Ricomincia la misura</button></div>
        <div class="campo-box"></div>
        <p class="misura-letta centro">📏 Tocca il parcheggio, poi un punto dopo l'altro lungo il sentiero.</p>`;
      const box = corpo.querySelector(".campo-box"), lettura = corpo.querySelector(".misura-letta");
      let modo = "righello", pts = [], finito = false;
      const disegna = (segni = []) => {
        box.innerHTML = campoSvg(campo, {partenza: false, bandiera: false, scala, segni: [{...l.punti[0], testo: "🅿️", grande: true}, ...segni]}).replace(/<\/svg>$/, righelloSvg(pts, scala) + "</svg>");
      };
      const leggi = () => {
        if (pts.length < 2){ lettura.innerHTML = pts.length ? "📏 Ora tocca la fine del primo pezzo." : "📏 Tocca il parcheggio, poi un punto dopo l'altro lungo il sentiero."; return; }
        const pezzi = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y) / mPerCm);
        const tot = pezzi.reduce((a, b) => a + b, 0);
        lettura.innerHTML = `📏 Ultimo pezzo: <b>${cm1(pezzi.at(-1))} cm</b> · Totale (${pezzi.length} ${pezzi.length === 1 ? "pezzo" : "pezzi"}): <b>${cm1(tot)} cm</b>`;
      };
      const scegli = m => { modo = m; corpo.querySelectorAll("[data-m]").forEach(b => b.classList.toggle("primario", b.dataset.m === m)); };
      corpo.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { if (!finito) scegli(b.dataset.m); });
      corpo.querySelector("#ricomincia").onclick = () => { if (finito) return; pts = []; disegna(); leggi(); };
      disegna();
      box.onclick = e => {
        if (finito) return;
        const p = inMetriCampo(box.querySelector("svg"), e);
        if (p.x < 0 || p.y < 0 || p.x > 1000 || p.y > 1000) return;
        if (modo === "righello"){ pts.push(p); disegna(); leggi(); return; }
        const v0 = vicinoLinea(l, p);
        if (v0.d > 60){ lettura.innerHTML = "📍 Tocca un punto <b>sul sentiero</b>."; return; }
        finito = true;
        const fatti = lungoLinea(l, p), giusto = puntoLungo(l, d), err = Math.abs(fatti - d);
        pts = []; disegna([{...v0.p, testo: "📍"}, {...giusto, testo: "✅", grande: true}]);
        rispondi(err <= Math.max(60, d * .08), `${v} × ${t} = <b>${num(d)} m</b> lungo il sentiero. Con la scala 1:${scala.toLocaleString("it-IT")} 1 cm = ${num(mPerCm)} m, quindi sulla carta sono <b>${cm1(d / mPerCm)} cm</b>. Il tuo segno 📍 è a ${num(Math.round(fatti / 10) * 10)} m dal parcheggio; il punto giusto è ✅.`);
      };
    },
  };
}

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: [...Array(5)].map(() => domanda(r)), minimo: 3});
}
