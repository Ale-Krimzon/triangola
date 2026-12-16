// Sezione 6 · Prova finale (in coppia): freccia ruotata, al massimo 4 tratti e 1 urto.
import {missioneCampo} from "./campo-missione.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "6.p", ruotata: true, densita: .18, prova: {tratti: 4, urti: 1}, titolo: "Prova finale",
  istruzioniNav: "Porta l'esploratore alla bandiera 🚩 in <b>4 tratti al massimo</b>, con <b>1 urto al massimo</b>. Pensa bene il percorso prima di dettare, e non dimenticare X!",
  istruzioniEsp: "Il navigatore ti detta azimut e distanza: al massimo 4 tratti e 1 urto. Gira la ghiera con precisione!"});
