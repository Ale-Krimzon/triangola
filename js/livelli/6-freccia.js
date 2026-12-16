// Sezione 6 · Allenamento «Leggi la freccia e correggi l'angolo» (da soli)
// La griglia della carta può essere ruotata rispetto al nord: la freccia del nord è a X gradi
// sul goniometro (0° = lato alto della griglia). Domande:
//   leggi X              dove cade la freccia del nord sul goniometro
//   traccia              azimut ricevuto → angolo sulla griglia = azimut + X
//   detta                angolo misurato sulla griglia → azimut = angolo − X
//   controllo            dove cade l'azimut 000° sulla griglia? → proprio sulla freccia, X

import {casuale} from "../motore/caso.js";
import {frecciaSvg} from "../motore/campo.js";
import {norm} from "../motore/direzioni.js";
import {tastierino} from "../motore/tasti.js";
import {eseguiQuiz} from "../motore/quiz.js";

const tre = g => String(norm(Math.round(g))).padStart(3, "0");

const conTastierino = (corpo, onInvio) => tastierino(corpo.querySelector(".tastiera-box"), {cifre: 3, tre: true, unita: "°", onInvio});

const leggi = X => ({
  testo: "A quanti gradi è la <b>freccia del nord</b> sul goniometro? (0° è il lato alto della griglia.)",
  disegna(corpo, rispondi){
    corpo.innerHTML = `<div class="freccia-box">${frecciaSvg(X)}</div><div class="tastiera-box"></div>`;
    conTastierino(corpo, n => rispondi(Math.abs(norm(n - X + 180) - 180) <= 3, `La freccia del nord è a <b>${tre(X)}°</b>: questo è X, il numero da ricordare per tutta la missione.`));
  },
});

const traccia = (X, az) => ({
  testo: `La freccia del nord è a <b>X = ${tre(X)}°</b>. L'esploratore ti dice di aver misurato l'azimut <b>${tre(az)}°</b>. Con che <b>angolo sulla griglia</b> lo tracci sulla carta?`,
  disegna(corpo, rispondi){
    corpo.innerHTML = `<div class="freccia-box">${frecciaSvg(X)}</div><div class="tastiera-box"></div>`;
    const giusto = norm(az + X);
    conTastierino(corpo, n => rispondi(norm(n) === giusto, `Per tracciare: angolo sulla griglia = azimut + X = ${tre(az)} + ${tre(X)}${az + X >= 360 ? ` = ${az + X}, che supera 360: togli 360` : ""} → <b>${tre(giusto)}°</b>.`));
  },
});

const detta = (X, g) => ({
  testo: `La freccia del nord è a <b>X = ${tre(X)}°</b>. Sulla carta misuri un tratto con angolo sulla griglia <b>${tre(g)}°</b>. Che <b>azimut</b> detti all'esploratore?`,
  disegna(corpo, rispondi){
    corpo.innerHTML = `<div class="freccia-box">${frecciaSvg(X)}</div><div class="tastiera-box"></div>`;
    const giusto = norm(g - X);
    conTastierino(corpo, n => rispondi(norm(n) === giusto, `Per dettare: azimut = angolo sulla griglia − X = ${tre(g)} − ${tre(X)}${g - X < 0 ? ` = ${g - X}, che è negativo: aggiungi 360` : ""} → <b>${tre(giusto)}°</b>.`));
  },
});

const controllo = X => ({
  testo: `Controllo: con la freccia del nord a X = ${tre(X)}°, dove cade sulla griglia l'azimut <b>000°</b>, cioè il nord?`,
  disegna(corpo, rispondi){
    corpo.innerHTML = `<div class="freccia-box">${frecciaSvg(X)}</div><div class="tastiera-box"></div>`;
    conTastierino(corpo, n => rispondi(norm(n) === X, `000 + X = <b>${tre(X)}°</b>: proprio sulla freccia del nord. È il controllo da fare sempre: se il nord non cade sulla freccia, hai sbagliato il segno.`));
  },
});

export function domandeFreccia(r, {leggi: a = 2, traccia: b = 2, detta: c = 2, controllo: d = 1} = {}){
  const X = () => 10 + 5 * r.intero(69);
  const q = [];
  for (let i = 0; i < a; i++) q.push(leggi(X()));
  for (let i = 0; i < b; i++){ const x = X(); q.push(traccia(x, i ? norm(370 - x + r.intero(60)) : r.intero(36) * 10)); }
  for (let i = 0; i < c; i++){ const x = X(); q.push(detta(x, i ? r.intero(x) : r.intero(36) * 10)); }
  for (let i = 0; i < d; i++) q.push(controllo(X()));
  return q;
}

export function avvia(el, api){
  eseguiQuiz(el, api, {domande: domandeFreccia(casuale(), {controllo: 2}), minimo: 6});
}
