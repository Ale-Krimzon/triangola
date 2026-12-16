// Sezione 15 · Missione «La strada breve non è la più sicura» (in coppia): la linea dritta passa sopra
// un pendio troppo ripido (curve di livello fittissime, non colorato sulla carta). La strada sicura è più
// lunga ma si fa senza rischi: si conta il successo senza urti, non la strada più corta.
import {missioneCampo} from "./campo-missione.js";
import {ripidiOk} from "./13-prova.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "15.m1", ruotata: false, densita: .05, rilievo: {ripida: true}, titolo: "La strada breve non è la più sicura",
  prepara: campo => ripidiOk(campo, 8, 24),
  esploratore: {altimetro: true},
  istruzioniNav: "Guida l'esploratore alla bandiera 🚩. La linea dritta è la più corta, ma guarda le curve di livello: dove sono fittissime c'è un pendio troppo ripido. Scegli una strada più lunga ma <b>sicura</b>: qui conta arrivare senza urti.",
  istruzioniEsp: "Segui le indicazioni del navigatore. Se ti trovi davanti un pendio troppo ripido, ti fermi: diglielo."});
