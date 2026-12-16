// Sezione 8 · Prova finale «Dove sono? Errore sotto i 35 m» (da soli): griglia ruotata, soglie strette.
import {rette} from "./8-rette.js";
export const avvia = (el, api) => rette(el, api, {ruotata: true, soglie: [15, 25, 35], titolo: "Prova finale"});
