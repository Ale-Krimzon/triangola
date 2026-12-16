// La carta a quadretti della sezione 5 «Il reticolo».
//
// Colonne con le lettere (A, B, C… da ovest a est), righe con i numeri
// (1, 2, 3… dal basso verso l'alto, cioè da sud a nord), come sulle carte topografiche:
// «prima entri in casa (la lettera), poi sali le scale (il numero)».
// Una cella si indica con {c, r}: c = colonna (0 = A), r = riga (0 = la riga 1, in basso).
//
//   creaCarta(r, {colonne, righe, luoghi, senza})  r = generatore (motore/caso.js), senza = icone di luoghi da non usare
//                              → {colonne, righe, celle[c][r] = tipo, luoghi[], passabile(c, r), luogoIn(c, r)}
//   cartaSvg(carta, opzioni)   → stringa SVG (vedi sotto)
//   nomeCella(c, r) / leggiCella("C3")
//   percorso(carta, da, a)     → la strada più corta (lista di celle), o null
//   direzioneTra(da, a)        → gradi (0 = nord) se la direzione è una delle 8 della rosa, altrimenti null
//   tastiera(el, {colonne, righe, onScelta})   → tasti per dire una coordinata: lettera + numero

import {DIREZIONI, perGradi} from "./direzioni.js";

export const LETTERE = "ABCDEFGHIJ";
export const nomeCella = (c, r) => LETTERE[c] + (r + 1);
export function leggiCella(testo){
  const m = String(testo).trim().toUpperCase().match(/^([A-J])\s*(\d{1,2})$/);
  return m ? {c: LETTERE.indexOf(m[1]), r: Number(m[2]) - 1} : null;
}
export const stessa = (a, b) => a.c === b.c && a.r === b.r;

// Tipi di terreno
export const TERRENO = {
  prato: {nome: "prato", colore: "#eef5e0", passa: true},
  bosco: {nome: "bosco", colore: "#cfe6c2", passa: true},
  lago: {nome: "lago", colore: "#a9d6f0", passa: false},
  fiume: {nome: "fiume", colore: "#a9d6f0", passa: false},
  ponte: {nome: "ponte", colore: "#a9d6f0", passa: true},
  roccia: {nome: "parete di roccia", colore: "#d8d1c4", passa: false},
};

export const LUOGHI = [
  {icona: "⛪", nome: "la chiesa"}, {icona: "🏠", nome: "il rifugio"}, {icona: "⛲", nome: "la fontana"},
  {icona: "🏰", nome: "il castello"}, {icona: "🗼", nome: "la torre"}, {icona: "⛺", nome: "il campo"},
  {icona: "🏡", nome: "la cascina"}, {icona: "🌳", nome: "la grande quercia"}, {icona: "🐄", nome: "il pascolo"},
  {icona: "🪨", nome: "il masso"},
];

export const PASSI = {N: {c: 0, r: 1}, E: {c: 1, r: 0}, S: {c: 0, r: -1}, O: {c: -1, r: 0}};

