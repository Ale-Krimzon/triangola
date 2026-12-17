// Attrezzi per gli esercizi «profilo ↔ simbolo»: una montagna vista di lato (la sagoma) e la stessa
// montagna vista dall'alto, fatta solo di curve di livello (il simbolo). Tutti e due i disegni escono
// dalla stessa formula, quindi combaciano sempre.
//
// COME È FATTA UNA MONTAGNA
//   Un quadrato di 400 × 400 m, centro in (200, 200), x verso est e y verso nord.
//   La montagna è una funzione f(p) che dà la quota (in metri) nel punto p = {x, y}.
//   Il terreno intorno sta a BASE (390 m): così la prima curva (400 m) gira pulita attorno alla montagna.
//   Si costruisce sommando «gobbe»:
//     gobba(p, {x, y, alt, largo})          una collina tonda: alta alt metri, larga circa 2·largo
//     gobba(p, {..., allunga: 2})           allungata in direzione est–ovest (x2)
//     gobba(p, {..., ripido: 'ovest'})      ripida da un lato (ovest, est, nord, sud) e dolce dall'altro
//     cono(p, {x, y, alt, raggio})          un cono con i fianchi dritti
//     piatta(v, max)                        taglia una quota a max: la cima diventa un altopiano
//     terrazze(v, {salto, piano})           fa «a gradini» una quota: terrazzamenti alti salto metri;
//                                           piano = quanta parte di ogni gradino è piatta (0,7 = 70%)
//     pendio(p, {verso, pct})               un piano inclinato che sale verso nord/sud/est/ovest del pct %
//     solcoV(p, {x, pct, fondo})            un solco a V lungo la direzione nord–sud (fianchi del pct %):
//                                           pendio + solcoV = una valle
//
// COME SI DISEGNA
//   sagomaSvg(m)     il profilo lungo la linea ovest → est che passa per il centro (visto da sud:
//                    ovest a sinistra, est a destra). Opzioni: {taglio: y, larghezza, altezza, min, max}.
//                    Per confrontare più sagome con la stessa scala verticale, passa lo stesso min e max
//                    (per esempio quelli di scalaComune(lista)).
//   simboloSvg(m)    solo le curve di livello, senza numeri, una curva ogni 20 m e una marcata ogni 100 m.
//                    Opzioni: {equi, maestre (0 = nessuna), taglio: true per mostrare la linea del profilo,
//                    lettere: true per O ed E}.
//                    Se la montagna ha conche (un cratere, una dolina): m.conche = [{x, y, raggio}] e sulle curve
//                    dentro la conca compaiono i trattini rivolti verso il basso, come sulle carte.
//
// LE MONTAGNE PRONTE (MONTAGNE): cono, cupola, altopiano, vulcano, ripidaOvest, dueVette, treVette, cresta,
// terrazze, valle.
// Ognuna è {nome, f}. Per aggiungerne una: MONTAGNE.mia = {nome: "La mia montagna", f: p => BASE + gobba(p, {...})}.
//
// Esempio di allenamento (js/livelli/13-abbina.js):
//   import {MONTAGNE, sagomaSvg, simboloSvg, scalaComune} from "../motore/montagne.js";
//   const scelte = [MONTAGNE.altopiano, MONTAGNE.treVette, MONTAGNE.vulcano];
//   figura = sagomaSvg(scelte[0], scalaComune(scelte));    opzioni = scelte.map(m => simboloSvg(m))

import {isoipseSvg} from "./rilievo.js";

export const LATO = 400, BASE = 390;
const C = LATO / 2;
const f = v => Math.round(v * 10) / 10;
const liscia = t => 1 / (1 + Math.exp(-t));   // passa dolcemente da 0 a 1

// ---------------------------------------------------------------- i mattoncini
export function gobba(p, {x = C, y = C, alt = 150, largo = 60, allunga = 1, ripido = null}){
  let dx = (p.x - x) / allunga, dy = p.y - y, sx = largo, sy = largo;
  if (ripido){
    // da un lato la gobba è stretta (ripida), dall'altro larga (dolce); il passaggio è graduale
    const lato = {ovest: -dx, est: dx, sud: -dy, nord: dy}[ripido];
    const s = largo * (.45 + 1.1 * liscia(-lato / 25));
    if (ripido === "ovest" || ripido === "est") sx = s; else sy = s;
  }
  return alt * Math.exp(-(dx * dx) / (2 * sx * sx) - (dy * dy) / (2 * sy * sy));
}
export const cono = (p, {x = C, y = C, alt = 160, raggio = 150}) => alt * Math.max(0, 1 - Math.hypot(p.x - x, p.y - y) / raggio);
export const piatta = (v, max) => Math.min(v, max);
export function terrazze(v, {salto = 40, piano = .7} = {}){
  const h = v / salto, k = Math.floor(h), t = h - k;
  const muro = t < piano ? 0 : (t - piano) / (1 - piano);
  return (k + muro * muro * (3 - 2 * muro)) * salto;   // muretto raccordato, non uno scalino secco
}
export function pendio(p, {verso = "nord", pct = 30} = {}){
  const d = {nord: p.y, sud: LATO - p.y, est: p.x, ovest: LATO - p.x}[verso];
  return d * pct / 100;
}
export const solcoV = (p, {x = C, pct = 60, fondo = 15} = {}) => Math.hypot(p.x - x, fondo) * pct / 100;

