// =====================================================================================
// IL MESSAGGIO RADIO della missione speciale: dove è il rifugio, in forma di indovinello topografico
// =====================================================================================
// Arriva sul telefono dell'esploratore quando ha resistito abbastanza turni. Lui lo legge al navigatore,
// che lo risolve sulla carta e lo guida al rifugio.
// Ogni tipo di messaggio restituisce {testo, rifugio}: il testo da leggere e il punto giusto.
//
// Per ora c'è un tipo solo. TODO: altri tipi, per esempio
//   - due rette: «dal campanile lo vedi a 045°, dalla torre a 310°» (triangolazione);
//   - il quadretto: «è nel quadretto D7, sulla riva del lago»;
//   - le quote, se il campo ha il rilievo.
// =====================================================================================
import { dist, vettore, urtoIn } from '../js/motore/campo.js';

// «il campanile» → «dal campanile», «la torre» → «dalla torre», «l'antenna» → «dall'antenna»
const da = (nome) => nome.replace(/^il /, 'dal ').replace(/^la /, 'dalla ').replace(/^l'/, "dall'");
const tre = (g) => String(Math.round(((g % 360) + 360) % 360)).padStart(3, '0');

// «Il rifugio è a 300 m dal campanile, azimut 120°»: azimut e distanza da un punto di riferimento
function daUnPunto(campo, r, esp) {
  for (let k = 0; k < 300; k++) {
    const p = r.scegli(campo.punti);
    const az = 10 * r.intero(36), m = 150 + 50 * r.intero(6);
    const v = vettore(az + campo.X), rif = { x: p.x + v.x * m, y: p.y + v.y * m };
    if (rif.x < 60 || rif.y < 60 || rif.x > 940 || rif.y > 940 || urtoIn(campo, rif, 25)) continue;
    if (dist(rif, esp) < 250) continue; // non troppo vicino a dove è adesso l'esploratore
    return { rifugio: rif, testo: `Il rifugio si trova a <b>${m} m</b> <b>${da(p.nome)}</b>, rilevamento <b>${tre(az)}°</b>.` };
  }
  return null;
}

// esp: dove è l'esploratore quando arriva il messaggio
export function messaggioRadio(campo, r, esp) {
  const m = daUnPunto(campo, r, esp);
  if (m) return m;
  // ripiego (non dovrebbe servire): il centro del campo
  return { rifugio: { x: 500, y: 500 }, testo: 'Il rifugio si trova al centro del settore.' };
}
