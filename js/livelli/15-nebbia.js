// Sezione 15 · Missione «Nebbia» (in coppia): l'esploratore vede solo entro 60 m (niente punti alti
// lontani, niente punto di mira) e la bussola sbaglia di qualche grado. Meglio tratti brevi tra punti
// sicuri, contando i doppi passi.
import {missioneCampo} from "./campo-missione.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "15.m2", ruotata: true, densita: .16, passi: true, titolo: "Nebbia",
  esploratore: {nebbia: 60, errore: 4},
  istruzioniNav: "C'è nebbia: l'esploratore vede solo a pochi metri e la sua bussola sbaglia di qualche grado a ogni tratto. Spezza il percorso in <b>tratti brevi</b>, da un punto sicuro all'altro, e dopo ogni tratto fatti dire cosa vede.",
  istruzioniEsp: "Nebbia! Vedi solo a pochi metri. Conta bene i doppi passi e dopo ogni tratto racconta al navigatore cosa vedi intorno."});
