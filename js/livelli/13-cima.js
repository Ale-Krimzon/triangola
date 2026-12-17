// Sezione 13 · Missione «In cima!» (in coppia): la bandiera è sulla cima della collina più alta.
// Il navigatore la trova sulla carta leggendo le curve di livello (curve chiuse, quota che sale) e
// guida l'esploratore, che ha l'altimetro: arrivato in cima, la quota smette di salire.
import {missioneCampo} from "./campo-missione.js";
import {quota} from "../motore/rilievo.js";
import {urtoIn, dist} from "../motore/campo.js";

export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "13.m2", ruotata: true, densita: .1, passi: true, rilievo: true, titolo: "In cima!",
  arrivo: "Cima raggiunta",
  prepara: campo => {
    const c = campo.rilievo.colline.slice().sort((a, b) => b.h - a.h)[0];
    // la cima vera: il punto più alto vicino al centro della collina
    let best = {x: c.x, y: c.y}, z = quota(campo.rilievo, best);
    for (let k = 0; k < 400; k++){
      const p = {x: c.x + (k % 20 - 10) * 8, y: c.y + (Math.floor(k / 20) - 10) * 8}, q = quota(campo.rilievo, p);
      if (q > z){ z = q; best = p; }
    }
    if (best.x < 80 || best.y < 80 || best.x > 920 || best.y > 920 || urtoIn(campo, best, 20)) return false;
    if (dist(best, campo.partenza) < 450 || z - quota(campo.rilievo, campo.partenza) < 60) return false;
    campo.bandiera = best;
    return true;
  },
  esploratore: {altimetro: true, salita: true, bandieraIcona: "⛳"},
  istruzioniNav: "La bandiera ⛳ è sulla <b>cima</b> più alta del campo: trovala dalle curve di livello (curve chiuse una dentro l'altra, con la quota che sale) e guida l'esploratore fin lassù. In salita conta qualche doppio passo in più.",
  istruzioniEsp: "Segui il navigatore fino in cima e tieni d'occhio l'altimetro: dove la quota smette di salire, sei vicino alla cima. Conta i doppi passi."});
