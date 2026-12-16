// Sezione 10 · Missione completa (in coppia): tutto insieme.
// Il navigatore non sa da dove parte l'esploratore (triangolazione), la freccia del nord è ruotata,
// la carta ha una scala scritta (il goniometro misura in centimetri) e l'esploratore conta i doppi passi.
//   10.m1 breve        10.m2 lunga, più ostacoli        10.p lunga, entro 30 minuti, al massimo 2 urti
import {missioneCampo} from "./campo-missione.js";

const NAV = "Non sai dove si trova l'esploratore: fatti dire gli azimut dei punti alti e trova dov'è con il <b>reciproco</b> (sezione 8). Poi guidalo alla bandiera 🚩 con azimut e distanze. La carta ha una <b>scala</b>: il goniometro ti dà i centimetri, tu trasformali in metri.";
const ESP = "Il navigatore non sa dove sei. Rileva gli azimut dei punti alti e diglieli, poi segui le sue indicazioni fino alla bandiera. Lui ti dà i metri: tu trasformali in <b>doppi passi</b>.";

export const missione = (el, api, opz) => missioneCampo(el, api, {ruotata: true, nascosta: true, passi: true, scala: true, istruzioniNav: NAV, istruzioniEsp: ESP, ...opz});

export const avvia = (el, api) => missione(el, api, {prefisso: "10.m1", densita: .18, titolo: "Missione completa breve"});
