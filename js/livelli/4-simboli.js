// Sezione 4 · Allenamento «Riconosci i simboli» (da soli)
//   simbolo → nome      «Che cosa vuol dire questo simbolo?»
//   nome → simbolo      «Qual è il simbolo del sentiero?»
//   tocca sulla carta   «Tocca la chiesa sulla carta» (senza legenda!)

import {casuale, generatore} from "../motore/caso.js";
import {creaTerritorio, cartaSvg, simboloSvg, SIMBOLI, inMetri, distanza} from "../motore/carta.js";
import {eseguiQuiz} from "../motore/quiz.js";

const TIPI = Object.keys(SIMBOLI);
const maiuscolo = s => s.charAt(0).toUpperCase() + s.slice(1);
const articolo = t => ({strada: "la", sentiero: "il", ferrovia: "la", fiume: "il", lago: "il", bosco: "il", edificio: "l'", chiesa: "la", rifugio: "il", sorgente: "la", vetta: "la", ponte: "il"})[t];
const conArticolo = t => articolo(t).endsWith("'") ? articolo(t) + SIMBOLI[t] : `${articolo(t)} ${SIMBOLI[t]}`;

function segnaRisposte(corpo, sel, giusta, b){
  corpo.querySelectorAll(sel).forEach(x => x.classList.toggle("giusta", x.dataset.t === giusta));
  if (b.dataset.t !== giusta) b.classList.add("sbagliata");
  return b.dataset.t === giusta;
}

const simboloNome = (r, tipo) => ({
  testo: "Che cosa vuol dire questo simbolo?",
  disegna(corpo, rispondi){
    const ops = r.mescola([tipo, ...r.mescola(TIPI.filter(t => t !== tipo)).slice(0, 3)]);
    corpo.innerHTML = `<div class="simbolo-grande">${simboloSvg(tipo)}</div>
      <div class="scelte">${ops.map(t => `<button class="btn scelta" data-t="${t}">${maiuscolo(SIMBOLI[t])}</button>`).join("")}</div>`;
    corpo.querySelectorAll("[data-t]").forEach(b => b.onclick = () => rispondi(segnaRisposte(corpo, "[data-t]", tipo, b), `È ${conArticolo(tipo)}.`));
  },
});

const nomeSimbolo = (r, tipo) => ({
  testo: `Qual è il simbolo del${{"la": "la ", "il": " ", "l'": "l'"}[articolo(tipo)]}<b>${SIMBOLI[tipo]}</b>?`,
  disegna(corpo, rispondi){
    const ops = r.mescola([tipo, ...r.mescola(TIPI.filter(t => t !== tipo)).slice(0, 3)]);
    corpo.innerHTML = `<div class="scelte simboli">${ops.map(t => `<button class="btn scelta" data-t="${t}" aria-label="Simbolo">${simboloSvg(t)}</button>`).join("")}</div>`;
    corpo.querySelectorAll("[data-t]").forEach(b => b.onclick = () => rispondi(segnaRisposte(corpo, "[data-t]", tipo, b), `Il simbolo giusto è quello in verde.`));
  },
});

const LUOGHI_TOCCA = ["chiesa", "rifugio", "sorgente", "vetta", "ponte", "lago"];
function toccaCarta(t, id){
  const l = t.luoghi.find(x => x.id === id);
  const nome = id === "vetta" ? "la vetta" : l.nome;
  return {
    testo: `Tocca sulla carta <b>${nome}</b>.`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="carta-box">${cartaSvg(t, {scala: 25000})}</div>`;
      const svg = corpo.querySelector("svg");
      svg.addEventListener("click", e => {
        const p = inMetri(svg, e), d = distanza(p, l), ok = d <= (id === "lago" ? 200 : 125);
        corpo.querySelector(".carta-box").innerHTML = cartaSvg(t, {scala: 25000, segni: [{x: l.x, y: l.y, testo: "⭕", grande: true}, ...(ok ? [] : [{x: p.x, y: p.y, testo: "❌"}])]});
        rispondi(ok, ok ? `Sì, ${nome} è lì.` : `${maiuscolo(nome)} è nel cerchio rosso: guarda il simbolo e ricordalo.`);
      });
    },
  };
}

export function domandeSimboli(r, {simboloNome: a = 4, nomeSimbolo: b = 2, tocca: c = 2} = {}){
  const tipi = r.mescola(TIPI), q = [];
  let k = 0;
  for (let i = 0; i < a; i++) q.push(simboloNome(r, tipi[k++ % tipi.length]));
  for (let i = 0; i < b; i++) q.push(nomeSimbolo(r, tipi[k++ % tipi.length]));
  const t = creaTerritorio(generatore(String(r())));
  const luoghi = r.mescola(LUOGHI_TOCCA.filter(id => t.luoghi.some(x => x.id === id)));
  for (let i = 0; i < c; i++) q.push(toccaCarta(t, luoghi[i % luoghi.length]));
  return r.mescola(q);
}

export function avvia(el, api){
  eseguiQuiz(el, api, {domande: domandeSimboli(casuale()), minimo: 6});
}
