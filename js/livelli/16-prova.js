// Sezione 16 · Prova finale «Uscita a più tappe» (in coppia): quattro tappe, freccia ruotata,
// tabella di marcia da preparare e al massimo 2 urti.
import {tabella} from "./16-tabella.js";
export const avvia = (el, api) => tabella(el, api, {prefisso: "16.p", n: 4, ruotata: true, prova: {urti: 2}, titolo: "Prova finale"});
