// Sezione 10 · Prova finale «Missione completa entro 30 minuti» (in coppia): missione lunga,
// entro 30 minuti e con al massimo 2 urti.
import {missione} from "./10-missione.js";
export const avvia = (el, api) => missione(el, api, {prefisso: "10.p", densita: .22, lontana: 11, prova: {urti: 2, minuti: 30}, titolo: "Prova finale"});
