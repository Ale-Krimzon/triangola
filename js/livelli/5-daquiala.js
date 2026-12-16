// Sezione 5 · Allenamento «Da qui a là: direzione e azimut» (da soli)
// Il reticolo e la bussola insieme. Quattro tipi di domanda:
//   passi       «Dalla fontana vai 3 quadretti a est e 2 a nord: dove arrivi?»
//   direzione   «Da B2 a E5: in che direzione vai?» → N, NE, E…
//   azimut      «Da B2 a E5: con che azimut?» → 000°, 045°…
//   cammina     «Da C3 cammini 3 quadretti con azimut 090°: dove arrivi?»
// Le coppie di quadretti sono sempre sulla stessa riga, colonna o diagonale,
// così la direzione è esattamente una delle 8.

import {casuale} from "../motore/caso.js";
import {DIREZIONI, punto} from "../motore/direzioni.js";
import {creaCarta, cartaSvg, nomeCella, tastiera, stessa, direzioneTra, LETTERE} from "../motore/reticolo.js";
import {eseguiQuiz} from "../motore/quiz.js";

const VERDE = "#43a047", GIALLO = "#ffb300", ROSSO = "#e53935";
const tre = g => String(g).padStart(3, "0") + "°";
const dirDi = g => DIREZIONI.find(d => d.gradi === g);
const passo = g => { const p = punto(g, 1); return {c: Math.round(p.x), r: Math.round(-p.y)}; };   // spostamento di un quadretto

// una partenza (un luogo) e un arrivo sulla stessa linea, a 2–4 quadretti
function coppia(r, carta){
  for (;;){
    const da = r.scegli(carta.luoghi), d = r.scegli(DIREZIONI), k = 2 + r.intero(3), p = passo(d.gradi);
    const a = {c: da.c + p.c * k, r: da.r + p.r * k};
    if (carta.dentro(a.c, a.r)) return {da, a, d, k};
  }
}

const spiegaSpostamento = (da, a) => {
  const dc = a.c - da.c, dr = a.r - da.r, parti = [];
  if (dc) parti.push(`la lettera ${dc > 0 ? "va avanti" : "torna indietro"} di ${Math.abs(dc)} (${LETTERE[da.c]} → ${LETTERE[a.c]})`);
  else parti.push("la lettera resta uguale");
  if (dr) parti.push(`il numero ${dr > 0 ? "cresce" : "cala"} di ${Math.abs(dr)} (${da.r + 1} → ${a.r + 1})`);
  else parti.push("il numero resta uguale");
  return parti.join(" e ");
};

function rispondiCella(corpo, carta, da, giusta, rispondi, spiega){
  const k = corpo.querySelector(".tastiera-box");
  tastiera(k, {colonne: carta.colonne, righe: carta.righe, onScelta: (q, nome) => {
    const ok = stessa(q, giusta);
    corpo.querySelector(".reticolo-box").innerHTML = cartaSvg(carta, {evidenzia: [{...da, colore: GIALLO}, {...giusta, colore: VERDE}, ...(ok ? [] : [{...q, colore: ROSSO}])]});
    rispondi(ok, `${ok ? "" : `Hai detto ${nome}. `}Arrivi in <b>${nomeCella(giusta.c, giusta.r)}</b>: ${spiega}.`);
  }});
}

function domPassi(r, carta){
  let da, a, dc, dr;
  do {
    da = r.scegli(carta.luoghi); dc = r.intero(7) - 3; dr = r.intero(7) - 3;
    a = {c: da.c + dc, r: da.r + dr};
  } while (!dc || !dr || !carta.dentro(a.c, a.r));
  const testoC = `${Math.abs(dc)} ${Math.abs(dc) === 1 ? "quadretto" : "quadretti"} a ${dc > 0 ? "est" : "ovest"}`;
  const testoR = `${Math.abs(dr)} a ${dr > 0 ? "nord" : "sud"}`;
  return {
    testo: `Parti da <b>${da.nome}</b> ${da.icona} e vai <b>${testoC} e ${testoR}</b>. In che quadretto arrivi?`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="reticolo-box">${cartaSvg(carta, {evidenzia: [{...da, colore: GIALLO}]})}</div><div class="tastiera-box"></div>`;
      rispondiCella(corpo, carta, da, a, rispondi, spiegaSpostamento(da, a));
    },
  };
}

function domDirezione(r, carta, conGradi){
  const {da, a} = coppia(r, carta);
  const g = direzioneTra(da, a), d = dirDi(g);
  const nomeA = nomeCella(a.c, a.r), nomeDa = nomeCella(da.c, da.r);
  return {
    testo: `Da <b>${nomeDa}</b> (${da.nome} ${da.icona}) a <b>${nomeA}</b>: ${conGradi ? "con che <b>azimut</b> cammini?" : "in che <b>direzione</b> vai?"}`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="reticolo-box">${cartaSvg(carta, {evidenzia: [{...da, colore: GIALLO}, {...a, colore: GIALLO}]})}</div>
        <div class="scelte lettere">${DIREZIONI.map(x => `<button class="btn scelta" data-g="${x.gradi}">${conGradi ? tre(x.gradi) : x.sigla}</button>`).join("")}</div>`;
      corpo.querySelectorAll("[data-g]").forEach(b => b.onclick = () => {
        const ok = Number(b.dataset.g) === g;
        corpo.querySelectorAll("[data-g]").forEach(x => x.classList.toggle("giusta", Number(x.dataset.g) === g));
        if (!ok) b.classList.add("sbagliata");
        corpo.querySelector(".reticolo-box").innerHTML = cartaSvg(carta, {evidenzia: [{...da, colore: GIALLO}, {...a, colore: VERDE}], linea: [da, a]});
        rispondi(ok, `Da ${nomeDa} a ${nomeA} ${spiegaSpostamento(da, a)}: vai verso <b>${d.nome}</b>, azimut <b>${tre(g)}</b>.`);
      });
    },
  };
}

function domCammina(r, carta){
  const {da, a, d, k} = coppia(r, carta);
  const diagonale = d.gradi % 90 !== 0;
  return {
    testo: `Parti da <b>${nomeCella(da.c, da.r)}</b> (${da.nome} ${da.icona}) e cammini per <b>${k} quadretti${diagonale ? " in diagonale" : ""}</b> con azimut <b>${tre(d.gradi)}</b>. Dove arrivi?`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="reticolo-box">${cartaSvg(carta, {evidenzia: [{...da, colore: GIALLO}]})}</div><div class="tastiera-box"></div>`;
      rispondiCella(corpo, carta, da, a, rispondi, `azimut ${tre(d.gradi)} vuol dire ${d.nome}, quindi ${spiegaSpostamento(da, a)}`);
    },
  };
}

// Domande pronte (usate anche dalla prova finale)
export function domandeDaQuiALa(r, {passi = 2, direzione = 2, azimut = 2, cammina = 2} = {}, carta = creaCarta(r)){
  const q = [];
  for (let i = 0; i < passi; i++) q.push(domPassi(r, carta));
  for (let i = 0; i < direzione; i++) q.push(domDirezione(r, carta, false));
  for (let i = 0; i < azimut; i++) q.push(domDirezione(r, carta, true));
  for (let i = 0; i < cammina; i++) q.push(domCammina(r, carta));
  return q;
}

export function avvia(el, api){
  eseguiQuiz(el, api, {domande: domandeDaQuiALa(casuale()), minimo: 6});
}
