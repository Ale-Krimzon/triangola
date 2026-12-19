// Dipingere una carta vera a quadretti, con i pennelli dei nostri disegni (bosco, acqua, strade…).
// Lo usano l'allenamento 20 «Dalla carta al disegno» e la pagina #/calibra (per preparare la soluzione).
//
// Un «disegno» di una carta (in js/carte.js, campo «disegni»):
//   { nome, righe: 10, colonne: 10, zona: {x, y, larghezza, altezza} (pixel dell'immagine; se manca, tutta la carta),
//     soluzione: ['...SFF....', 'bBbS?F?a?.', …] }   una stringa per riga, un carattere per quadretto
// I caratteri della soluzione:
//   lettera MAIUSCOLA   il quadretto va dipinto così (per esempio B: il bosco lo copre tutto)
//   lettera minuscola   può essere dipinto così oppure restare vuoto (il bosco ne copre solo una parte);
//                       dipinto con un'altra cosa è un errore
//   .                   deve restare vuoto (non c'è niente da disegnare)
//   ?                   qualsiasi cosa va bene (quadretti dubbi: non contano)
// Le linee hanno la precedenza: se una strada passa nel bosco, il quadretto è strada.

import { zoomPan } from './zoompan.js';

export const PENNELLI = [
  { k: 'B', nome: 'Bosco', icona: '🌲', colore: '#4f9a45' },
  { k: 'A', nome: 'Lago', icona: '💧', colore: '#3d8fd1' },
  { k: 'F', nome: 'Fiume', icona: '〰️', colore: '#1f5fa8' },
  { k: 'S', nome: 'Strada', icona: '🛣️', colore: '#e39a12' },
  { k: 'T', nome: 'Sentiero', icona: '🥾', colore: '#c62828' },
  { k: 'R', nome: 'Rocce', icona: '🪨', colore: '#6d6d6d' },
  { k: 'E', nome: 'Case', icona: '🏠', colore: '#7a4a2e' },
];
export const PENNELLO = Object.fromEntries(PENNELLI.map((p) => [p.k, p]));
const LINEE = 'SFT';

// la zona del reticolo, in pixel dell'immagine
export const zonaDi = (c, d) => d.zona || { x: 0, y: 0, larghezza: c.larghezza, altezza: c.altezza };
export const vuoto = (d) => [...Array(d.righe)].map(() => '.'.repeat(d.colonne));

// Confronto tra la soluzione e il disegno di chi gioca (tutti e due: array di stringhe)
export function confronta(sol, mio) {
  let giusti = 0, contati = 0;
  const celle = [];
  sol.forEach((riga, j) => [...riga].forEach((s, i) => {
    const m = mio[j]?.[i] || '.';
    let esito = null; // null = non conta
    if (s === '?') esito = null;
    else if (s === '.') esito = m === '.';
    else if (s === s.toUpperCase()) esito = m === s;
    else esito = m === '.' ? null : m === s.toUpperCase();
    if (esito != null) { contati++; if (esito) giusti++; }
    celle.push({ i, j, s, m, esito });
  }));
  return { giusti, contati, percento: contati ? Math.round((giusti * 100) / contati) : 100, celle };
}

// perché è sbagliato, in parole
export function perche(e) {
  const atteso = e.s.toUpperCase(), P = PENNELLO[atteso], M = PENNELLO[e.m];
  if (e.s === '.') return `qui non c'è niente da disegnare (o è troppo piccolo per contare), e tu hai messo ${M.nome.toLowerCase()}`;
  if (e.m === '.') return `${P.nome.toLowerCase()}: ${LINEE.includes(atteso) ? 'ci passa' : 'copre tutto il quadretto'}, va dipinto`;
  if (LINEE.includes(atteso) && !LINEE.includes(e.m)) return `ci passa ${atteso === 'T' ? 'un sentiero' : atteso === 'S' ? 'una strada' : 'un fiume'}: le linee vincono su ${M.nome.toLowerCase()}`;
  return `era ${P.nome.toLowerCase()}, non ${M.nome.toLowerCase()}`;
}

