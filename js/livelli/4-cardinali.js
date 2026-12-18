// I punti cardinali sulla carta (da soli). Due allenamenti con le stesse domande:
//   4.a3  sezione 4: il nord è sempre in alto
//   6.a3  sezione 6: la carta è girata, il nord lo dice solo la sua freccia; per aiutarsi c'è la 🧭 rosa dei
//         venti trasparente, che si sposta e si gira sopra la carta (solo dentro questo allenamento)
// Quattro tipi di domande:
//   lati        «Tocca il lato est della carta» (nord in alto) / «Tocca la carta dalla parte dell'est» (girata)
//   rispetto a  «Dove si trova 🅱 (il rifugio) rispetto ad 🅰 (la chiesa)?» → una delle 8 direzioni
//   cosa c'è    «Parti dalla chiesa e guarda verso sud-est: cosa trovi?» → uno dei luoghi segnati con un numero
//   più a…      «Quale di questi è il più a nord?»
// Le coppie di luoghi si scelgono solo quando la direzione è chiara (lontana dal confine tra due direzioni).

import {casuale, generatore} from "../motore/caso.js";
import {creaTerritorio, cartaSvg, distanza} from "../motore/carta.js";
import {eseguiQuiz, domandaScelta} from "../motore/quiz.js";

const DIREZIONI = ["nord", "nord-est", "est", "sud-est", "sud", "sud-ovest", "ovest", "nord-ovest"];
const SIGLE = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
const NUMERI = ["1️⃣", "2️⃣", "3️⃣", "4️⃣"];
const maiuscolo = s => s.charAt(0).toUpperCase() + s.slice(1);
const azimut = (a, b) => ((Math.atan2(b.x - a.x, b.y - a.y) * 180 / Math.PI) + 360) % 360;
// la direzione tra 8 e quanto si è lontani dal confine con la vicina (in gradi)
const direzione = az => { const k = Math.round(az / 45) % 8; return {k, nome: DIREZIONI[k], margine: 22.5 - Math.abs(((az - k * 45 + 540) % 360) - 180)}; };
const chiaro = (a, b) => distanza(a, b) >= 350 && direzione(azimut(a, b)).margine >= 12;
const ad = n => /^(a|e|i|o|u)/i.test(n.replace(/^(il|la|lo|l'|i|gli|le) /, "")) ? "ad" : "a";
const dellA = n => ({nord: "del nord", sud: "del sud", est: "dell'est", ovest: "dell'ovest"})[n];
const spiegaDiagonale = nome => nome.includes("-") ? `: un po' verso ${nome.split("-")[0]} e un po' verso ${nome.split("-")[1]}` : "";

// ------------------------------------------------------------------ la carta: dritta o girata
const SCALA = 25000, K = 1000 / SCALA;   // mm di carta per metro
// carta dritta (nord in alto): i segni sono emoji sopra i luoghi
const vistaDritta = t => ({
  html: (segni = []) => `<div class="carta-box">${cartaSvg(t, {scala: SCALA, segni: segni.map(s => ({...s, y: s.y + 90}))})}</div>`,
  dopo(){},
  // direzione (sul terreno) di un tocco, vista dal centro della carta; null se il tocco è fuori
  tocco(svg, e){
    const p = punto(svg, e);
    if (p.y > 100) return null;
    return {az: ((Math.atan2(p.x - 50, 50 - p.y) * 180 / Math.PI) + 360) % 360, p, bordo: Math.min(p.x, 100 - p.x, p.y, 100 - p.y) < 30};
  },
});
const punto = (svg, e) => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); };

// carta girata di «giro» gradi (la freccia del nord punta a «giro» gradi, contati dall'alto in senso orario).
// Il foglio da 100 mm, girato, sta in un riquadro da 142 mm. rosa: {giro} dove parte la rosa dei venti
const L = 142, C = L / 2;
function vistaGirata(t, giro, {rosaGiusta = false} = {}){
  const rad = giro * Math.PI / 180, cos = Math.cos(rad), sin = Math.sin(rad);
  const centro = {x: 1250, y: 1250};
  // metri sul terreno → mm nel riquadro
  const aSchermo = q => { const dx = (q.x - centro.x) * K, dy = -(q.y - centro.y) * K; return {x: C + dx * cos - dy * sin, y: C + dx * sin + dy * cos}; };
  const foglio = cartaSvg(t, {scala: SCALA, scalaGrafica: false, scritta: false}).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  let rosa = null;
  return {
    html(segni = []){
      const sg = segni.map(s => { const p = aSchermo(s); return `<text x="${p.x.toFixed(1)}" y="${(p.y - 2).toFixed(1)}" font-size="7" text-anchor="middle">${s.testo}</text>`; }).join("");
      return `<div class="carta-box carta-girata"><svg viewBox="0 0 ${L} ${L}" class="carta-svg" role="img" aria-label="Carta girata: il nord lo indica la freccia rossa">
        <g transform="translate(${C} ${C}) rotate(${giro}) translate(-50 -50)"><rect x="-1" y="-1" width="102" height="102" fill="#00000010"/>${foglio}</g>${sg}
        <g class="rosa" style="cursor:grab;touch-action:none"></g></svg></div>
        <div class="rosa-comandi"><span>🧭 Rosa dei venti: trascinala sulla carta e girala</span>
          <button class="btn piccolo" data-g="-15" aria-label="Gira la rosa a sinistra di 15 gradi">↺ 15°</button><button class="btn piccolo" data-g="-1" aria-label="Gira la rosa a sinistra di 1 grado">↺ 1°</button>
          <button class="btn piccolo" data-g="1" aria-label="Gira la rosa a destra di 1 grado">↻ 1°</button><button class="btn piccolo" data-g="15" aria-label="Gira la rosa a destra di 15 gradi">↻ 15°</button></div>`;
    },
    dopo(corpo, primo){
      const svg = corpo.querySelector(".carta-girata svg"), g = svg.querySelector(".rosa");
      const p0 = primo ? aSchermo(primo) : {x: C, y: C};
      rosa = {x: p0.x, y: p0.y, giro: rosaGiusta ? giro : 0};
      const disegna = () => {
        let s = `<circle r="20" fill="#ffffffb0" stroke="#26241f" stroke-width=".5"/>`;
        for (let i = 0; i < 8; i++){
          const a = i * 45 * Math.PI / 180, lungo = i % 2 ? 12 : 17, col = i === 0 ? "#c62828" : "#26241f";
          s += `<line x1="0" y1="0" x2="${(Math.sin(a) * lungo).toFixed(2)}" y2="${(-Math.cos(a) * lungo).toFixed(2)}" stroke="${col}" stroke-width="${i % 2 ? .5 : .9}"/>`;
          s += `<text x="${(Math.sin(a) * (lungo + 3)).toFixed(2)}" y="${(-Math.cos(a) * (lungo + 3) + 1.3).toFixed(2)}" font-size="${i % 2 ? 3 : 4}" font-weight="700" text-anchor="middle" fill="${col}">${SIGLE[i]}</text>`;
        }
        g.setAttribute("transform", `translate(${rosa.x.toFixed(1)} ${rosa.y.toFixed(1)}) rotate(${rosa.giro})`);
        g.innerHTML = s + `<circle r="1.2" fill="#26241f"/>`;
      };
      disegna();
      corpo.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { rosa.giro = (rosa.giro + Number(b.dataset.g) + 360) % 360; disegna(); });
      // trascinare la rosa (con il dito o il mouse)
      let presa = null;
      g.addEventListener("pointerdown", e => { const p = punto(svg, e); presa = {dx: rosa.x - p.x, dy: rosa.y - p.y, id: e.pointerId}; g.setPointerCapture(e.pointerId); e.preventDefault(); });
      g.addEventListener("pointermove", e => { if (!presa) return; const p = punto(svg, e); rosa.x = Math.max(0, Math.min(L, p.x + presa.dx)); rosa.y = Math.max(0, Math.min(L, p.y + presa.dy)); disegna(); });
      const lascia = () => { presa = null; };
      g.addEventListener("pointerup", lascia); g.addEventListener("pointercancel", lascia);
    },
    tocco(svg, e){
      if (e.target.closest(".rosa")) return null;
      const p = punto(svg, e), schermo = ((Math.atan2(p.x - C, C - p.y) * 180 / Math.PI) + 360) % 360;
      return {az: (schermo - giro + 360) % 360, p, bordo: Math.hypot(p.x - C, p.y - C) > 25};
    },
    // dove andava toccato: un punto nella direzione giusta, vicino al bordo del foglio
    verso: az => ({x: C + 46 * Math.sin((az + giro) * Math.PI / 180), y: C - 46 * Math.cos((az + giro) * Math.PI / 180)}),
  };
}