export function creaCarta(r, {colonne = 8, righe = 8, luoghi = 6, senza = []} = {}){
  const C = colonne, R = righe;
  for (let tentativo = 0; tentativo < 200; tentativo++){
    const celle = Array.from({length: C}, () => Array(R).fill("prato"));
    const dentro = (c, rr) => c >= 0 && rr >= 0 && c < C && rr < R;
    const riservate = new Set();   // le due celle ai capi di ogni ponte: niente lago né roccia
    const libere = (anche = false) => { const l = []; for (let c = 0; c < C; c++) for (let rr = 0; rr < R; rr++) if (celle[c][rr] === "prato" && (anche || !riservate.has(`${c},${rr}`))) l.push({c, r: rr}); return l; };

    // fiume, da un lato all'altro, con qualche curva
    const verticale = r() < .5;
    let x = 2 + r.intero((verticale ? C : R) - 4);
    const singole = [];
    for (let t = (verticale ? R : C) - 1; t >= 0; t--){
      const metti = v => verticale ? (celle[v][t] = "fiume") : (celle[t][v] = "fiume");
      metti(x);
      let curva = false;
      if (t > 0 && r() < .3){
        const nx = Math.min((verticale ? C : R) - 2, Math.max(1, x + (r() < .5 ? -1 : 1)));
        if (nx !== x){ metti(nx); x = nx; curva = true; }
      }
      if (!curva && t > 0 && t < (verticale ? R : C) - 1) singole.push(verticale ? {c: x, r: t} : {c: t, r: x});
    }
    // due ponti, lontani tra loro
    const ponti = r.mescola(singole);
    if (ponti.length < 2) continue;
    const p1 = ponti[0], p2 = ponti.find(p => Math.abs((verticale ? p.r - p1.r : p.c - p1.c)) >= 3);
    if (!p2) continue;
    celle[p1.c][p1.r] = "ponte"; celle[p2.c][p2.r] = "ponte";
    // ai due capi di ogni ponte ci deve essere terreno libero, così si vede che il ponte si attraversa
    for (const p of [p1, p2]) for (const d of [-1, 1]){
      const q = verticale ? {c: p.c + d, r: p.r} : {c: p.c, r: p.r + d};
      riservate.add(`${q.c},${q.r}`);
    }
    // lago di 3 celle
    let l = r.scegli(libere()); const lago = [l]; celle[l.c][l.r] = "lago";
    for (let k = 0; k < 2; k++){
      const vicini = lago.flatMap(q => Object.values(PASSI).map(d => ({c: q.c + d.c, r: q.r + d.r}))).filter(q => dentro(q.c, q.r) && celle[q.c][q.r] === "prato" && !riservate.has(`${q.c},${q.r}`));
      if (!vicini.length) break;
      l = r.scegli(vicini); lago.push(l); celle[l.c][l.r] = "lago";
    }
    // pareti di roccia e boschi
    for (let k = 0; k < 2; k++){ const q = r.scegli(libere()); celle[q.c][q.r] = "roccia"; }
    for (let k = 0; k < 6; k++){ const q = r.scegli(libere(true)); celle[q.c][q.r] = "bosco"; }

    // tutte le celle percorribili devono essere collegate
    const passabile = (c, rr) => dentro(c, rr) && TERRENO[celle[c][rr]].passa;
    const tutte = []; for (let c = 0; c < C; c++) for (let rr = 0; rr < R; rr++) if (passabile(c, rr)) tutte.push({c, r: rr});
    const visti = new Set([`${tutte[0].c},${tutte[0].r}`]), coda = [tutte[0]];
    while (coda.length){
      const q = coda.shift();
      for (const d of Object.values(PASSI)){
        const n = {c: q.c + d.c, r: q.r + d.r}, k = `${n.c},${n.r}`;
        if (passabile(n.c, n.r) && !visti.has(k)){ visti.add(k); coda.push(n); }
      }
    }
    if (visti.size !== tutte.length) continue;

    // luoghi su celle di prato, non attaccati tra loro
    const posti = [];
    for (const q of r.mescola(libere(true))){
      if (posti.length >= luoghi) break;
      if (posti.every(p => Math.abs(p.c - q.c) + Math.abs(p.r - q.r) >= 2)) posti.push(q);
    }
    if (posti.length < luoghi) continue;
    const nomi = r.mescola(LUOGHI.filter(l => !senza.includes(l.icona)));
    const luoghiCarta = posti.map((q, i) => ({id: i, ...nomi[i], c: q.c, r: q.r}));
    return {
      colonne: C, righe: R, celle, luoghi: luoghiCarta,
      dentro, passabile,
      tipo: (c, rr) => celle[c][rr],
      luogoIn: (c, rr) => luoghiCarta.find(q => q.c === c && q.r === rr) || null,
    };
  }
  throw new Error("Carta non generata");
}

// Strada più corta tra due celle (passi a N, E, S, O), evitando acqua e roccia
export function percorso(carta, da, a){
  const k = q => `${q.c},${q.r}`;
  const prima = new Map([[k(da), null]]), coda = [da];
  while (coda.length){
    const q = coda.shift();
    if (stessa(q, a)){
      const strada = [q];
      let p = prima.get(k(q));
      while (p){ strada.unshift(p); p = prima.get(k(p)); }
      return strada;
    }
    for (const d of Object.values(PASSI)){
      const n = {c: q.c + d.c, r: q.r + d.r};
      if (carta.passabile(n.c, n.r) && !prima.has(k(n))){ prima.set(k(n), q); coda.push(n); }
    }
  }
  return null;
}

