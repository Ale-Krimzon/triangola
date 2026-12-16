// Sezione 5 · Allenamento «Leggi il quadretto» (da soli)
// Tre tipi di domanda sulla stessa carta:
//   dove      «In che quadretto è la chiesa?» → 4 risposte, tra cui gli errori tipici
//             (lettera e numero scambiati, righe contate dall'alto)
//   tocca     «Tocca il quadretto C5» sulla carta
//   cosa      «Cosa c'è in D2?» → nomi dei luoghi

import {casuale} from "../motore/caso.js";
import {creaCarta, cartaSvg, nomeCella, suTocco, LETTERE} from "../motore/reticolo.js";
import {eseguiQuiz} from "../motore/quiz.js";

const VERDE = "#43a047", ROSSO = "#e53935";
const maiuscolo = s => s.charAt(0).toUpperCase() + s.slice(1);

function opzioniDove(r, carta, q){
  const giusta = nomeCella(q.c, q.r);
  const trappole = new Set();
  const dallAlto = carta.righe - 1 - q.r;           // righe contate dall'alto
  if (dallAlto !== q.r) trappole.add(nomeCella(q.c, dallAlto));
  if (q.r < carta.colonne && q.c < carta.righe && q.c !== q.r) trappole.add(nomeCella(q.r, q.c));   // lettera e numero scambiati
  for (const [dc, dr] of r.mescola([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]])){
    const c = q.c + dc, rr = q.r + dr;
    if (carta.dentro(c, rr)) trappole.add(nomeCella(c, rr));
  }
  trappole.delete(giusta);
  return {giusta, scelte: r.mescola([giusta, ...[...trappole].slice(0, 3)])};
}

function dove(r, carta, q){
  return {
    testo: `In che quadretto è <b>${q.nome}</b> ${q.icona}?`,
    disegna(corpo, rispondi){
      const {giusta, scelte} = opzioniDove(r, carta, q);
      corpo.innerHTML = `<div class="reticolo-box">${cartaSvg(carta)}</div>
        <div class="scelte lettere">${scelte.map(s => `<button class="btn scelta" data-s="${s}">${s}</button>`).join("")}</div>`;
      corpo.querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
        corpo.querySelectorAll("[data-s]").forEach(x => x.classList.toggle("giusta", x.dataset.s === giusta));
        const ok = b.dataset.s === giusta;
        if (!ok) b.classList.add("sbagliata");
        corpo.querySelector(".reticolo-box").innerHTML = cartaSvg(carta, {evidenzia: [{c: q.c, r: q.r, colore: VERDE}]});
        rispondi(ok, `${maiuscolo(q.nome)} è nella colonna ${LETTERE[q.c]} e nella riga ${q.r + 1}: ${giusta}.${ok ? "" : " Ricorda: prima la lettera, poi il numero, e i numeri crescono dal basso verso l'alto."}`);
      });
    },
  };
}

function tocca(carta, cella){
  const nome = nomeCella(cella.c, cella.r);
  return {
    testo: `Tocca il quadretto <b>${nome}</b>.`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="reticolo-box">${cartaSvg(carta, {toccabile: true})}</div>`;
      suTocco(corpo, s => {
        const ok = s.c === cella.c && s.r === cella.r;
        corpo.querySelector(".reticolo-box").innerHTML = cartaSvg(carta, {evidenzia: ok ? [{...cella, colore: VERDE}] : [{...cella, colore: VERDE}, {...s, colore: ROSSO}]});
        rispondi(ok, ok ? `${nome}: colonna ${LETTERE[cella.c]}, riga ${cella.r + 1}.`
          : `Hai toccato ${nomeCella(s.c, s.r)}. ${nome} è quello in verde: prima trovi la colonna ${LETTERE[cella.c]}, poi sali fino alla riga ${cella.r + 1}.`);
      });
    },
  };
}

function cosa(r, carta, q){
  const nome = nomeCella(q.c, q.r);
  return {
    testo: `Cosa c'è in <b>${nome}</b>?`,
    disegna(corpo, rispondi){
      const scelte = r.mescola([q, ...r.mescola(carta.luoghi.filter(x => x.id !== q.id)).slice(0, 3)]);
      corpo.innerHTML = `<div class="reticolo-box">${cartaSvg(carta)}</div>
        <div class="scelte">${scelte.map(s => `<button class="btn scelta" data-id="${s.id}">${s.icona} ${maiuscolo(s.nome)}</button>`).join("")}</div>`;
      corpo.querySelectorAll("[data-id]").forEach(b => b.onclick = () => {
        const ok = Number(b.dataset.id) === q.id;
        corpo.querySelectorAll("[data-id]").forEach(x => x.classList.toggle("giusta", Number(x.dataset.id) === q.id));
        if (!ok) b.classList.add("sbagliata");
        corpo.querySelector(".reticolo-box").innerHTML = cartaSvg(carta, {evidenzia: [{c: q.c, r: q.r, colore: VERDE}]});
        rispondi(ok, `In ${nome} c'è ${q.nome} ${q.icona}.`);
      });
    },
  };
}

// Domande pronte (usate anche dalla prova finale)
export function domandeLeggi(r, {dove: nd = 3, tocca: nt = 3, cosa: nc = 2} = {}){
  const carta = creaCarta(r);
  const luoghi = r.mescola(carta.luoghi);
  const q = [];
  let k = 0;
  for (let i = 0; i < nd; i++) q.push(dove(r, carta, luoghi[k++ % luoghi.length]));
  for (let i = 0; i < nc; i++) q.push(cosa(r, carta, luoghi[k++ % luoghi.length]));
  for (let i = 0; i < nt; i++) q.push(tocca(carta, {c: r.intero(carta.colonne), r: r.intero(carta.righe)}));
  return r.mescola(q);
}

export function avvia(el, api){
  eseguiQuiz(el, api, {domande: domandeLeggi(casuale()), minimo: 6});
}
