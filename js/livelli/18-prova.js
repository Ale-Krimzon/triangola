// Sezione 18 · Prova finale «Ritrova il sentiero e arriva al rifugio» (in coppia): l'esploratore si è
// perso nella nebbia, la bussola sbaglia di qualche grado. Bisogna trovare il sentiero (corrimano),
// capire dove si è dai segni che si vedono lì e seguirlo fino al rifugio 🏠. Al massimo 8 tratti e 2 urti.
import {missioneCampo} from "./campo-missione.js";
import {scenaLinea} from "./18-corrimano.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "18.p", ruotata: true, densita: .14, nascosta: true, prova: {tratti: 8, urti: 2}, titolo: "Prova finale",
  prepara: scenaLinea({tipo: "sentiero"}), arrivo: "Rifugio raggiunto",
  esploratore: {nebbia: 70, errore: 5, raggio: 30, bandieraVista: 45, bandieraIcona: "🏠"},
  istruzioniNav: campo => `L'esploratore si è perso nella nebbia, <b>a ${campo.lato}</b> del sentiero (rispetto al nord vero: la freccia del nord è ruotata!). Mandalo verso il sentiero, fatti dire cosa vede quando lo trova e guidalo lungo il sentiero fino al rifugio 🏠. Al massimo <b>8 tratti</b> e <b>2 urti</b>.`,
  istruzioniEsp: "Ti sei perso nella nebbia. Fermati, ascolta il navigatore: trova il sentiero, racconta cosa vedi e seguilo fino al rifugio 🏠."});