// Direzione da una cella all'altra: solo se è una delle 8 (stessa riga, stessa colonna o diagonale)
export function direzioneTra(da, a){
  const dx = a.c - da.c, dy = a.r - da.r;
  if (!dx && !dy) return null;
  if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return null;
  const g = Math.round(Math.atan2(dx, dy) * 180 / Math.PI);
  return (g + 360) % 360;
}
// Direzione approssimata (la più vicina delle 8), per i suggerimenti
export function direzioneVerso(da, a){
  const g = Math.atan2(a.c - da.c, a.r - da.r) * 180 / Math.PI;
  return perGradi(Math.round(((g + 360) % 360) / 45) * 45 % 360);
}

const S = 44, M = 26;   // lato della cella e margine per le etichette

// opzioni:
//   etichette   true: lettere e numeri sui bordi (default true)
//   luoghi      true: disegna i luoghi (default true); oppure un elenco di id da mostrare
//   toccabile   true: ogni cella ha data-c e data-r
//   evidenzia   [{c, r, colore}]   celle colorate
//   segni       [{c, r, testo, grande}]   emoji o lettere sopra le celle
//   linea       [{c, r}, …]   un percorso disegnato
export function cartaSvg(carta, {etichette = true, luoghi = true, toccabile = false, evidenzia = [], segni = [], linea = null} = {}){
  const C = carta.colonne, R = carta.righe, W = M * 2 + C * S, H = M * 2 + R * S;
  const X = c => M + c * S, Y = r => M + (R - 1 - r) * S;
  let s = `<svg viewBox="0 0 ${W} ${H}" class="reticolo-svg" role="img" aria-label="Carta con il reticolo">`;
  s += `<rect x="${M}" y="${M}" width="${C * S}" height="${R * S}" fill="#eef5e0"/>`;
  for (let c = 0; c < C; c++) for (let r = 0; r < R; r++){
    const t = carta.celle[c][r], x = X(c), y = Y(r);
    if (t !== "prato") s += `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${TERRENO[t].colore}"/>`;
    if (t === "bosco") s += `<text x="${x + 12}" y="${y + 19}" font-size="13">🌲</text><text x="${x + 27}" y="${y + 36}" font-size="13">🌲</text>`;
    if (t === "roccia") s += `<polygon points="${x + 6},${y + S - 8} ${x + 17},${y + 10} ${x + 25},${y + 22} ${x + 31},${y + 14} ${x + S - 6},${y + S - 8}" fill="#9b9283" stroke="#6e665a" stroke-width="1"/>`;
    if (t === "lago" || t === "fiume") s += `<path d="M${x + 8} ${y + 18}q5 -4 10 0t10 0M${x + 14} ${y + 30}q5 -4 10 0t10 0" fill="none" stroke="#6fb1d8" stroke-width="1.5"/>`;
  }
  // ponti: una passerella marrone nel verso giusto (attraversa il fiume)
  for (let c = 0; c < C; c++) for (let r = 0; r < R; r++) if (carta.celle[c][r] === "ponte"){
    const orizzontale = carta.dentro(c - 1, r) && carta.dentro(c + 1, r) && carta.celle[c - 1][r] !== "fiume" && carta.celle[c + 1][r] !== "fiume";
    const x = X(c), y = Y(r);
    s += orizzontale ? `<rect x="${x - 2}" y="${y + 13}" width="${S + 4}" height="18" fill="#a9773f" stroke="#6b4a26"/>` : `<rect x="${x + 13}" y="${y - 2}" width="18" height="${S + 4}" fill="#a9773f" stroke="#6b4a26"/>`;
  }
  for (const e of evidenzia) s += `<rect x="${X(e.c) + 1.5}" y="${Y(e.r) + 1.5}" width="${S - 3}" height="${S - 3}" rx="4" fill="${e.colore || "#ffb300"}" fill-opacity=".35" stroke="${e.colore || "#ffb300"}" stroke-width="3"/>`;
  // reticolo
  for (let c = 0; c <= C; c++) s += `<line x1="${X(c)}" y1="${M}" x2="${X(c)}" y2="${M + R * S}" stroke="#26241f" stroke-opacity=".45" stroke-width="1"/>`;
  for (let r = 0; r <= R; r++) s += `<line x1="${M}" y1="${M + r * S}" x2="${M + C * S}" y2="${M + r * S}" stroke="#26241f" stroke-opacity=".45" stroke-width="1"/>`;
  s += `<rect x="${M}" y="${M}" width="${C * S}" height="${R * S}" fill="none" stroke="#26241f" stroke-width="1.5"/>`;
  if (etichette){
    for (let c = 0; c < C; c++){
      s += `<text x="${X(c) + S / 2}" y="${M - 8}" text-anchor="middle" font-size="13" font-weight="700" fill="#26241f">${LETTERE[c]}</text>`;
      s += `<text x="${X(c) + S / 2}" y="${H - 8}" text-anchor="middle" font-size="13" font-weight="700" fill="#26241f">${LETTERE[c]}</text>`;
    }
    for (let r = 0; r < R; r++){
      s += `<text x="${M / 2}" y="${Y(r) + S / 2 + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="#26241f">${r + 1}</text>`;
      s += `<text x="${W - M / 2}" y="${Y(r) + S / 2 + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="#26241f">${r + 1}</text>`;
    }
  }
  // nord in alto
  s += `<g transform="translate(${W - 12} 12)"><polygon points="0,-9 5,4 0,1 -5,4" fill="#c62828"/></g>`;
  if (linea && linea.length > 1) s += `<polyline points="${linea.map(q => `${X(q.c) + S / 2},${Y(q.r) + S / 2}`).join(" ")}" fill="none" stroke="#c9581f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 7"/>`;
  if (luoghi) for (const q of carta.luoghi){
    if (Array.isArray(luoghi) && !luoghi.includes(q.id)) continue;
    s += `<text x="${X(q.c) + S / 2}" y="${Y(q.r) + S / 2 + 9}" text-anchor="middle" font-size="25">${q.icona}</text>`;
  }
  for (const g of segni) s += `<text x="${X(g.c) + S / 2}" y="${Y(g.r) + S / 2 + (g.grande ? 10 : 7)}" text-anchor="middle" font-size="${g.grande ? 28 : 20}" font-weight="700" fill="${g.colore || "#26241f"}">${g.testo}</text>`;
  if (toccabile) for (let c = 0; c < C; c++) for (let r = 0; r < R; r++) s += `<rect class="cella" data-c="${c}" data-r="${r}" x="${X(c)}" y="${Y(r)}" width="${S}" height="${S}" fill="transparent"><title>${nomeCella(c, r)}</title></rect>`;
  return s + `</svg>`;
}

