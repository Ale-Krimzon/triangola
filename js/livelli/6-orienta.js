// Sezione 6 · Allenamento «Orienta la carta con la bussola» (da soli)
// La carta è sul tavolo, vista dall'alto, con la bussola appoggiata sopra.
//   1. Si gira la ghiera finché le linee meridiane della bussola sono parallele ai meridiani
//      della carta, con la N della ghiera verso il nord della carta.
//   2. Si gira tutta la carta (con la bussola sopra) finché l'ago rosso entra nella casa.
// Allora il nord della carta guarda verso il nord vero: la carta è orientata.
//
// Angoli sullo schermo, in senso orario da «in alto»:
//   R       dove guarda il lato alto della carta
//   X       la freccia del nord della carta, rispetto al lato alto (come nel resto della sezione)
//   b       come è appoggiata la bussola sulla carta (la freccia di direzione, rispetto al lato alto)
//   nord    il nord vero (dove punta l'ago rosso)
//   g       la lettura della ghiera all'indice
// La N della ghiera guarda verso R + b − g; il nord della carta verso R + X.

import {casuale} from "../motore/caso.js";
import {norm} from "../motore/direzioni.js";
import {bussolaSvg, scarto} from "../motore/bussola.js";
import {eseguiQuiz} from "../motore/quiz.js";

const TOLLERANZA = 4;
const BLU = "#1f78c8";
const f = v => Math.round(v * 10) / 10;

// La carta, vista dall'alto, con il lato alto verso l'alto (poi si gira tutta)
function cartaSvg(X, r){
  const L = 260, h = L / 2;   // girata, la diagonale (368) sta nel tavolo (400)
  let s = `<rect x="${-h}" y="${-h}" width="${L}" height="${L}" fill="#f6f1e3" stroke="#26241f" stroke-width="2"/>`;
  for (let k = -h + 50; k < h; k += 50) s += `<line x1="${k}" y1="${-h}" x2="${k}" y2="${h}" stroke="#26241f" stroke-opacity=".12"/><line x1="${-h}" y1="${k}" x2="${h}" y2="${k}" stroke="#26241f" stroke-opacity=".12"/>`;
  // qualche simbolo, per farla sembrare una carta
  for (const [x, y, ic] of r.simboli) s += `<text x="${x}" y="${y}" font-size="20" text-anchor="middle" opacity=".75">${ic}</text>`;
  // i meridiani: linee blu parallele alla freccia del nord
  s += `<clipPath id="taglio-carta"><rect x="${-h}" y="${-h}" width="${L}" height="${L}"/></clipPath><g clip-path="url(#taglio-carta)" transform="rotate(${X})">`;
  for (let k = -300; k <= 300; k += 60) s += `<line x1="${k}" y1="-260" x2="${k}" y2="260" stroke="${BLU}" stroke-width="1.6" stroke-opacity=".55" stroke-dasharray="10 5"/>`;
  s += `</g>`;
  // la freccia del nord della carta, in un angolo
  s += `<g transform="translate(${h - 30} ${-h + 34}) rotate(${X})"><circle r="24" fill="#fff" stroke="#26241f" stroke-width="1"/><line x1="0" y1="16" x2="0" y2="-10" stroke="${BLU}" stroke-width="3"/><polygon points="0,-20 7,-8 -7,-8" fill="${BLU}"/><text x="0" y="-26" font-size="13" font-weight="700" text-anchor="middle" fill="${BLU}" transform="translate(0 -4)">N</text></g>`;
  return s;
}

function scena(stato, mostraNord = false){
  const {R, X, b, nord, g, simboli} = stato;
  const B = R + b;   // dove guarda la freccia di direzione della bussola, sullo schermo
  let s = `<svg viewBox="-200 -200 400 400" class="orienta-svg" role="img" aria-label="La carta sul tavolo con la bussola appoggiata sopra">`;
  s += `<rect x="-200" y="-200" width="400" height="400" fill="#c8a679"/>`;
  for (let y = -190; y < 200; y += 28) s += `<line x1="-200" y1="${y}" x2="200" y2="${y + 6}" stroke="#a8865a" stroke-opacity=".35"/>`;
  s += `<g transform="rotate(${f(R)})">${cartaSvg(X, {simboli})}</g>`;
  // la bussola: basetta 144 × 222 (viewBox -72 -114), centro della capsula a y = 25
  const k = .78;
  s += `<g transform="rotate(${f(B)}) translate(0 ${f(-25 * k)})"><svg x="${f(-72 * k)}" y="${f(-114 * k)}" width="${f(144 * k)}" height="${f(222 * k)}" viewBox="-72 -114 144 222" overflow="visible">`;
  s += bussolaSvg({ago: norm(nord - B), ghiera: g, gradi: true, colori: {meridiane: BLU}}).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  s += `</svg></g>`;
  if (mostraNord) s += `<g transform="rotate(${f(nord)})"><line x1="0" y1="185" x2="0" y2="-170" stroke="#d32f2f" stroke-width="3" stroke-dasharray="8 6" opacity=".8"/><polygon points="0,-192 10,-170 -10,-170" fill="#d32f2f"/></g>`;
  return s + `</svg>`;
}