// ---------------------------------------------------------------- le montagne pronte
export const MONTAGNE = {
  cono:        {nome: "Un cono", f: p => BASE + cono(p, {alt: 165, raggio: 150})},
  cupola:      {nome: "Una cupola arrotondata", f: p => BASE + gobba(p, {alt: 165, largo: 60})},
  altopiano:   {nome: "Un altopiano", f: p => BASE + piatta(gobba(p, {alt: 260, largo: 52, allunga: 1.15}), 125)},
  vulcano:     {nome: "Un vulcano con il cratere", conche: [{x: C, y: C, raggio: 45}], f: p => { const r = Math.hypot(p.x - C, p.y - C); return BASE + cono(p, {alt: 175, raggio: 155}) - 95 * Math.exp(-r * r / (2 * 26 * 26)); }},
  ripidaOvest: {nome: "Ripida a ovest, dolce a est", f: p => BASE + gobba(p, {alt: 165, largo: 50, ripido: "ovest"})},
  dueVette:    {nome: "Due vette e un colle", f: p => BASE + gobba(p, {x: 130, alt: 150, largo: 45}) + gobba(p, {x: 270, alt: 150, largo: 45})},
  treVette:    {nome: "Una catena di tre vette", f: p => BASE + gobba(p, {x: 95, alt: 125, largo: 32}) + gobba(p, {x: 200, alt: 165, largo: 32}) + gobba(p, {x: 305, alt: 110, largo: 32})
                 + gobba(p, {alt: 55, largo: 30, allunga: 3.1})},
  cresta:      {nome: "Una cresta lunga", f: p => BASE + gobba(p, {alt: 150, largo: 32, allunga: 2.4})},
  terrazze:    {nome: "Una collina a terrazze", f: p => BASE + terrazze(gobba(p, {alt: 175, largo: 62}), {salto: 40, piano: .65})},
  valle:       {nome: "Una valle", f: p => BASE + 10 + pendio(p, {verso: "nord", pct: 22}) + solcoV(p, {pct: 55})},
};

// ---------------------------------------------------------------- i disegni
const quote = (m, y, n = 100) => [...Array(n + 1)].map((_, i) => m.f({x: i * LATO / n, y}));

// min e max comuni, per disegnare più sagome con la stessa scala verticale
export function scalaComune(lista, {taglio = C} = {}){
  const tutte = lista.flatMap(m => quote(m, taglio));
  return {min: BASE, max: Math.max(...tutte)};
}

export function sagomaSvg(m, {taglio = C, larghezza = 300, altezza = 110, min = BASE, max = null} = {}){
  const q = quote(m, taglio), top = max ?? Math.max(...q), mx = 10, my = 10;
  const X = i => mx + i / (q.length - 1) * (larghezza - 2 * mx);
  const Y = v => altezza - my - (v - min) / (top - min || 1) * (altezza - 2 * my - 4);
  const pts = q.map((v, i) => `${f(X(i))},${f(Y(v))}`).join(" ");
  return `<svg viewBox="0 0 ${larghezza} ${altezza}" class="sagoma-svg" role="img" aria-label="Profilo di una montagna">`
    + `<polygon points="${f(mx)},${altezza - my} ${pts} ${larghezza - mx},${altezza - my}" fill="#c49a6c" stroke="#6b4a26" stroke-width="2.5" stroke-linejoin="round"/>`
    + `<line x1="0" y1="${altezza - my}" x2="${larghezza}" y2="${altezza - my}" stroke="#6b4a26" stroke-width="2"/></svg>`;
}

export function simboloSvg(m, {equi = 20, maestre = 100, taglio = false, lettere = false, spessore = 2.5} = {}){
  let s = `<svg viewBox="-10 -10 ${LATO + 20} ${LATO + 20}" class="simbolo-svg" role="img" aria-label="Curve di livello di una montagna">`;
  s += isoipseSvg(m, {Y: y => LATO - y, equi, lato: LATO, passo: 4, spessore, etichette: false, maestre});
  for (const c of m.conche || []) s += trattini(m, c, equi);
  if (taglio) s += `<line x1="0" y1="${C}" x2="${LATO}" y2="${C}" stroke="#c62828" stroke-width="3" stroke-dasharray="10 8"/>`;
  if (lettere) s += `<text x="4" y="${C - 10}" font-size="26" font-weight="700" fill="#26241f">O</text><text x="${LATO - 4}" y="${C - 10}" font-size="26" font-weight="700" fill="#26241f" text-anchor="end">E</text>`;
  return s + `</svg>`;
}

// Trattini di una conca: su ogni curva che gira attorno al fondo, piccoli segni rivolti verso il basso (il centro)
function trattini(m, {x, y, raggio}, equi){
  const fondo = m.f({x, y}), Y = v => LATO - v, raggi = 14;
  let s = "";
  for (let L = Math.ceil(fondo / equi) * equi; ; L += equi){
    const punti = [];
    for (let k = 0; k < raggi; k++){
      const a = (k + .5) / raggi * 2 * Math.PI, ux = Math.cos(a), uy = Math.sin(a);
      for (let d = 1; d <= raggio; d++) if (m.f({x: x + ux * d, y: y + uy * d}) >= L){ punti.push({px: x + ux * d, py: y + uy * d, ux, uy}); break; }
    }
    if (punti.length < raggi) break;     // questa curva esce dalla conca: le curve della conca sono finite
    for (const {px, py, ux, uy} of punti) s += `<line x1="${f(px)}" y1="${f(Y(py))}" x2="${f(px - ux * 11)}" y2="${f(Y(py - uy * 11))}" stroke="#a86b2d" stroke-width="2.5" stroke-linecap="round"/>`;
  }
  return s;
}
