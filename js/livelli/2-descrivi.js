// Sezione 2 · Missione «Descrivi il paesaggio, con la bussola» (in coppia)
// È la prova della sezione 1, ma nel panorama non c'è il nastro con le lettere:
// l'esploratore deve usare la bussola per dire dove sono gli oggetti.
// Il gioco vero e proprio sta in 1-descrivi.js.

import {descrivi} from "./1-descrivi.js";

export const avvia = (el, api) => descrivi(el, api, {prefisso: "2.m2", conBussola: true, etichetta: "Missione"});
