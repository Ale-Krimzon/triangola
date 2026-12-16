// Sezione 8 · Missione «Dove sono? (nord in alto)» (in coppia): il navigatore non sa da dove parte l'esploratore.
import {missioneCampo} from "./campo-missione.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "8.m1", ruotata: false, densita: .14, nascosta: true, titolo: "Dove sono? Nord in alto",
  istruzioniNav: "Non sai dove si trova l'esploratore! Fatti dire gli azimut dei punti di riferimento alti (campanile, torre…), traccia da ognuno la retta con il <b>reciproco</b> e segna 🧒 dove si incrociano. Poi guidalo alla bandiera 🚩.",
  istruzioniEsp: "Il navigatore non sa dove sei. Rileva con la bussola gli azimut dei punti di riferimento alti che vedi e diglieli. Poi segui le sue indicazioni fino alla bandiera."});