// La vista: la carta con il reticolo sopra, i pennelli e i modi Guarda / Dipingi.
//   celle      array di stringhe (si modifica dentro; onCambia avvisa)
//   autore     true: in più «può essere» (minuscole) e «?»
export function pittore(el, c, d, { celle, autore = false, onCambia = () => {} } = {}) {
  const Z = zonaDi(c, d), cw = Z.larghezza / d.colonne, ch = Z.altezza / d.righe;
  let pennello = 'B', modo = 'guarda', puo = false, verifica = null, zoom = 1;
  const tasti = [...PENNELLI.map((p) => `<button class="btn piccolo dp-pennello" data-p="${p.k}" aria-label="Pennello ${p.nome}" style="--c:${p.colore}">${p.icona} ${p.nome}</button>`),
    `<button class="btn piccolo dp-pennello" data-p="." aria-label="Gomma">🧽 Gomma</button>`,
    ...(autore ? [`<button class="btn piccolo dp-pennello" data-p="?" aria-label="Quadretto dubbio, va bene tutto">❓ Va bene tutto</button>`] : [])].join('');
  el.innerHTML = `<div class="schede strumenti centro dp-modi"><button class="btn primario" data-m="guarda">👁️ Guarda</button><button class="btn" data-m="dipingi">✏️ Dipingi</button></div>
    <p class="hint dp-aiuto"></p>
    <div class="carta-reale"><div class="carta-scorri" style="aspect-ratio: ${c.larghezza} / ${c.altezza}"><div class="carta-dentro"><svg viewBox="0 0 ${c.larghezza} ${c.altezza}" class="carta-svg" role="img" aria-label="Carta: ${c.nome}, con il reticolo da dipingere">
      <image href="${c.file}" width="${c.larghezza}" height="${c.altezza}"/><g class="dp-celle"></g><g class="dp-griglia"></g></svg></div></div>
      <p class="carta-fonte hint">🗺️ ${c.nome} · ${c.fonte || ''}</p></div>
    <div class="dp-pennelli">${tasti}</div>
    ${autore ? '<label class="dp-puo"><input type="checkbox" id="dpPuo"> «Può essere»: il quadretto può restare vuoto (la cosa ne copre solo una parte)</label>' : ''}`;
  const $ = (s) => el.querySelector(s), svg = $('svg'), gC = $('.dp-celle'), gG = $('.dp-griglia');
  const scrivi = (i, j, v) => { const r = celle[j]; celle[j] = r.slice(0, i) + v + r.slice(i + 1); };

  const disegna = () => {
    const k = Math.max(c.larghezza, c.altezza) / 500 / zoom;
    let s = '';
    for (let j = 0; j < d.righe; j++) for (let i = 0; i < d.colonne; i++) {
      const v = celle[j][i], x = Z.x + i * cw, y = Z.y + j * ch;
      const P = PENNELLO[v.toUpperCase()];
      if (P) {
        const piccola = v !== v.toUpperCase();
        s += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${P.colore}" fill-opacity="${piccola ? 0.22 : 0.5}" ${piccola ? `stroke="${P.colore}" stroke-width="${2 * k}" stroke-dasharray="${5 * k} ${4 * k}"` : ''}/>`;
        s += `<text x="${x + cw / 2}" y="${y + ch / 2 + 7 * k}" font-size="${Math.min(cw, ch) * 0.38}" text-anchor="middle" opacity="${piccola ? 0.6 : 0.9}">${P.icona}</text>`;
      } else if (v === '?') s += `<text x="${x + cw / 2}" y="${y + ch / 2 + 8 * k}" font-size="${Math.min(cw, ch) * 0.4}" text-anchor="middle" fill="#7b1fa2" font-weight="700">?</text>`;
      const e = verifica?.[j * d.colonne + i];
      if (e && e.esito === false) s += `<rect x="${x + 2 * k}" y="${y + 2 * k}" width="${cw - 4 * k}" height="${ch - 4 * k}" fill="none" stroke="#c62828" stroke-width="${4 * k}"/><text x="${x + cw - 4 * k}" y="${y + 16 * k}" font-size="${14 * k}" text-anchor="end">❌${PENNELLO[e.s.toUpperCase()] ? PENNELLO[e.s.toUpperCase()].icona : ''}</text>`;
      else if (e && e.esito === true) s += `<text x="${x + cw - 4 * k}" y="${y + 16 * k}" font-size="${13 * k}" text-anchor="end" fill="#2e7d32" font-weight="700">✓</text>`;
    }
    gC.innerHTML = s;
    let g = `<rect x="${Z.x}" y="${Z.y}" width="${Z.larghezza}" height="${Z.altezza}" fill="none" stroke="#26241f" stroke-width="${2.2 * k}"/>`;
    for (let i = 1; i < d.colonne; i++) g += `<line x1="${Z.x + i * cw}" y1="${Z.y}" x2="${Z.x + i * cw}" y2="${Z.y + Z.altezza}" stroke="#26241f" stroke-opacity=".55" stroke-width="${1.2 * k}"/>`;
    for (let j = 1; j < d.righe; j++) g += `<line x1="${Z.x}" y1="${Z.y + j * ch}" x2="${Z.x + Z.larghezza}" y2="${Z.y + j * ch}" stroke="#26241f" stroke-opacity=".55" stroke-width="${1.2 * k}"/>`;
    gG.innerHTML = g;
  };

  const aiuto = () => {
    $('.dp-aiuto').innerHTML = modo === 'dipingi'
      ? '✏️ <b>Dipingi</b>: tocca o trascina il dito sui quadretti. Se ripassi un quadretto già dipinto con lo stesso pennello, lo cancelli. Due dita ingrandiscono.'
      : '👁️ <b>Guarda</b>: un dito sposta la carta, due dita (o doppio tocco) ingrandiscono. Poi passa a ✏️ Dipingi.';
    el.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('primario', b.dataset.m === modo));
    el.querySelectorAll('[data-p]').forEach((b) => b.classList.toggle('scelto', b.dataset.p === pennello));
  };
  el.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { modo = b.dataset.m; aiuto(); }));
  el.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { pennello = b.dataset.p; aiuto(); if (modo === 'guarda') { modo = 'dipingi'; aiuto(); } }));
  if (autore) $('#dpPuo').onchange = (e) => { puo = e.target.checked; };

  const box = $('.carta-scorri');
  const zp = zoomPan(box, $('.carta-dentro'), {
    lasciaUnDito: () => modo === 'dipingi',
    onCambia: (s) => { if (Math.abs(s - zoom) > 0.01) { zoom = s; disegna(); } },
  });
  // i tasti + − ⤢ fuori dalla carta, così non coprono i quadretti in alto a sinistra
  $('.dp-aiuto').after(box.querySelector('.zp-tasti'));
  // dipingere: con un dito, in modo Dipingi
  const cella = (e) => {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const i = Math.floor((p.x - Z.x) / cw), j = Math.floor((p.y - Z.y) / ch);
    return i >= 0 && j >= 0 && i < d.colonne && j < d.righe ? { i, j } : null;
  };
  let tratto = null; // {valore, fatte:Set}
  const passa = (e) => {
    const q = cella(e);
    if (!q || !tratto) return;
    const chiave = `${q.i},${q.j}`;
    if (tratto.fatte.has(chiave)) return;
    tratto.fatte.add(chiave);
    if (tratto.valore == null) {
      // il primo quadretto decide: se era già così, questo tratto cancella
      const voluto = pennello === '.' || pennello === '?' ? pennello : puo ? pennello.toLowerCase() : pennello;
      tratto.valore = celle[q.j][q.i] === voluto ? '.' : voluto;
    }
    scrivi(q.i, q.j, tratto.valore);
    verifica = null;
    disegna();
    onCambia(celle);
  };
  box.addEventListener('pointerdown', (e) => {
    if (modo !== 'dipingi' || e.target.closest('.zp-tasti') || zp.pizzico) return;
    tratto = { valore: null, fatte: new Set() };
    passa(e);
  });
  box.addEventListener('pointermove', (e) => { if (tratto && !zp.pizzico) passa(e); else if (zp.pizzico) tratto = null; });
  const fine = () => { tratto = null; };
  box.addEventListener('pointerup', fine);
  box.addEventListener('pointercancel', fine);

  aiuto();
  disegna();
  return {
    // mostra ✓ e ❌ sui quadretti (null per toglierli)
    mostra(esito) { verifica = esito ? esito.celle : null; disegna(); },
    blocca() { modo = 'guarda'; aiuto(); el.querySelectorAll('.dp-modi button, .dp-pennelli button').forEach((b) => (b.disabled = true)); },
  };
}
