// Sezione 13 · Allenamento «Le forme del terreno» (da soli)
// Dalle curve di livello si riconosce la forma: cima, colle (sella), conca, cresta (dorsale), valle,
// versante regolare. Ogni forma è un rilievo disegnato apposta, ruotato e spostato a caso.

import {casuale} from "../motore/caso.js";
import {eseguiQuiz, domandaScelta} from "../motore/quiz.js";
import {cartina} from "./13-sali.js";

const g = (d2, s) => Math.exp(-d2 / (2 * s * s));

// Ogni forma: f(u, v) con u lungo l'asse e v di traverso, centro in (0, 0); quote in metri
const FORME = {
  cima: {nome: "Una cima", spiega: "Curve chiuse una dentro l'altra, con la quota che <b>sale</b> verso il centro: è una cima.",
    f: (u, v, h) => 400 + h * g(u * u + v * v, 75)},
  colle: {nome: "Un colle (una sella)", spiega: "Due cime vicine e, tra loro, un punto più basso: il <b>colle</b> (o sella), dove spesso passano i sentieri.",
    f: (u, v, h) => 400 + h * (g((u - 95) ** 2 + v * v, 60) + g((u + 95) ** 2 + v * v, 60))},
  conca: {nome: "Una conca", spiega: "Curve chiuse una dentro l'altra, ma con la quota che <b>scende</b> verso il centro: è una conca. I trattini sulle curve puntano verso il basso, cioè verso il fondo.",
    f: (u, v, h) => 500 - h * g(u * u + v * v, 80)},
  cresta: {nome: "Una cresta (dorsale)", spiega: "Curve lunghe e strette a forma di <b>U</b>, con la punta che va verso il <b>basso</b>: è una cresta (o dorsale).",
    f: (u, v, h) => 380 + h * g(v * v, 45) * (1 - .45 * (u + 200) / 400) + .05 * (200 - u)},
  valle: {nome: "Una valle (un impluvio)", spiega: "Curve a forma di <b>V</b>, con la punta che va verso l'<b>alto</b>: è una valle, dove scorre l'acqua.",
    f: (u, v, h) => 400 + .35 * u + .5 * h * (1 - g(v * v, 55))},
  versante: {nome: "Un versante regolare", spiega: "Curve dritte, parallele e alla stessa distanza: un pendio regolare, che sale sempre allo stesso modo.",
    f: (u, v, h) => 400 + .25 * h / 100 * (u + 200)},
};

function domanda(r, tipo){
  const F = FORME[tipo], ang = r() * Math.PI * 2, cx = 200 + (r() - .5) * 40, cy = 200 + (r() - .5) * 40, h = 90 + r.intero(50);
  const ril = {f: p => { const dx = p.x - cx, dy = p.y - cy, u = dx * Math.cos(ang) + dy * Math.sin(ang), v = -dx * Math.sin(ang) + dy * Math.cos(ang); return F.f(u, v, h); }};
  const altre = r.mescola(Object.keys(FORME).filter(k => k !== tipo)).slice(0, 3);
  return {testo: "Che forma del terreno è questa?", figura: cartina(ril, {x: 0, y: 0}, {conche: tipo === "conca" ? [{x: cx, y: cy, raggio: 150}] : []}),
    opzioni: [{t: F.nome, ok: true}, ...altre.map(k => ({t: FORME[k].nome}))],
    spiega: `${F.spiega} Guarda le quote scritte sulle curve marcate per capire dove sale.`};
}

export function avvia(el, api){
  const r = casuale();
  const tipi = r.mescola(Object.keys(FORME));
  eseguiQuiz(el, api, {domande: tipi.map(t => domandaScelta(r, domanda(r, t))), minimo: 4});
}
