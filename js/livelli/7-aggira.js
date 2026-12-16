// Sezione 7 · Missione «Aggirare l'ostacolo» (in coppia): la linea dritta passa in mezzo a un lago.
import {missioneCampo} from "./campo-missione.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "7.m2", ruotata: true, densita: .08, passi: true, aggira: true, titolo: "Aggirare l'ostacolo",
  istruzioniNav: "Misura e detta all'esploratore <b>un solo tratto dritto</b>: azimut e metri dalla partenza 🔵 alla bandiera 🚩. In mezzo c'è un lago: sarà lui ad aggirarlo, senza il tuo aiuto.",
  istruzioniEsp: "Il navigatore ti dà azimut e metri dritti fino alla bandiera, ma in mezzo c'è un lago. Aggiralo con il <b>metodo dei 90°</b>: quando sbatti, gira di 90° a destra e cammina finché lo superi (conta i passi!); riprendi l'azimut e supera il lago; poi gira di 90° a sinistra e rifai gli stessi passi. Infine finisci la distanza che mancava."});
