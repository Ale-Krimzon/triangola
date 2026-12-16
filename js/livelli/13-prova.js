// Sezione 13 · Prova finale «Missione con il rilievo» (in coppia): sul campo ci sono pendii troppo
// ripidi per passare. Sulla carta NON sono colorati: si capiscono dalle curve di livello fitte.
// La linea dritta tra partenza e bandiera ci passa sopra: bisogna girarci attorno.
// Al massimo 6 tratti e 1 urto.
import {missioneCampo} from "./campo-missione.js";
import {cammina, azimutTra, dist} from "../motore/campo.js";

export const ripidiOk = (campo, min = 6, max = 22) => {
  let n = 0;
  for (const col of campo.griglia) for (const g of col) if (g && g.tipo === "ripido") n++;
  if (n < min || n > max) return false;
  const dritto = cammina(campo, campo.partenza, azimutTra(campo, campo.partenza, campo.bandiera), dist(campo.partenza, campo.bandiera));
  return dritto.urto === "ripido";
};

export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "13.p", ruotata: true, densita: .05, passi: true, rilievo: {ripida: true}, prova: {tratti: 6, urti: 1}, titolo: "Prova finale",
  prepara: campo => ripidiOk(campo),
  esploratore: {altimetro: true, salita: true},
  istruzioniNav: "Guida l'esploratore alla bandiera 🚩 in <b>6 tratti al massimo</b> e con <b>1 urto al massimo</b>. Attento: dove le curve di livello sono <b>fittissime</b> il pendio è troppo ripido e non si passa, anche se sulla carta non è colorato. Giraci attorno, e ricorda che in salita il passo si accorcia.",
  istruzioniEsp: "Segui le indicazioni del navigatore, conta i doppi passi e tieni d'occhio l'altimetro. Se davanti c'è un pendio troppo ripido, ti fermi: diglielo."});
