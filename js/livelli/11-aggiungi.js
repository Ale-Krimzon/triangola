// Sezione 11 · Allenamento «Aggiungi o togli: dalla carta alla bussola e ritorno» (da soli)
// D est (positiva): azimut per la bussola = azimut della carta − D; dalla bussola alla carta + D.
// D ovest: al contrario. Le ultime domande hanno anche la freccia ruotata (X, sezione 6).

import {casuale} from "../motore/caso.js";
import {norm} from "../motore/direzioni.js";
import {tastierino} from "../motore/tasti.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {treNordSvg} from "./11-quale.js";

const tre = g => String(norm(Math.round(g))).padStart(3, "0");
const nomeD = D => `${Math.abs(D)}° ${D > 0 ? "est" : "ovest"}`;

function domanda(r, tipo){
  const D = [-1, 1][r.intero(2)] * (2 + r.intero(9));
  const X = tipo === "griglia" ? [-1, 1][r.intero(2)] * (10 + 5 * r.intero(5)) : 0;
  const a = 10 + r.intero(340);
  let testo, giusta, spiega;
  if (tipo === "carta"){
    testo = `Sulla carta (nord in alto) misuri <b>${tre(a)}°</b>. La declinazione è <b>${nomeD(D)}</b>. Che azimut metti sulla bussola?`;
    giusta = norm(a - D);
    spiega = `Dalla carta alla bussola: ${D > 0 ? `est, si <b>toglie</b>: ${tre(a)} − ${D}` : `ovest, si <b>aggiunge</b>: ${tre(a)} + ${-D}`} = <b>${tre(giusta)}°</b>.`;
  } else if (tipo === "bussola"){
    testo = `La bussola segna <b>${tre(a)}°</b>. La declinazione è <b>${nomeD(D)}</b>. Che angolo tracci sulla carta (nord in alto)?`;
    giusta = norm(a + D);
    spiega = `Dalla bussola alla carta: ${D > 0 ? `est, si <b>aggiunge</b>: ${tre(a)} + ${D}` : `ovest, si <b>toglie</b>: ${tre(a)} − ${-D}`} = <b>${tre(giusta)}°</b>.`;
  } else {
    testo = `La freccia del nord è a <b>X = ${tre(norm(X))}°</b> sul goniometro e la declinazione è <b>${nomeD(D)}</b>. Sulla griglia misuri <b>${tre(a)}°</b>. Che azimut metti sulla bussola?`;
    giusta = norm(a - X - D);
    spiega = `Prima togli X: ${tre(a)} − ${tre(norm(X))} = ${tre(norm(a - X))}° (azimut geografico). Poi la declinazione: ${D > 0 ? `est, togli ${D}` : `ovest, aggiungi ${-D}`} → <b>${tre(giusta)}°</b>.`;
  }
  return {
    testo,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="figura-quiz">${treNordSvg({X: tipo === "griglia" ? X : 0, D: D * 2})}</div><p class="hint centro">Nel disegno la declinazione è esagerata, per vederla meglio.</p><div class="tastiera-box"></div>`;
      tastierino(corpo.querySelector(".tastiera-box"), {cifre: 3, tre: true, unita: "°", onInvio: n => {
        const d = Math.abs(((n - giusta) % 360 + 540) % 360 - 180);
        rispondi(d <= 1, spiega);
      }});
    },
  };
}

export function avvia(el, api){
  const r = casuale();
  const tipi = [...r.mescola(["carta", "carta", "bussola", "bussola"]), "griglia", "griglia"];
  eseguiQuiz(el, api, {domande: tipi.map(t => domanda(r, t)), minimo: 4});
}
