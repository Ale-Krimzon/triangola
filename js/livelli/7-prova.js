// Sezione 7 · Prova finale (in coppia): a doppi passi, al massimo 4 tratti e nessun urto.
import {missioneCampo} from "./campo-missione.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "7.p", ruotata: true, densita: .16, passi: true, prova: {tratti: 4, urti: 0}, titolo: "Prova finale",
  istruzioniNav: "Porta l'esploratore alla bandiera 🚩 in <b>4 tratti al massimo</b> e <b>senza urti</b>. Detta azimut e metri: lui conterà i doppi passi.",
  istruzioniEsp: "Il navigatore ti detta azimut e metri: trasformali in doppi passi. Al massimo 4 tratti e nessun urto!"});
