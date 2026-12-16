// Sezione 11 · Prova finale «Carta, bussola e declinazione» (in coppia): freccia ruotata (X) e
// declinazione (D) insieme; alla bandiera in al massimo 5 tratti e 1 urto.
import {missioneCampo} from "./campo-missione.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "11.p", ruotata: true, declinazione: true, densita: .18, prova: {tratti: 5, urti: 1}, titolo: "Prova finale",
  istruzioniNav: "Guida l'esploratore alla bandiera 🚩 in <b>5 tratti al massimo</b>, con <b>1 urto al massimo</b>. Ogni angolo sulla griglia va corretto due volte: prima togli X (la freccia del nord), poi la declinazione (est si toglie, ovest si aggiunge).",
  istruzioniEsp: "Segui le indicazioni del navigatore: al massimo 5 tratti e 1 urto. Gira la ghiera con precisione!"});
