// Sezione 14 · Prova finale «Mai sopra il 30%» (in coppia): freccia ruotata, colline ripide;
// nessun tratto sopra il 30% (al massimo 1 «urto»), in 7 tratti.
import {missioneCampo} from "./campo-missione.js";
import {drittoRipido, percorribile} from "./14-passaggio.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "14.p", ruotata: true, densita: .06, rilievo: {ripida: true, soglia: 99}, prova: {tratti: 7, urti: 1}, titolo: "Prova finale",
  prepara: campo => drittoRipido(campo, 30) && percorribile(campo, 30),
  esploratore: {altimetro: true, pendenzaMax: 30},
  istruzioniNav: "Guida l'esploratore alla bandiera 🚩 in <b>7 tratti al massimo</b>, senza passare su pendii più ripidi del <b>30%</b> (al massimo un errore). Con le curve ogni 10 m, il 30% vuol dire curve più vicine di circa 33 m.",
  istruzioniEsp: "Segui il navigatore. Dopo ogni tratto vedi la pendenza più ripida che hai incontrato: sopra il 30% conta come un urto."});
