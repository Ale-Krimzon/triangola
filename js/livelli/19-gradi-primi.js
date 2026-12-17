// Lezione 19.2 · Allenamento «Gradi, primi e secondi» (da soli)
import {casuale} from "../motore/caso.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {scelta} from "./19-comune.js";

const dec = (v, n = 4) => v.toLocaleString("it-IT", {minimumFractionDigits: n, maximumFractionDigits: n});
const dms = (g, p, s) => `${g}°${String(p).padStart(2, "0")}'${String(s).padStart(2, "0")}"`;

function aDecimali(r){
  const g = 36 + r.intero(11), p = r.intero(60), s = r.scegli([0, 12, 18, 24, 36, 45]);
  const v = g + p / 60 + s / 3600;
  return scelta(r, `Scrivi <b>${dms(g, p, s)}</b> in gradi con i decimali.`, `${dec(v)}°`,
    [`${dec(g + p / 100 + s / 10000)}°`, `${dec(g + p / 60)}°`, `${dec(g + (p + s) / 60)}°`, `${dec(v + .1)}°`],
    `${g} + ${p} ÷ 60 + ${s} ÷ 3600 = ${g} + ${dec(p / 60)} + ${dec(s / 3600)} = <b>${dec(v)}°</b>.`);
}
function aPrimi(r){
  const g = 6 + r.intero(13), q = r.scegli([.1, .2, .25, .4, .5, .6, .75, .8, .9]), p = Math.round(q * 60);
  return scelta(r, `Scrivi <b>${dec(g + q, 2)}°</b> in gradi e primi.`, `${g}°${String(p).padStart(2, "0")}'`,
    [`${g}°${String(Math.round(q * 100)).padStart(2, "0")}'`, `${g}°${String(Math.round(q * 10)).padStart(2, "0")}'`, `${g + 1}°${String(p).padStart(2, "0")}'`],
    `La parte dopo la virgola per 60: ${dec(q, 2)} × 60 = ${p}'. Quindi <b>${g}°${String(p).padStart(2, "0")}'</b>.`);
}
const quanto = r => scelta(r, "Quanto è lungo, più o meno, un primo di latitudine sul terreno?", "Circa 1,85 km",
  ["Circa 111 km", "Circa 31 m", "Circa 60 km"], "Un grado di latitudine è circa 111 km; un primo è 111 ÷ 60 ≈ <b>1,85 km</b> (il miglio marino). Un secondo è circa 31 m.");

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: r.mescola([aDecimali(r), aDecimali(r), aDecimali(r), aPrimi(r), aPrimi(r), quanto(r)]), minimo: 4});
}
