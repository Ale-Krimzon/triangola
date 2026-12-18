// Lezione 19.6 · Missione «Dal GPS alla bandiera» (in coppia)
// Il navigatore vede la bandiera sulla carta con il reticolato UTM, ma non sa dove sia l'esploratore. L'esploratore
// ha un GPS (sbaglia di qualche metro, come quelli veri): legge le sue coordinate e le detta; il navigatore lo
// segna sulla carta e gli dà azimut e metri. Il GPS si può rileggere quando si vuole, per correggere la strada.
import {missioneCampo} from "./campo-missione.js";

export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "19.6.m1", ruotata: false, densita: .16, utm: true, gps: true, titolo: "Dal GPS alla bandiera",
  cartaNav: {partenza: false},
  istruzioniNav: "Vedi la bandiera 🚩, ma <b>non sai dove sia l'esploratore</b>. Fatti dettare le coordinate del suo GPS, trovale sul reticolato (una riga ogni 100 m; i numeri blu ai bordi sono scritti una riga sì e una no) e segnalo con «🧒 Segna l'esploratore». Poi goniometro da lui alla bandiera: azimut e metri. Se si ferma o non trova la bandiera, fatti dare una nuova lettura del GPS.",
  istruzioniEsp: "Premi <b>📡 GPS</b> e detta le coordinate al navigatore: prima la E (Est), poi la N (Nord). Lui ti trova sulla carta e ti dice azimut e metri. Quando vuoi controllare dove sei, rileggi il GPS."});