const domanda = (r, i) => {
  const X = i === 0 ? 0 : 10 + 5 * r.intero(69);
  const stato = {
    X,
    R: 5 * r.intero(72),
    b: [-1, 1][r.intero(2)] * (15 + 5 * r.intero(10)),
    nord: 5 * r.intero(72),
    g: 5 * r.intero(72),
    simboli: [...Array(5)].map(() => [-100 + r.intero(200), -90 + r.intero(190), r.scegli(["🌲", "🏠", "⛪", "🌊", "🌳", "⛺"])]),
  };
  // non partire già risolto
  if (scarto(stato.b - stato.g, X) < 20) stato.g = norm(stato.g + 90);
  if (scarto(stato.R + X, stato.nord) < 20) stato.R = norm(stato.R + 120);
  return {
    testo: i === 0
      ? "Orienta la carta con la bussola. <b>1.</b> Gira la <b>ghiera</b> finché le linee meridiane della bussola sono parallele ai <b>meridiani blu</b> della carta, con la N della ghiera verso il nord della carta. <b>2.</b> Gira tutta la <b>carta</b>, con la bussola sopra, finché l'ago rosso entra nella casa."
      : `Orienta la carta con la bussola.${X ? " Attento: su questa carta il nord <b>non</b> è verso il lato alto. Segui i meridiani blu e la freccia del nord, non i bordi!" : ""}`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="orienta-box"></div>
        <div class="orienta-comandi">
          <div><span>1 · Ghiera</span>${[-10, -1, 1, 10].map(p => `<button class="btn piccolo" data-ghiera="${p}" aria-label="Gira la ghiera ${p < 0 ? "a sinistra" : "a destra"} di ${Math.abs(p)} gradi">${p < 0 ? `⟲ ${-p}°` : `${p}° ⟳`}</button>`).join("")}</div>
          <div><span>2 · Carta</span>${[-45, -10, -1, 1, 10, 45].map(p => `<button class="btn piccolo" data-carta="${p}" aria-label="Gira la carta ${p < 0 ? "a sinistra" : "a destra"} di ${Math.abs(p)} gradi">${p < 0 ? `⟲ ${-p}°` : `${p}° ⟳`}</button>`).join("")}</div>
        </div>
        <p class="centro"><button class="btn primario" id="orientata">✓ La carta è orientata</button></p>`;
      const box = corpo.querySelector(".orienta-box");
      const disegna = (nord = false) => { box.innerHTML = scena(stato, nord); };
      // la ghiera gira sulla bussola: la N della ghiera va dalla parte opposta alla lettura
      corpo.querySelectorAll("[data-ghiera]").forEach(el => el.onclick = () => { stato.g = norm(stato.g + Number(el.dataset.ghiera)); disegna(); });
      corpo.querySelectorAll("[data-carta]").forEach(el => el.onclick = () => { stato.R = norm(stato.R + Number(el.dataset.carta)); disegna(); });
      disegna();
      corpo.querySelector("#orientata").onclick = () => {
        const e1 = scarto(stato.b - stato.g, X);              // N della ghiera ↔ nord della carta
        const e2 = scarto(stato.R + X, stato.nord);          // nord della carta ↔ nord vero
        disegna(true);
        let spiega;
        if (e1 > 170) spiega = "Le linee meridiane sono parallele, ma la <b>N della ghiera guarda verso il sud</b> della carta: la ghiera va girata di mezzo giro. Guarda da che parte punta la freccia del nord della carta.";
        else if (e1 > TOLLERANZA) spiega = `Le linee meridiane della bussola <b>non sono parallele</b> ai meridiani della carta: sbagli di ${Math.round(e1)}°.${X ? " Hai seguito i bordi della carta invece dei meridiani blu?" : ""}`;
        else if (e2 > 170) spiega = "Nella casa c'è la parte <b>bianca</b> dell'ago: la carta è girata al contrario, il suo nord guarda verso il sud.";
        else if (e2 > TOLLERANZA) spiega = `La ghiera va bene, ma l'ago rosso <b>non è ancora nella casa</b>: la carta è girata di ${Math.round(e2)}° di troppo o di troppo poco.`;
        else spiega = "Il nord della carta guarda verso il <b>nord vero</b> (la freccia rossa tratteggiata): ora quello che vedi sulla carta è nella stessa direzione in cui lo vedi intorno a te.";
        rispondi(e1 <= TOLLERANZA && e2 <= TOLLERANZA, spiega);
      };
    },
  };
};

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: [0, 1, 2, 3, 4].map(i => domanda(r, i)), minimo: 3});
}
