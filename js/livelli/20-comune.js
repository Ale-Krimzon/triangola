// Pezzi comuni ai livelli della sezione 20 «Dal disegno alla carta reale».
import { generatore, casuale } from '../motore/caso.js';
import { carteCon, nessunaCarta, preparaCarta } from '../motore/cartareale.js';

export const ICONE = { cima: '⛰️', paese: '🏘️', chiesa: '⛪', rifugio: '🏠', sorgente: '💧', incrocio: '✚', altro: '📍' };
export const icona = (p) => ICONE[p.tipo] || ICONE.altro;
export const num = (v) => Math.round(v).toLocaleString('it-IT');

// Sceglie una carta adatta (a caso, o dal codice partita nei giochi in coppia) e la prepara.
// Se non ce n'è nessuna, mostra «in attesa della carta» e restituisce null.
export async function cartaPronta(el, adatta, { codice = null, cosa } = {}) {
  const lista = carteCon(adatta);
  if (!lista.length) {
    el.innerHTML = nessunaCarta(cosa);
    return null;
  }
  const r = codice ? generatore(`carta-${codice}`) : casuale();
  const c = r.scegli(lista);
  await preparaCarta(el, c);
  return c;
}

// Un disegno «come nel gioco» di alcuni punti della carta vera: stesse posizioni, niente dettagli
export function disegnoPunti(c, punti, { stella = null } = {}) {
  const xs = punti.map((p) => p.x), ys = punti.map((p) => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const L = Math.max(x1 - x0, y1 - y0, 1), W = 300, m = 40;
  const X = (x) => m + ((x - x0) / L) * (W - 2 * m), Y = (y) => m + ((y - y0) / L) * (W - 2 * m);
  let s = `<svg viewBox="0 0 ${W} ${W}" class="cartina-svg" role="img" aria-label="Disegno dei punti"><rect x="2" y="2" width="${W - 4}" height="${W - 4}" rx="8" fill="#f6f1e3" stroke="#26241f" stroke-width="2"/>`;
  for (const p of punti) {
    const st = p === stella;
    s += `<text x="${X(p.x)}" y="${Y(p.y) + 8}" font-size="${st ? 30 : 22}" text-anchor="middle">${st ? '⭐' : icona(p)}</text>`;
    if (!st) s += `<text x="${X(p.x)}" y="${Y(p.y) + 26}" font-size="11" text-anchor="middle" fill="#26241f">${p.nome}</text>`;
  }
  return s + `<text x="${W - 10}" y="26" font-size="16" font-weight="700" text-anchor="end">N ↑</text></svg>`;
}
