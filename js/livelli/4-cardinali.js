// Sezione 4 · Allenamento «I punti cardinali sulla carta» (da soli)
// Sulla carta il nord è sempre in alto. Quattro tipi di domande:
//   lati        «Tocca il lato est della carta» / «Tocca l'angolo nord-ovest»
//   rispetto a  «Dove si trova 🅱 (il rifugio) rispetto ad 🅰 (la chiesa)?» → una delle 8 direzioni
//   cosa c'è    «Dalla chiesa, cosa c'è verso sud-est?» → uno dei luoghi segnati con un numero
//   più a…      «Quale di questi è il più a nord?»
// Le coppie di luoghi si scelgono solo quando la direzione è chiara (lontana dal confine tra due direzioni).

import {casuale, generatore} from "../motore/caso.js";
import {creaTerritorio, cartaSvg, distanza} from "../motore/carta.js";
import {eseguiQuiz, domandaScelta} from "../motore/quiz.js";

const DIREZIONI = ["nord", "nord-est", "est", "sud-est", "sud", "sud-ovest", "ovest", "nord-ovest"];
const NUMERI = ["1️⃣", "2️⃣", "3️⃣", "4️⃣"];
const maiuscolo = s => s.charAt(0).toUpperCase() + s.slice(1);
const azimut = (a, b) => ((Math.atan2(b.x - a.x, b.y - a.y) * 180 / Math.PI) + 360) % 360;
// la direzione tra 8 e quanto si è lontani dal confine con la vicina (in gradi)
const direzione = az => { const k = Math.round(az / 45) % 8; return {k, nome: DIREZIONI[k], margine: 22.5 - Math.abs(((az - k * 45 + 540) % 360) - 180)}; };
const chiaro = (a, b) => distanza(a, b) >= 350 && direzione(azimut(a, b)).margine >= 12;
const ad = n => /^(a|e|i|o|u)/i.test(n.replace(/^(il|la|lo|l'|i|gli|le) /, "")) ? "ad" : "a";

const carta = (t, segni = []) => `<div class="carta-box">${cartaSvg(t, {scala: 25000, segni})}</div>`;

// --- tocca un lato o un angolo
function toccaLato(r, t){
  const k = r.intero(8), nome = DIREZIONI[k], angolo = k % 2 === 1;
  return {
    testo: `Il nord è in alto. Tocca ${angolo ? "l'<b>angolo " : "il <b>lato "}${nome}</b> della carta.`,
    disegna(corpo, rispondi){
      corpo.innerHTML = carta(t);
      const svg = corpo.querySelector("svg");
      svg.addEventListener("click", e => {
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        if (p.y > 100) return;                       // sotto la carta (la scala)
        // la direzione del tocco vista dal centro della carta
        const az = ((Math.atan2(p.x - 50, 50 - p.y) * 180 / Math.PI) + 360) % 360, d = direzione(az);
        const vicinoBordo = Math.min(p.x, 100 - p.x, p.y, 100 - p.y) < 30;
        const ok = vicinoBordo && d.k === k;
        // il segno dove andava toccato
        const sx = Math.sin(k * Math.PI / 4), cy = Math.cos(k * Math.PI / 4);
        const giusto = angolo ? {x: 50 + 44 * Math.sign(sx), y: 50 - 44 * Math.sign(cy)} : {x: 50 + 44 * sx, y: 50 - 44 * cy};
        svg.insertAdjacentHTML("beforeend", `<circle cx="${giusto.x}" cy="${giusto.y}" r="5" fill="none" stroke="#2e7d32" stroke-width="1.2"/>${ok ? "" : `<text x="${p.x}" y="${p.y + 2}" font-size="5" text-anchor="middle">❌</text>`}`);
        rispondi(ok, ok ? `Sì: ${angolo ? "l'angolo" : "il lato"} ${nome}.` : `${maiuscolo(nome)} è nel cerchio verde. Nord in alto, sud in basso, est a destra, ovest a sinistra.`);
      }, {once: true});
    },
  };
}

// --- dove si trova B rispetto ad A
function rispettoA(r, t, a, b){
  const d = direzione(azimut(a, b));
  const sbagliate = r.mescola(DIREZIONI.filter((_, i) => i !== d.k)).slice(0, 3);
  return domandaScelta(r, {
    testo: `Dove si trova 🅱️ (<b>${b.nome}</b>) rispetto ${ad(a.nome)} 🅰️ (<b>${a.nome}</b>)?`,
    figura: carta(t, [{x: a.x, y: a.y + 90, testo: "🅰️"}, {x: b.x, y: b.y + 90, testo: "🅱️"}]),
    opzioni: [{t: `a ${d.nome}`, ok: true}, ...sbagliate.map(n => ({t: `a ${n}`}))],
    spiega: `Da 🅰️ per arrivare a 🅱️ vai verso <b>${d.nome}</b>${d.k % 2 ? `: un po' verso ${d.nome.split("-")[0]} e un po' verso ${d.nome.split("-")[1]}` : ""}.`,
  });
}

// --- dalla A, cosa c'è verso una direzione
function cosaCe(r, t, a, b, altri){
  const d = direzione(azimut(a, b));
  const luoghi = r.mescola([b, ...altri]);
  return domandaScelta(r, {
    testo: `Parti da 🅰️ (<b>${a.nome}</b>) e guarda verso <b>${d.nome}</b>. Quale luogo trovi in quella direzione?`,
    figura: carta(t, [{x: a.x, y: a.y + 90, testo: "🅰️"}, ...luoghi.map((l, i) => ({x: l.x, y: l.y + 90, testo: NUMERI[i]}))]),
    opzioni: luoghi.map((l, i) => ({t: `${NUMERI[i]} ${l.nome}`, ok: l === b})),
    spiega: `Verso ${d.nome} c'è ${b.nome}.`,
  });
}

// --- il più a nord / sud / est / ovest
function piuA(r, t, luoghi){
  const k = r.intero(4) * 2, nome = DIREZIONI[k];
  const valore = l => [l.y, l.x, -l.y, -l.x][k / 2];
  const ord = [...luoghi].sort((p, q) => valore(q) - valore(p));
  if (valore(ord[0]) - valore(ord[1]) < 200) return null;
  const mostrati = r.mescola(ord);
  return domandaScelta(r, {
    testo: `Quale di questi luoghi è il più a <b>${nome}</b>?`,
    figura: carta(t, mostrati.map((l, i) => ({x: l.x, y: l.y + 90, testo: NUMERI[i]}))),
    opzioni: mostrati.map((l, i) => ({t: `${NUMERI[i]} ${l.nome}`, ok: l === ord[0]})),
    spiega: `Il più a ${nome} è ${ord[0].nome}: è il più ${["in alto", "a destra", "in basso", "a sinistra"][k / 2]} sulla carta, perché il nord è in alto.`,
  });
}

export function domandeCardinali(r){
  const t = creaTerritorio(generatore(String(r())));
  // i luoghi con un nome semplice (la vetta senza la quota)
  const L = t.luoghi.map(l => ({...l, nome: l.id === "vetta" ? "la vetta" : l.nome}));
  const coppie = [];
  for (const a of L) for (const b of L) if (a !== b && chiaro(a, b)) coppie.push([a, b]);
  const q = [toccaLato(r, t), toccaLato(r, t)];
  const sc = r.mescola(coppie);
  for (const [a, b] of sc.slice(0, 4)) q.push(rispettoA(r, t, a, b));
  // «cosa c'è»: gli altri luoghi devono stare in direzioni diverse da quella giusta
  let fatte = 0;
  for (const [a, b] of sc.slice(4)){
    if (fatte >= 2) break;
    const db = direzione(azimut(a, b)).k;
    const altri = r.mescola(L.filter(l => l !== a && l !== b && distanza(a, l) >= 300 && Math.min((direzione(azimut(a, l)).k - db + 8) % 8, (db - direzione(azimut(a, l)).k + 8) % 8) >= 2)).slice(0, 2);
    if (altri.length < 2) continue;
    q.push(cosaCe(r, t, a, b, altri)); fatte++;
  }
  for (let i = 0; i < 6 && q.length < 10; i++){ const p = piuA(r, t, r.mescola(L).slice(0, 3)); if (p) q.push(p); }
  while (q.length < 10) q.push(toccaLato(r, t));
  return r.mescola(q).slice(0, 10);
}

export function avvia(el, api){
  eseguiQuiz(el, api, {domande: domandeCardinali(casuale()), minimo: 7});
}
