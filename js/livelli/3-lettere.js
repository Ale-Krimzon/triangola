// Sezione 3 · Allenamento «Dalle lettere ai gradi» (da soli)
// Il ponte tra la sezione 2 (direzioni a lettere) e i gradi:
//   lettera → gradi     «Nord-est è…» → 045°
//   gradi → lettera     «Un azimut di 100° è più o meno verso…» → E
//   tre cifre           «Come si scrive un azimut di 7 gradi?» → 007°

import {casuale} from "../motore/caso.js";
import {DIREZIONI, perGradi} from "../motore/direzioni.js";
import {eseguiQuiz} from "../motore/quiz.js";

const tre = g => String(g).padStart(3, "0") + "°";

function scelta(corpo, rispondi, opzioni, giusta, spiega){
  corpo.innerHTML = `<div class="scelte lettere">${opzioni.map((o, i) => `<button class="btn scelta" data-i="${i}">${o}</button>`).join("")}</div>`;
  corpo.querySelectorAll("[data-i]").forEach(b => b.onclick = () => {
    const ok = opzioni[b.dataset.i] === giusta;
    corpo.querySelectorAll("[data-i]").forEach(x => x.classList.toggle("giusta", opzioni[x.dataset.i] === giusta));
    if (!ok) b.classList.add("sbagliata");
    rispondi(ok, spiega);
  });
}

const letteraGradi = d => ({
  testo: `Che azimut ha la direzione <b>${d.nome}</b> (${d.sigla})?`,
  disegna: (corpo, rispondi) => scelta(corpo, rispondi, DIREZIONI.map(x => tre(x.gradi)), tre(d.gradi), `${d.nome.charAt(0).toUpperCase() + d.nome.slice(1)} è ${tre(d.gradi)}: si parte da nord (000°) e si gira in senso orario.`),
});

const gradiLettera = g => {
  const d = perGradi(Math.round(g / 45) * 45 % 360);
  return {
    testo: `Un azimut di <b>${tre(g)}</b> è più o meno verso…`,
    disegna: (corpo, rispondi) => scelta(corpo, rispondi, DIREZIONI.map(x => x.sigla), d.sigla, `${tre(g)} è vicino a ${tre(d.gradi)}, cioè ${d.nome}.`),
  };
};

const treCifre = (r) => {
  const g = r.scegli([5, 7, 9, 20, 30, 45, 60, 80]);
  const s = String(g), opzioni = r.mescola([tre(g), s + "°", (s + "0").padStart(3, "0").slice(0, 3) + "°", s.padEnd(3, "0") + "°"].filter((v, i, a) => a.indexOf(v) === i));
  return {
    testo: `Come si dice un azimut di <b>${g} gradi</b>?`,
    disegna: (corpo, rispondi) => scelta(corpo, rispondi, opzioni, tre(g), `Si dice sempre con tre cifre: <b>${tre(g)}</b> («zero ${g < 10 ? "zero " : ""}${g < 10 ? s : s.split("").join(" ")}»). Così non si confonde con ${s.padEnd(3, "0")}°.`),
  };
};

export function domandeLettere(r, {lettere = 3, gradi = 3, cifre = 2} = {}){
  const dirs = r.mescola(DIREZIONI);
  const q = [];
  for (let i = 0; i < lettere; i++) q.push(letteraGradi(dirs[i]));
  for (let i = 0; i < gradi; i++){
    let g; do { g = r.intero(360); } while (g % 45 === 0 || Math.abs((g % 45) - 22.5) < 6);
    q.push(gradiLettera(g));
  }
  for (let i = 0; i < cifre; i++) q.push(treCifre(r));
  return r.mescola(q);
}

export function avvia(el, api){
  eseguiQuiz(el, api, {domande: domandeLettere(casuale()), minimo: 6});
}
