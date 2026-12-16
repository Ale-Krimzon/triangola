// Sezione 7 · Allenamento «Passi e metri» (da soli)
// Il doppio passo: si conta un passo ogni volta che appoggi lo stesso piede (sinistro-destro = 1).
//   metri → doppi passi     «60 m con un doppio passo di 1,5 m» → 40
//   doppi passi → metri     «80 doppi passi da 1,4 m» → 112 m
//   misura il tuo passo     «40 doppi passi per 60 m: quanto è lungo?» → 1,5 m

import {casuale} from "../motore/caso.js";
import {tastierino} from "../motore/tasti.js";
import {eseguiQuiz} from "../motore/quiz.js";

const m = v => v.toLocaleString("it-IT", {maximumFractionDigits: 2});
const PASSI = [1.4, 1.45, 1.5, 1.55, 1.6, 1.65, 1.7];

const conTasti = (corpo, opz, onInvio) => { corpo.innerHTML = `<div class="tastiera-box"></div>`; tastierino(corpo.querySelector(".tastiera-box"), {...opz, onInvio}); };

const metriPassi = (r) => {
  const p = r.scegli(PASSI), metri = r.scegli([30, 45, 60, 75, 90, 120, 150, 200]), giusti = metri / p;
  return {
    testo: `Il tuo doppio passo è <b>${m(p)} m</b>. Quanti doppi passi devi contare per <b>${metri} m</b>?`,
    disegna: (corpo, rispondi) => conTasti(corpo, {cifre: 3, unita: " doppi passi"}, n => rispondi(Math.abs(n - giusti) <= 1, `${metri} m ÷ ${m(p)} m = ${m(Math.round(giusti * 10) / 10)}: circa <b>${Math.round(giusti)} doppi passi</b>.`)),
  };
};
const passiMetri = (r) => {
  const p = r.scegli(PASSI), n0 = r.scegli([20, 30, 40, 50, 60, 80, 100]), giusti = n0 * p;
  return {
    testo: `Hai contato <b>${n0} doppi passi</b>, e il tuo doppio passo è <b>${m(p)} m</b>. Quanti metri hai fatto?`,
    disegna: (corpo, rispondi) => conTasti(corpo, {cifre: 4, unita: " m"}, n => rispondi(Math.abs(n - giusti) <= 2, `${n0} × ${m(p)} m = <b>${m(giusti)} m</b>.`)),
  };
};
const misuraPasso = (r) => {
  const p = r.scegli(PASSI), metri = r.scegli([60, 90, 100, 120]), n0 = Math.round(metri / p), giusto = Math.round(metri / n0 * 100) / 100;
  return {
    testo: `Per misurare il tuo doppio passo cammini <b>${metri} m</b> e conti <b>${n0} doppi passi</b>. Quanto è lungo il tuo doppio passo, in metri?`,
    disegna: (corpo, rispondi) => conTasti(corpo, {cifre: 3, virgola: true, unita: " m"}, n => rispondi(Math.abs(n - giusto) <= .05, `${metri} m ÷ ${n0} = <b>${m(giusto)} m</b>. Misuralo davvero, su un tratto lungo e in piano: è il tuo «metro» per tutte le uscite.`)),
  };
};

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: r.mescola([metriPassi(r), metriPassi(r), metriPassi(r), passiMetri(r), passiMetri(r), passiMetri(r), misuraPasso(r), misuraPasso(r)]), minimo: 6});
}
