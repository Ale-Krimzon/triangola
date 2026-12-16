// Sezione 9 · Allenamento «Quanto spostarsi?» (da soli)
// Hai già rilevato l'azimut della bandiera da dove sei. Per il secondo rilievo ti devi spostare:
// da quale punto conviene rilevarla di nuovo? Le due rette si devono incrociare con un angolo
// grande (tra 60° e 120°): se sono quasi parallele, un piccolo errore sposta molto l'incrocio.

import {casuale} from "../motore/caso.js";
import {eseguiQuiz} from "../motore/quiz.js";

const f = v => Math.round(v * 10) / 10;
const gradiTra = (t, a, b) => {
  const u = Math.atan2(a.y - t.y, a.x - t.x), v = Math.atan2(b.y - t.y, b.x - t.x);
  let d = Math.abs(u - v) * 180 / Math.PI; if (d > 180) d = 360 - d; return d;
};

function situazione(r){
  for (let k = 0; k < 500; k++){
    const T = {x: 90 + r.intero(120), y: 40 + r.intero(30)};
    const A = {x: 50 + r.intero(200), y: 225 + r.intero(15)};
    const R0 = Math.hypot(A.x - T.x, A.y - T.y), th = Math.atan2(A.y - T.y, A.x - T.x);
    const segno = r() < .5 ? 1 : -1;
    const angoli = [70 + r.intero(35), 8 + r.intero(8), 24 + r.intero(10)];   // buono, pessimo, scarso
    const cand = angoli.map((a, i) => {
      const t = th + segno * (i === 2 && r() < .5 ? -1 : 1) * a * Math.PI / 180, R = R0 * (.6 + r() * .35);
      return {x: T.x + Math.cos(t) * R, y: T.y + Math.sin(t) * R, angolo: gradiTra(T, A, {x: T.x + Math.cos(t), y: T.y + Math.sin(t)}), buono: i === 0};
    });
    if (cand.some(c => c.x < 22 || c.x > 278 || c.y < 80 || c.y > 245)) continue;
    if (cand.some((c, i) => cand.some((d, j) => j > i && Math.hypot(c.x - d.x, c.y - d.y) < 40) || Math.hypot(c.x - A.x, c.y - A.y) < 35)) continue;
    return {T, A, cand: r.mescola(cand)};
  }
}

function disegno({T, A, cand}, mostra = false){
  let s = `<svg viewBox="0 0 300 260" class="spostarsi-svg" role="img" aria-label="Dove fare il secondo rilievo">`;
  s += `<rect x="0" y="0" width="300" height="260" rx="10" fill="#e9f1df"/>`;
  s += `<line x1="${f(A.x)}" y1="${f(A.y)}" x2="${f(T.x)}" y2="${f(T.y)}" stroke="#c62828" stroke-width="2.5"/>`;
  if (mostra) cand.forEach(c => s += `<line x1="${f(c.x)}" y1="${f(c.y)}" x2="${f(T.x)}" y2="${f(T.y)}" stroke="${c.buono ? "#2e7d32" : "#9e9e9e"}" stroke-width="${c.buono ? 2.5 : 1.5}" stroke-dasharray="${c.buono ? "" : "5 4"}"/>`);
  s += `<text x="${f(T.x + 6)}" y="${f(T.y + 8)}" font-size="26" text-anchor="middle">🚩</text>`;
  s += `<text x="${f(A.x)}" y="${f(A.y + 9)}" font-size="24" text-anchor="middle">🧒</text>`;
  cand.forEach((c, i) => {
    s += `<g class="cand" data-c="${i}" style="cursor:pointer"><circle cx="${f(c.x)}" cy="${f(c.y)}" r="15" fill="${mostra && c.buono ? "#2e7d32" : "#fff"}" stroke="#26241f" stroke-width="2"/><text x="${f(c.x)}" y="${f(c.y + 6)}" font-size="16" font-weight="700" text-anchor="middle" fill="${mostra && c.buono ? "#fff" : "#26241f"}">${i + 1}</text></g>`;
    if (mostra) s += `<text x="${f(c.x)}" y="${f(c.y - 20)}" font-size="12" font-weight="700" text-anchor="middle" fill="#26241f">${Math.round(c.angolo)}°</text>`;
  });
  return s + `</svg>`;
}

const domanda = r => {
  const sit = situazione(r);
  return {
    testo: "Hai rilevato l'azimut della bandiera da dove sei (🧒, retta rossa). Per il secondo rilievo ti sposti: <b>da quale punto conviene rilevarla di nuovo?</b> Tocca 1, 2 o 3.",
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="spostarsi-box">${disegno(sit)}</div>
        <div class="scelte">${sit.cand.map((_, i) => `<button class="btn scelta" data-c="${i}">${i + 1}</button>`).join("")}</div>`;
      const scegli = i => {
        const c = sit.cand[i], buono = sit.cand.find(x => x.buono);
        corpo.querySelector(".spostarsi-box").innerHTML = disegno(sit, true);
        corpo.querySelectorAll("[data-c]").forEach(b => b.onclick = null);
        rispondi(c.buono, c.buono
          ? `Le due rette si incrociano a circa <b>${Math.round(c.angolo)}°</b>: un incrocio netto, e un piccolo errore di bussola sposta poco il punto.`
          : `Da lì le rette si incrociano a soli <b>${Math.round(c.angolo)}°</b>: sono quasi parallele, e un errore di 2–3° sposta l'incrocio di molti metri. Meglio il punto ${sit.cand.indexOf(buono) + 1} (${Math.round(buono.angolo)}°): tra 60° e 120° l'incrocio è preciso.`);
      };
      corpo.querySelectorAll("[data-c]").forEach(b => b.onclick = () => scegli(Number(b.dataset.c)));
    },
  };
};

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: [...Array(6)].map(() => domanda(r)), minimo: 4});
}
