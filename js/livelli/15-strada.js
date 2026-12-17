// Sezione 15 · Allenamento «Quanta strada ho fatto?» (da soli)
// Sei partito dal parcheggio 🅿️ lungo il sentiero: con velocità e minuti di cammino calcoli i metri
// e tocchi la carta dove sei. Si giudica la distanza LUNGO il sentiero.
// La carta ha una scala scritta (1:5 000, 1:10 000 o 1:20 000) e c'è un righello che misura a pezzi:
// ogni tocco aggiunge un pezzo, così si segue il sentiero curva per curva e si somma (in centimetri).
// I punti già messi si trascinano per correggerli, e c'è «togli l'ultimo punto» (motore/righello.js).

import {casuale} from "../motore/caso.js";
import {N, campoSvg, inMetriCampo, lungoLinea, vicinoLinea} from "../motore/campo.js";
import {righello} from "../motore/righello.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {lunghezza, puntoLungo} from "../motore/scene.js";

const num = v => v.toLocaleString("it-IT");
const cm1 = v => v.toLocaleString("it-IT", {minimumFractionDigits: 1, maximumFractionDigits: 1});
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
        <div class="schede strumenti centro"><button class="btn primario" data-m="righello">📏 Righello</button><button class="btn" data-m="segna">📍 Segna dove sei</button></div>
        <div class="campo-box"></div>
        <p class="misura-letta centro"></p>
        <div class="righello-tasti centro"><button class="btn piccolo" id="annulla">↶ Togli l'ultimo punto</button><button class="btn piccolo" id="ricomincia">↺ Ricomincia</button></div>`;
      const box = corpo.querySelector(".campo-box"), lettura = corpo.querySelector(".misura-letta"), tasti = corpo.querySelector(".righello-tasti");
      let modo = "righello", finito = false;
      box.innerHTML = campoSvg(campo, {partenza: false, bandiera: false, scala, segni: [{...l.punti[0], testo: "🅿️", grande: true}]});
      const svg = box.querySelector("svg");
      const rig = righello(svg, {scala, onCambia: ({pezzi, totale, punti}) => {
        if (modo !== "righello") return;
        tasti.hidden = !punti.length;
        if (!punti.length){ lettura.innerHTML = "📏 Tocca il parcheggio, poi un punto dopo l'altro lungo il sentiero. Un punto già messo si può <b>trascinare</b> per correggerlo."; return; }
        if (!pezzi.length){ lettura.innerHTML = "📏 Ora tocca la fine del primo pezzo."; return; }
        const lista = pezzi.length > 1 && pezzi.length <= 6 ? pezzi.map(cm1).join(" + ") + " = " : "";
        lettura.innerHTML = `📏 ${pezzi.length} ${pezzi.length === 1 ? "pezzo" : "pezzi"}: ${lista}<b>${cm1(totale)} cm</b>`;
      }});
      const scegli = m => {
        modo = m; rig.attivo = m === "righello";
        corpo.querySelectorAll("[data-m]").forEach(b => b.classList.toggle("primario", b.dataset.m === m));
        if (m === "segna"){ tasti.hidden = true; lettura.innerHTML = "📍 Tocca il sentiero nel punto dove sei. (Il righello resta lì: puoi tornare a misurare.)"; }
        else rig.aggiorna();
      };
      corpo.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { if (!finito) scegli(b.dataset.m); });
      corpo.querySelector("#annulla").onclick = () => { if (!finito) rig.annulla(); };
      corpo.querySelector("#ricomincia").onclick = () => { if (!finito) rig.pulisci(); };
      svg.addEventListener("click", e => {
        if (finito || modo !== "segna") return;
        const p = inMetriCampo(svg, e);
        const v0 = vicinoLinea(l, p);
        if (v0.d > 60){ lettura.innerHTML = "📍 Tocca un punto <b>sul sentiero</b>."; return; }
        finito = true; rig.nascondi(); tasti.hidden = true;
        const fatti = lungoLinea(l, p), giusto = puntoLungo(l, d), err = Math.abs(fatti - d);
        box.innerHTML = campoSvg(campo, {partenza: false, bandiera: false, scala, segni: [{...l.punti[0], testo: "🅿️", grande: true}, {...v0.p, testo: "📍"}, {...giusto, testo: "✅", grande: true}]});
        rispondi(err <= Math.max(60, d * .08), `${v} × ${t} = <b>${num(d)} m</b> lungo il sentiero. Con la scala 1:${scala.toLocaleString("it-IT")} 1 cm = ${num(mPerCm)} m, quindi sulla carta sono <b>${cm1(d / mPerCm)} cm</b>. Il tuo segno 📍 è a ${num(Math.round(fatti / 10) * 10)} m dal parcheggio; il punto giusto è ✅.`);
      });
    },
  };
}

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: [...Array(5)].map(() => domanda(r)), minimo: 3});
}
