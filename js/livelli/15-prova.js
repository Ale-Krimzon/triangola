// Sezione 15 · Prova finale «Dove sono sul sentiero?» (in coppia): un solo azimut e il sentiero,
// con la freccia del nord ruotata e la declinazione. Si supera con un errore sotto i 35 m.
import {doveSono} from "./15-dove.js";
export const avvia = (el, api) => doveSono(el, api, {prefisso: "15.p", tipo: "retta", ruotata: true, declinazione: true, prova: {errore: 35}, titolo: "Prova finale",
  istruzioniNav: "L'esploratore è sul sentiero. Con <b>un solo azimut</b> trova dove: correggi la declinazione, fai il reciproco, aggiungi X e traccia la retta. Dove incrocia il sentiero, segna 🧒. Per la prova serve un errore sotto i 35 m.",
  istruzioniEsp: "Sei fermo su un sentiero. Scegli un punto alto ben di lato rispetto al sentiero, leggi l'<b>azimut</b> con precisione e dillo al navigatore."});
