// =====================================================================================
// I LUPI della missione speciale «Sopravvivi!»
// =====================================================================================
// I lupi esistono SOLO sul telefono dell'esploratore: è lui che li muove, un turno per ogni tratto.
// Il navigatore non li vede: li conosce solo da quello che l'esploratore gli dice a voce.
// Si comportano come ostacoli che si muovono: non attraversano laghi, rocce, rovi (cammina si ferma).
//
// Tutte le posizioni sono in metri: {x, y}, x verso est e y verso nord (0…1000).
// =====================================================================================
import { cammina, dist, azimutTra, urtoIn } from '../js/motore/campo.js';

export const VEDI = 100; // entro quanti metri l'esploratore vede un lupo
export const SENTI = 250; // entro quanti metri lo sente ululare (solo la direzione)
export const FIUTO = 300; // entro quanti metri il lupo sente l'esploratore e lo insegue
export const PRESA = 20; // a meno di quanti metri il lupo ti prende
export const PASSO_CACCIA = 50; // metri a turno quando insegue
export const PASSO_GIRO = 30; // metri a turno quando gira per conto suo

const DIREZIONI = ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ovest', 'ovest', 'nord-ovest'];
export const direzione8 = (az) => DIREZIONI[Math.round(az / 45) % 8];

// un punto libero (lontano dagli ostacoli) ad almeno «lontano» metri da «da»
export function puntoLibero(campo, r, da, lontano) {
  for (let k = 0; k < 500; k++) {
    const p = { x: 50 + r.intero(900), y: 50 + r.intero(900) };
    if (!urtoIn(campo, p, 20) && dist(p, da) > lontano) return p;
  }
  return { x: 500, y: 500 };
}

// I lupi all'inizio: lontani dalla partenza
export function creaLupi(campo, r, quanti) {
  return [...Array(quanti)].map((_, i) => ({ nome: `Lupo ${i + 1}`, icona: '🐺', pos: puntoLibero(campo, r, campo.partenza, 400) }));
}

// Un passo del lupo verso un punto: se sbatte contro un ostacolo prova ad aggirarlo (±60°, ±120°)
function vaiVerso(campo, lupo, meta, metri) {
  const az = azimutTra(campo, lupo.pos, meta);
  for (const scarto of [0, 60, -60, 120, -120]) {
    const ris = cammina(campo, lupo.pos, az + scarto, Math.min(metri, dist(lupo.pos, meta)));
    if (ris.fatti > metri / 3 || !ris.urto) return ris.pos;
  }
  return lupo.pos;
}

// Il turno dei lupi.
//   esp:   dove è l'esploratore adesso;  prima: dove era prima del tratto (per capire dove sta andando)
//   r:     il generatore dei numeri casuali della partita
// La strategia del branco:
//   - chi sente l'esploratore (entro FIUTO) lo insegue: il primo lupo gli va dritto addosso,
//     gli altri gli TAGLIANO LA STRADA: puntano dove l'esploratore arriverà se continua così;
//   - chi non lo sente gira per conto suo.
// TODO (idee): un lupo che fa la guardia a un posto; lupi più veloci quando sono vicini; un lupo che si stanca.
export function muoviLupi(lupi, campo, esp, prima, r) {
  const avanti = { x: esp.x + (esp.x - prima.x), y: esp.y + (esp.y - prima.y) }; // dove sarà tra un tratto
  let cacciatori = 0;
  for (const lupo of lupi) {
    if (dist(lupo.pos, esp) <= FIUTO) {
      const meta = cacciatori === 0 ? esp : avanti;
      cacciatori++;
      lupo.pos = vaiVerso(campo, lupo, meta, PASSO_CACCIA);
      lupo.caccia = true;
    } else {
      lupo.pos = cammina(campo, lupo.pos, r.intero(360), PASSO_GIRO).pos;
      lupo.caccia = false;
    }
  }
}

// distanza di p dal segmento a→b
const dalSegmento = (p, a, b) => {
  const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L));
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
};

// L'esploratore è stato preso? Se nel tratto da→a è passato vicino a un lupo, o se un lupo gli è arrivato addosso.
// Restituisce il lupo, oppure null.
export function preso(lupi, da, a) {
  return lupi.find((l) => dalSegmento(l.pos, da, a) < PRESA || dist(l.pos, a) < PRESA) || null;
}

// Cosa vede e sente l'esploratore da pos:
//   visti:   [{lupo, metri (a occhio, arrotondati a 10), verso (nord, sud-est…)}]
//   sentiti: ['sud-ovest', …] solo la direzione
export function avvistamenti(lupi, campo, pos) {
  const visti = [], sentiti = [];
  for (const lupo of lupi) {
    const d = dist(lupo.pos, pos), az = azimutTra(campo, pos, lupo.pos);
    if (d <= VEDI) visti.push({ lupo, metri: Math.max(10, Math.round(d / 10) * 10), verso: direzione8(az) });
    else if (d <= SENTI) sentiti.push(direzione8(az));
  }
  return { visti, sentiti };
}

// I lupi visti, come oggetti del paesaggio dell'esploratore (si leggono con la bussola)
export const nelPaesaggio = (lupi, campo, pos) =>
  lupi.filter((l) => dist(l.pos, pos) <= VEDI).map((l, i) => ({ id: `lupo${i}`, icona: '🐺', nome: l.nome, gradi: azimutTra(campo, pos, l.pos), distanza: 25 + dist(l.pos, pos) * 0.6 }));