// una domanda a scelta, con la vista che si attiva dopo il disegno (la rosa)
const conVista = (q, vista, primo) => { const d = q.disegna; q.disegna = (corpo, rispondi) => { d(corpo, rispondi); vista.dopo(corpo, primo); }; return q; };

// ------------------------------------------------------------------ le domande
function toccaLato(r, vista, girata){
  const k = girata ? r.intero(4) * 2 : r.intero(8), nome = DIREZIONI[k], angolo = k % 2 === 1;
  return {
    testo: girata ? `Tocca la carta <b>dalla parte ${dellA(nome)}</b>, vicino al bordo. Attento: la carta è girata, conta solo la freccia del nord.`
      : `Il nord è in alto. Tocca ${angolo ? "l'<b>angolo " : "il <b>lato "}${nome}</b> della carta.`,
    disegna(corpo, rispondi){
      corpo.innerHTML = vista.html();
      vista.dopo(corpo, null);
      const svg = corpo.querySelector("svg");
      const suTocco = e => {
        const t = vista.tocco(svg, e);
        if (!t) return;
        svg.removeEventListener("click", suTocco);
        const ok = t.bordo && (girata ? Math.abs(((t.az - k * 45 + 540) % 360) - 180) <= 30 : direzione(t.az).k === k);
        let giusto;
        if (girata) giusto = vista.verso(k * 45);
        else { const sx = Math.sin(k * Math.PI / 4), cy = Math.cos(k * Math.PI / 4); giusto = angolo ? {x: 50 + 44 * Math.sign(sx), y: 50 - 44 * Math.sign(cy)} : {x: 50 + 44 * sx, y: 50 - 44 * cy}; }
        svg.insertAdjacentHTML("beforeend", `<circle cx="${giusto.x}" cy="${giusto.y}" r="5" fill="none" stroke="#2e7d32" stroke-width="1.2"/>${ok ? "" : `<text x="${t.p.x}" y="${t.p.y + 2}" font-size="5" text-anchor="middle">❌</text>`}`);
        rispondi(ok, ok ? `Sì: ${girata ? "dalla parte " + dellA(nome) : (angolo ? "l'angolo " : "il lato ") + nome}.`
          : girata ? `${({nord: "Il nord", sud: "Il sud", est: "L'est", ovest: "L'ovest"})[nome]} è dalla parte del cerchio verde. Allinea la N della rosa alla freccia del nord: le altre lettere ti dicono dove stanno gli altri punti cardinali.`
            : `${maiuscolo(nome)} è nel cerchio verde. Nord in alto, sud in basso, est a destra, ovest a sinistra.`);
      };
      svg.addEventListener("click", suTocco);
    },
  };
}

