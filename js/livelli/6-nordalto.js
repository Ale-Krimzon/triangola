// Sezione 6 · Missione «Il nord in alto» (in coppia): la carta ha il nord in alto.
import {missioneCampo} from "./campo-missione.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "6.m1", ruotata: false, densita: .14, titolo: "Il nord in alto",
  istruzioniNav: "Guida l'esploratore dalla partenza 🔵 alla bandiera 🚩. Misura con il goniometro angolo e distanza di ogni tratto e dettali: «azimut 045, 300 metri». Gli ostacoli non si attraversano: se lui sbatte, segna dove si è fermato e riparti da lì.",
  istruzioniEsp: "Il navigatore ti detta azimut e distanza di ogni tratto. Se sbatti contro un ostacolo, digli quanti metri hai fatto."});
