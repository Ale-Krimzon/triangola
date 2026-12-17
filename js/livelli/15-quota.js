// Sezione 15 · Missione «Quota e curve di livello» (in coppia): l'esploratore è su un sentiero che sale
// e ha l'altimetro. Il navigatore cerca sulla carta dove il sentiero attraversa quella quota.
import {doveSono} from "./15-dove.js";
export const avvia = (el, api) => doveSono(el, api, {prefisso: "15.m2", tipo: "quota", titolo: "Quota e curve di livello",
  istruzioniNav: "L'esploratore è sul sentiero che sale verso la cima. Fatti dire la <b>quota dell'altimetro</b>: segui le curve di livello (ogni 10 m, ogni 50 m con la quota scritta) e trova dove il sentiero è a quella quota. Segnalo con 🧒.",
  istruzioniEsp: "Sei fermo su un sentiero in salita. Leggi l'<b>altimetro</b> e dillo al navigatore."});
