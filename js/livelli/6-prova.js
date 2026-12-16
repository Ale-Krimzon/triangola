// Sezione 6 · Prova finale (in coppia): freccia ruotata, circa 30% del campo occupato da ostacoli,
// nessuna linea dritta libera (servono 2 o 3 tratti), al massimo 5 tratti e 1 urto.
import {missioneCampo} from "./campo-missione.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "6.p", ruotata: true, densita: .3, tratti: [2, 3], prova: {tratti: 5, urti: 1}, titolo: "Prova finale",
  istruzioniNav: "Porta l'esploratore alla bandiera 🚩 in <b>5 tratti al massimo</b>, con <b>1 urto al massimo</b>. Il campo è pieno di ostacoli: pensa bene il percorso prima di dettare, e non dimenticare X!",
  istruzioniEsp: "Il navigatore ti detta azimut e distanza: al massimo 5 tratti e 1 urto. Gira la ghiera con precisione!"});
