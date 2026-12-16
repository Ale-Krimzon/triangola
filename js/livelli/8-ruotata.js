// Sezione 8 · Missione «Dove sono? Freccia ruotata» (in coppia): posizione sconosciuta e griglia ruotata.
import {missioneCampo} from "./campo-missione.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "8.m2", ruotata: true, densita: .2, nascosta: true, titolo: "Dove sono? Freccia ruotata",
  istruzioniNav: "Non sai dove si trova l'esploratore! Fatti dire gli azimut dei punti alti, traccia le rette con angolo sulla griglia = <b>reciproco + X</b>, segna 🧒 dove si incrociano e guidalo alla bandiera 🚩.",
  istruzioniEsp: "Il navigatore non sa dove sei. Rileva gli azimut dei punti di riferimento alti e diglieli con precisione. Poi segui le sue indicazioni fino alla bandiera."});