function rispettoA(r, vista, a, b, girata){
  const d = direzione(azimut(a, b));
  const sbagliate = r.mescola(DIREZIONI.filter((_, i) => i !== d.k)).slice(0, 3);
  return conVista(domandaScelta(r, {
    testo: `Dove si trova 🅱️ (<b>${b.nome}</b>) rispetto ${ad(a.nome)} 🅰️ (<b>${a.nome}</b>)?`,
    figura: vista.html([{x: a.x, y: a.y, testo: "🅰️"}, {x: b.x, y: b.y, testo: "🅱️"}]),
    opzioni: [{t: `a ${d.nome}`, ok: true}, ...sbagliate.map(n => ({t: `a ${n}`}))],
    spiega: `Da 🅰️ per arrivare a 🅱️ vai verso <b>${d.nome}</b>${spiegaDiagonale(d.nome)}.${girata ? " Metti la rosa su 🅰️ con la N parallela alla freccia del nord, e guarda in quale spicchio cade 🅱️." : ""}`,
  }), vista, a);
}

function cosaCe(r, vista, a, b, altri, girata){
  const d = direzione(azimut(a, b));
  const luoghi = r.mescola([b, ...altri]);
  return conVista(domandaScelta(r, {
    testo: `Parti da 🅰️ (<b>${a.nome}</b>) e guarda verso <b>${d.nome}</b>. Quale luogo trovi in quella direzione?`,
    figura: vista.html([{x: a.x, y: a.y, testo: "🅰️"}, ...luoghi.map((l, i) => ({x: l.x, y: l.y, testo: NUMERI[i]}))]),
    opzioni: luoghi.map((l, i) => ({t: `${NUMERI[i]} ${l.nome}`, ok: l === b})),
    spiega: `Verso ${d.nome} c'è ${b.nome}.${girata ? " Con la rosa su 🅰️, girata come la freccia del nord, la direzione si legge subito." : ""}`,
  }), vista, a);
}

