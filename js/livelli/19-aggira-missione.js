// Lezione 19.7 · Missione «Il lago in mezzo» (in coppia): un lago proprio sulla linea dritta tra partenza e
// bandiera. Il navigatore lo vede sulla carta e guida l'esploratore ad aggirarlo, con il triangolo dei 60° o con
// i 90°, poi a ritrovare la linea fino alla bandiera.
import {missioneCampo} from "./campo-missione.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "19.7.m1", ruotata: true, densita: .1, aggira: true, passi: true, titolo: "Il lago in mezzo",
  istruzioniNav: "Un lago è proprio sulla linea dritta tra l'esploratore e la bandiera 🚩. Guidalo ad aggirarlo: con il <b>triangolo dei 60°</b> (azimut + 60° per d metri, poi azimut − 60° per gli stessi d metri) o con i 90°. Poi di nuovo sulla linea, fino alla bandiera.",
  istruzioniEsp: "Segui il navigatore e conta i doppi passi: per aggirare il lago, ogni tratto deve essere lungo proprio quanto ti dice."});
