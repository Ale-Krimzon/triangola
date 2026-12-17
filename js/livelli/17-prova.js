// Sezione 17 · Prova finale «Uscita a più tappe» (in coppia): quattro tappe, freccia ruotata,
// tabella di marcia da preparare e al massimo 2 urti.
import {tabella} from "./17-tabella.js";
export const avvia = (el, api) => tabella(el, api, {prefisso: "17.p", n: 4, ruotata: true, prova: {urti: 2}, titolo: "Prova finale"});
