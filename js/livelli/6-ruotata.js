// Sezione 6 · Missione «La freccia ruotata» (in coppia): la griglia della carta è ruotata rispetto al nord.
import {missioneCampo} from "./campo-missione.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "6.m2", ruotata: true, densita: .18, titolo: "La freccia ruotata",
  istruzioniNav: "Guida l'esploratore dalla partenza 🔵 alla bandiera 🚩. Prima leggi X, la freccia del nord sul goniometro. Per ogni tratto misura l'angolo sulla griglia e detta l'azimut = angolo − X, con la distanza.",
  istruzioniEsp: "Il navigatore ti detta azimut e distanza di ogni tratto. Se sbatti contro un ostacolo, digli quanti metri hai fatto."});
