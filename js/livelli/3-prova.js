// Sezione 3 · Prova finale «Cinque rilevamenti precisi» (da soli):
// errore medio fino a 3° e nessun rilevamento sbagliato di più di 8°.
import {rilievi} from "./3-rilievi.js";
export const avvia = (el, api) => rilievi(el, api, {quanti: 5, soglie: [1.5, 2.5, 3], maxSingolo: 8, etichetta: "Prova"});
