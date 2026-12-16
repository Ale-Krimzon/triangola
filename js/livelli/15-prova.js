// Sezione 15 · Prova finale «Il traguardo nascosto» (in coppia): il traguardo è piccolo e si vede
// solo da 15 m; bisogna arrivarci entro 12 m. Andando dritti da lontano, con qualche grado di errore,
// si passa accanto senza vederlo. La tecnica è il PUNTO D'ATTACCO: un punto grande e facile vicino
// al traguardo (qui un punto di riferimento basso), da cui fare l'ultimo tratto corto.
import {missioneCampo} from "./campo-missione.js";
import {CELLA, dist, urtoIn, cammina, azimutTra} from "../motore/campo.js";
export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "15.p", ruotata: true, densita: .12, passi: true, prova: {tratti: 6}, titolo: "Prova finale",
  arrivo: "Traguardo trovato",
  prepara: (campo, r) => {
    const b = campo.punti.find(p => !p.alto);
    if (!b) return false;
    for (let k = 0; k < 40; k++){
      const a = r() * Math.PI * 2, d = 70 + r() * 60, q = {x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d};
      if (q.x < 60 || q.y < 60 || q.x > 940 || q.y > 940) continue;
      if ([[0, 0], [15, 0], [-15, 0], [0, 15], [0, -15]].some(([dx, dy]) => urtoIn(campo, {x: q.x + dx, y: q.y + dy}))) continue;
      if (dist(q, campo.partenza) < 500) continue;
      // dal punto d'attacco al traguardo si va dritti
      if (cammina(campo, b, azimutTra(campo, b, q), dist(b, q)).urto) continue;
      campo.bandiera = q;
      return true;
    }
    return false;
  },
  esploratore: {raggio: 12, bandieraVista: 15, errore: 3, bandieraIcona: "🏮"},
  istruzioniNav: "Il traguardo 🚩 è una piccola lanterna 🏮: si vede solo da 15 m e bisogna arrivarci entro 12 m, in <b>6 tratti al massimo</b>. La bussola dell'esploratore sbaglia di qualche grado. Non mirare al traguardo da lontano: porta prima l'esploratore a un <b>punto d'attacco</b> grande e facile lì vicino, poi fai l'ultimo tratto corto.",
  istruzioniEsp: "Il traguardo è una piccola lanterna 🏮 che si vede solo da vicino. Segui il navigatore e conta bene i doppi passi."});
