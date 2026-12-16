// Sezione 7 · Missione «Partenza nota, percorso tra gli ostacoli» (in coppia): si cammina a doppi passi.
import {missioneCampo} from "./campo-missione.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "7.m1", ruotata: true, densita: .26, passi: true, titolo: "Percorso tra gli ostacoli",
  istruzioniNav: "Guida l'esploratore alla bandiera 🚩 tra molti ostacoli. Per ogni tratto detta l'azimut (angolo − X) e la distanza <b>in metri</b>: sarà lui a trasformarli in doppi passi.",
  istruzioniEsp: "Il navigatore ti detta azimut e metri. Tu trasformi i metri in doppi passi con la lunghezza del tuo passo, e cammini."});
