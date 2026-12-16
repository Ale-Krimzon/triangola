// Sezione 12 · Allenamento «L'azimut del sentiero» (da soli)
// Al bivio: sulla carta si misura l'angolo del PRIMO tratto dritto del sentiero che porta alla meta,
// poi lo si corregge: azimut per la bussola = angolo sulla griglia − X − D (D est positiva).
// Cinque bivi: nord in alto; freccia ruotata; declinazione; tutte e due (due volte).

import {casuale} from "../motore/caso.js";
import {norm} from "../motore/direzioni.js";
import {tastierino} from "../motore/tasti.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {creaBivio, bivioSvg, puntoCarta, angoloGriglia, tre} from "../motore/sentieri.js";

const TIPI = [{ruotata: false, declinazione: false}, {ruotata: true, declinazione: false}, {ruotata: false, declinazione: true}, {ruotata: true, declinazione: true}, {ruotata: true, declinazione: true}];

function domanda(r, tipo){
  const b = creaBivio(r, tipo), s = b.sentieri[b.meta];
  const giusta = norm(s.az - b.D);
  const passi = [];
  if (b.X) passi.push(`togli X (${tre(norm(b.X))}°)`);
  if (b.D) passi.push(`${b.D > 0 ? `togli ${b.D}` : `aggiungi ${-b.D}`} per la declinazione ${b.D > 0 ? "est" : "ovest"}`);
  return {
    testo: `Sei al bivio e devi andare a <b>${s.meta.icona} ${s.meta.nome}</b>. Tocca la carta lungo il primo tratto del sentiero per misurarne l'angolo, poi scrivi l'<b>azimut da mettere sulla bussola</b>.${b.X || b.D ? " Guarda la freccia del nord e la declinazione!" : ""}`,
    disegna(corpo, rispondi){
      let gon = null;
      corpo.innerHTML = `<div class="bivio-box"></div><div class="tastiera-box"></div>`;
      const box = corpo.querySelector(".bivio-box");
      const disegna = () => { box.innerHTML = bivioSvg(b, {goniometro: gon}); };
      box.onclick = e => { const svg = box.querySelector("svg"); if (!svg) return; const p = puntoCarta(svg, e); if (Math.hypot(p.x, p.y) > 8) { gon = p; disegna(); } };
      disegna();
      tastierino(corpo.querySelector(".tastiera-box"), {cifre: 3, tre: true, unita: "°", onInvio: n => {
        const d = Math.abs(((n - giusta) % 360 + 540) % 360 - 180);
        box.onclick = null;
        box.innerHTML = bivioSvg(b, {evidenzia: s.id});
        rispondi(d <= 4, `Il primo tratto verso ${s.meta.nome} è a <b>${tre(s.az + b.X)}°</b> sulla griglia${passi.length ? `; poi ${passi.join(" e ")}` : ""}: sulla bussola metti <b>${tre(giusta)}°</b>.${d > 4 && d <= 4 + Math.abs(b.D) + 1 && b.D ? " Hai dimenticato la declinazione?" : ""}`);
      }});
    },
  };
}

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: TIPI.map(t => domanda(r, t)), minimo: 3});
}
