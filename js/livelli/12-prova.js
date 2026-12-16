// Sezione 12 · Prova finale «Una catena di bivi» (in coppia): quattro bivi con freccia ruotata e
// declinazione; si può sbagliare al massimo un bivio.
import {bivi} from "./12-bivio.js";
export const avvia = (el, api) => bivi(el, api, {prefisso: "12.p", n: 4, prova: true, titolo: "Prova finale",
  opz: () => ({n: 4, ruotata: true, declinazione: true})});
