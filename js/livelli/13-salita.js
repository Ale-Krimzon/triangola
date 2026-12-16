// Sezione 13 · Missione «Marcia in salita» (in coppia): il campo ha colline e curve di livello.
// L'esploratore conta i doppi passi e ha l'altimetro: in salita il passo si accorcia, quindi servono
// più doppi passi di quelli calcolati in piano. Il navigatore legge sulle curve dove si sale.
import {missioneCampo} from "./campo-missione.js";
import {quota} from "../motore/rilievo.js";

export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "13.m1", ruotata: false, densita: .12, passi: true, rilievo: true, titolo: "Marcia in salita",
  prepara: campo => Math.abs(quota(campo.rilievo, campo.bandiera) - quota(campo.rilievo, campo.partenza)) >= 50,
  esploratore: {altimetro: true, salita: true},
  istruzioniNav: "Guida l'esploratore alla bandiera 🚩. Sulla carta ci sono le <b>curve di livello</b> (ogni 10 m): guarda dove il percorso sale. In salita il suo passo si accorcia: digli di contare qualche doppio passo in più (anche un quinto in più, se è ripido).",
  istruzioniEsp: "Segui le indicazioni del navigatore e conta i <b>doppi passi</b>. Guarda l'altimetro: se sali, il passo si accorcia e arrivi meno lontano. Dillo al navigatore!"});