function piuA(r, vista, luoghi, girata){
  const k = r.intero(4) * 2, nome = DIREZIONI[k];
  const valore = l => [l.y, l.x, -l.y, -l.x][k / 2];
  const ord = [...luoghi].sort((p, q) => valore(q) - valore(p));
  if (valore(ord[0]) - valore(ord[1]) < 200) return null;
  const mostrati = r.mescola(ord);
  return conVista(domandaScelta(r, {
    testo: `Quale di questi luoghi è il più a <b>${nome}</b>?`,
    figura: vista.html(mostrati.map((l, i) => ({x: l.x, y: l.y, testo: NUMERI[i]}))),
    opzioni: mostrati.map((l, i) => ({t: `${NUMERI[i]} ${l.nome}`, ok: l === ord[0]})),
    spiega: girata ? `Il più a ${nome} è ${ord[0].nome}: è il più lontano nella direzione in cui, sulla rosa allineata alla freccia, c'è la ${SIGLE[k]}.`
      : `Il più a ${nome} è ${ord[0].nome}: è il più ${["in alto", "a destra", "in basso", "a sinistra"][k / 2]} sulla carta, perché il nord è in alto.`,
  }), vista, null);
}

// girata: false (sezione 4, nord in alto) o true (sezione 6, carta girata con la rosa dei venti)
export function domandeCardinali(r, {girata = false} = {}){
  const t = creaTerritorio(generatore(String(r())));
  // ogni domanda con la carta girata in un altro modo (mai quasi dritta); nelle prime tre la rosa parte già allineata
  let n = 0;
  const vista = () => {
    if (!girata) return vistaDritta(t);
    const giro = (25 + r.intero(311)) % 360;
    return vistaGirata(t, giro, {rosaGiusta: n++ < 3});
  };
  // i luoghi con un nome semplice (la vetta senza la quota)
  const Lu = t.luoghi.map(l => ({...l, nome: l.id === "vetta" ? "la vetta" : l.nome}));
  const coppie = [];
  for (const a of Lu) for (const b of Lu) if (a !== b && chiaro(a, b)) coppie.push([a, b]);
  const sc = r.mescola(coppie), q = [];
  for (const [a, b] of sc.slice(0, 4)) q.push(rispettoA(r, vista(), a, b, girata));
  // «cosa c'è»: gli altri luoghi devono stare in direzioni diverse da quella giusta
  let fatte = 0;
  for (const [a, b] of sc.slice(4)){
    if (fatte >= 2) break;
    const db = direzione(azimut(a, b)).k;
    const lontani = l => { const dl = direzione(azimut(a, l)).k; return Math.min((dl - db + 8) % 8, (db - dl + 8) % 8) >= 2; };
    const altri = r.mescola(Lu.filter(l => l !== a && l !== b && distanza(a, l) >= 300 && lontani(l))).slice(0, 2);
    if (altri.length < 2) continue;
    q.push(cosaCe(r, vista(), a, b, altri, girata)); fatte++;
  }
  for (let i = 0; i < 6 && q.length < 8; i++){ const p = piuA(r, vista(), r.mescola(Lu).slice(0, 3), girata); if (p) q.push(p); }
  while (q.length < 10) q.push(toccaLato(r, vista(), girata));
  // con la carta girata le prime domande (rosa già allineata) restano all'inizio
  return girata ? [...q.slice(0, 3), ...r.mescola(q.slice(3, 10))] : r.mescola(q).slice(0, 10);
}

export function avvia(el, api){
  eseguiQuiz(el, api, {domande: domandeCardinali(casuale()), minimo: 7});
}
