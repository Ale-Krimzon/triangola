// Sezione 14 · Allenamento «Quanta strada ho fatto?» (da soli)
// Sei partito dal parcheggio 🅿️ lungo il sentiero: con velocità e minuti di cammino calcoli i metri
// e tocchi la carta dove sei. Si giudica la distanza LUNGO il sentiero.

import {casuale} from "../motore/caso.js";
import {N, campoSvg, inMetriCampo, lungoLinea, vicinoLinea} from "../motore/campo.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {lunghezza, puntoLungo} from "../motore/scene.js";

const num = v => v.toLocaleString("it-IT");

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
  const l = sentiero(r);
  const v = 60 + 5 * r.intero(7), t = 6 + r.intero(Math.floor(Math.min(14, (lunghezza(l) - 150) / v - 6)));
  const d = v * t;
  const campo = {X: 0, D: 0, griglia: Array.from({length: N}, () => Array(N).fill(null)), punti: [], linee: [l], partenza: l.punti[0], bandiera: l.punti[0]};
  return {
    testo: `Sei partito dal parcheggio 🅿️ lungo il sentiero. Cammini a <b>${v} m al minuto</b> e sono passati <b>${t} minuti</b> di cammino. <b>Tocca la carta dove sei.</b>`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="campo-box"></div><p class="hint centro">Calcola i metri, poi misurali lungo il sentiero con la scala (un quadretto = 100 m).</p>`;
      const box = corpo.querySelector(".campo-box");
      const disegna = (segni = []) => { box.innerHTML = campoSvg(campo, {partenza: false, bandiera: false, segni: [{...l.punti[0], testo: "🅿️", grande: true}, ...segni]}); };
      disegna();
      box.onclick = e => {
        const p = inMetriCampo(box.querySelector("svg"), e), v0 = vicinoLinea(l, p);
        if (v0.d > 60) return;
        box.onclick = null;
        const fatti = lungoLinea(l, p), giusto = puntoLungo(l, d), err = Math.abs(fatti - d);
        disegna([{...v0.p, testo: "📍"}, {...giusto, testo: "✅", grande: true}]);
        rispondi(err <= Math.max(60, d * .08), `${v} × ${t} = <b>${num(d)} m</b> lungo il sentiero. Il tuo segno 📍 è a ${num(Math.round(fatti / 10) * 10)} m dal parcheggio; il punto giusto è ✅.`);
      };
    },
  };
}

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: [...Array(5)].map(() => domanda(r)), minimo: 3});
}