// Collega i tocchi sulle celle di un SVG disegnato con toccabile: true
export function suTocco(el, fn){
  el.addEventListener("click", e => {
    const t = e.target.closest && e.target.closest(".cella");
    if (t) fn({c: Number(t.dataset.c), r: Number(t.dataset.r)});
  });
}

// Tasti per dire una coordinata: prima la lettera, poi il numero
export function tastiera(el, {colonne = 8, righe = 8, onScelta}){
  let lettera = null;
  el.innerHTML = `<div class="tastiera">
      <div class="tasti-riga">${[...LETTERE.slice(0, colonne)].map(l => `<button class="btn tasto" data-l="${l}">${l}</button>`).join("")}</div>
      <div class="tasti-riga">${Array.from({length: righe}, (_, i) => `<button class="btn tasto" data-n="${i + 1}" disabled>${i + 1}</button>`).join("")}</div>
    </div>`;
  el.querySelectorAll("[data-l]").forEach(b => b.onclick = () => {
    lettera = b.dataset.l;
    el.querySelectorAll("[data-l]").forEach(x => x.classList.toggle("scelto", x === b));
    el.querySelectorAll("[data-n]").forEach(x => x.disabled = false);
  });
  el.querySelectorAll("[data-n]").forEach(b => b.onclick = () => {
    if (!lettera) return;
    const nome = lettera + b.dataset.n;
    lettera = null;
    el.querySelectorAll("[data-l]").forEach(x => x.classList.remove("scelto"));
    el.querySelectorAll("[data-n]").forEach(x => x.disabled = true);
    onScelta(leggiCella(nome), nome);
  });
  return {blocca(v){ el.querySelectorAll("button").forEach(b => b.disabled = v || (b.dataset.n && !lettera)); }};
}

export const siglaDi = g => DIREZIONI.find(d => d.gradi === g).sigla;
