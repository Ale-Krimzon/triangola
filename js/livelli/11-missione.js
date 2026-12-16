// Sezione 11 · Missione «Alla bandiera con la declinazione» (in coppia): nord in alto, ma la bussola
// segna il nord magnetico, spostato di D gradi. Il navigatore deve correggere ogni azimut.
import {missioneCampo} from "./campo-missione.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "11.m1", ruotata: false, declinazione: true, densita: .16, titolo: "Alla bandiera con la declinazione",
  istruzioniNav: "Guida l'esploratore alla bandiera 🚩. Attento: la sua bussola segna il <b>nord magnetico</b>. Guarda la declinazione scritta sotto la carta e correggi ogni azimut prima di dettarlo: est si toglie, ovest si aggiunge.",
  istruzioniEsp: "Segui le indicazioni del navigatore fino alla bandiera. La tua bussola segna il nord magnetico: è il navigatore che deve correggere la declinazione."});
