// Sezione 18 · Missione «Mira di lato verso il sentiero» (in coppia): il navigatore sa dove parte
// l'esploratore e deve portarlo a un bivio 🪧 sul sentiero, nella nebbia, con una bussola che sbaglia
// di qualche grado. Mirando dritto al bivio si arriva sul sentiero un po' a destra o un po' a sinistra
// e non si sa da che parte girare; mirando APPOSTA da una parte, si sa.
import {missioneCampo} from "./campo-missione.js";
import {scenaLinea} from "./18-corrimano.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "18.m2", ruotata: false, densita: .1, passi: false, titolo: "Mira di lato",
  prepara: scenaLinea({tipo: "sentiero", distanza: [380, 520], segni: 0}), arrivo: "Bivio raggiunto",
  esploratore: {nebbia: 60, errore: 6, raggio: 25, bandieraVista: 28, bandieraIcona: "🪧"},
  istruzioniNav: "Porta l'esploratore al bivio 🪧 sul sentiero. C'è nebbia e la sua bussola sbaglia di qualche grado: se miri dritto al bivio, arriverà sul sentiero un po' più in là o un po' più in qua, senza sapere da che parte girare. <b>Mira apposta da una parte</b> (10–15°): quando trova il sentiero, saprai che il bivio è dall'altra.",
  istruzioniEsp: "C'è nebbia. Segui le indicazioni del navigatore: quando arrivi sul sentiero ti fermi lì. Diglielo, poi seguilo nella direzione che ti dice fino al bivio 🪧."});
