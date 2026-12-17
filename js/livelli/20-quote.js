// Sezione 20 · Allenamento «Le quote vere» (da soli): quote e dislivelli dai punti di una carta vera.
import { casuale } from '../motore/caso.js';
import { eseguiQuiz, domandaScelta } from '../motore/quiz.js';
import { vistaCarta } from '../motore/cartareale.js';
import { cartaPronta, num } from './20-comune.js';

const conQuota = (c) => (c.punti || []).filter((p) => Number.isFinite(p.quota));
const adatta = (c) => conQuota(c).length >= 3;

// la carta con i punti numerati, dentro la domanda
const conCarta = (c, punti, q) => ({
  testo: q.testo,
  disegna(corpo, rispondi) {
    corpo.innerHTML = `<div class="carta-box"></div><div class="scelte-box"></div>`;
    vistaCarta(corpo.querySelector('.carta-box'), c, { segni: punti.map((p, i) => ({ ...p, testo: String(i + 1) })) });
    q.disegna(corpo.querySelector('.scelte-box'), rispondi);
  },
});

function piuAlto(r, c) {
  const tre = r.mescola(conQuota(c)).slice(0, 3);
  if (new Set(tre.map((p) => p.quota)).size < 3) return null;
  const top = tre.reduce((a, b) => (b.quota > a.quota ? b : a));
  return conCarta(c, tre, domandaScelta(r, {
    testo: 'Guarda le curve di livello e le quote scritte sulla carta: quale dei tre punti numerati è il <b>più alto</b>?',
    opzioni: tre.map((p, i) => ({ t: `${i + 1} · ${p.nome}`, ok: p === top })),
    spiega: `Il più alto è <b>${top.nome}</b>, a ${num(top.quota)} m. ${tre.filter((p) => p !== top).map((p) => `${p.nome}: ${num(p.quota)} m`).join(' · ')}.`,
  }));
}
function dislivello(r, c) {
  const [a, b] = r.mescola(conQuota(c)).slice(0, 2);
  const d = Math.abs(b.quota - a.quota);
  if (d < 20) return null;
  const sale = b.quota > a.quota;
  const giusta = `${sale ? 'Sale' : 'Scende'} di circa ${num(d)} m`;
  const opz = [giusta, `${sale ? 'Scende' : 'Sale'} di circa ${num(d)} m`, `${sale ? 'Sale' : 'Scende'} di circa ${num(d * 2)} m`, `${sale ? 'Sale' : 'Scende'} di circa ${num(Math.max(10, d / 2))} m`];
  return conCarta(c, [a, b], domandaScelta(r, {
    testo: `Vai da <b>1 · ${a.nome}</b> a <b>2 · ${b.nome}</b>. Leggi le quote sulla carta: quanto sali o scendi, in tutto?`,
    opzioni: [...new Set(opz)].map((t) => ({ t, ok: t === giusta })),
    spiega: `${a.nome} è a ${num(a.quota)} m, ${b.nome} a ${num(b.quota)} m: ${sale ? 'sali' : 'scendi'} di <b>${num(d)} m</b> (senza contare le salite e discese in mezzo).`,
  }));
}

export async function avvia(el, api) {
  const c = await cartaPronta(el, adatta, { cosa: 'questo allenamento' });
  if (!c) return;
  const r = casuale();
  const d = [];
  for (let k = 0; d.length < 4 && k < 40; k++) {
    const q = (k % 2 ? dislivello : piuAlto)(r, c);
    if (q) d.push(q);
  }
  eseguiQuiz(el, api, { domande: d, minimo: Math.max(1, d.length - 1) });
}
