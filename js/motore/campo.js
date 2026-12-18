// Il campo delle missioni (sezioni 6, 7 e 8): un terreno di 1 km × 1 km diviso in
// quadretti da 100 m, con ostacoli (lago, rocce, rovi), punti di riferimento, la
// partenza dell'esploratore e la bandiera da raggiungere.
//
// Le coordinate sono in METRI sulla carta: x verso destra, y verso l'alto.
// Il reticolo della carta può essere RUOTATO rispetto al nord vero: la freccia del nord
// è a X gradi sul goniometro (0° = lato alto della griglia, senso orario). Quindi:
//   angolo sulla griglia = azimut + X        azimut = angolo sulla griglia − X
//
//   creaCampo(r, opzioni)       → campo
//   cammina(campo, da, azimut, metri) → {pos, fatti, urto}
//   azimutTra(campo, a, b)      → azimut vero da a verso b
//   visibili(campo, pos)        → che cosa vede l'esploratore (ostacoli solo entro VISTA = 100 m)
//   davanti(campo, pos, azimut) → che cosa c'è davanti, a parole (proprio davanti, vicino, più avanti, libero)
//   strada(campo, a, b)         → lunghezza della strada più corta che evita gli ostacoli
//   campoSvg(campo, opzioni)    → la carta del navigatore (1 unità = 1 metro)

import {norm} from "./direzioni.js";
import {creaRilievo, quota, pendenza, isoipseSvg} from "./rilievo.js";

export const CELLA = 100, N = 10, LATO = CELLA * N;
export const LETTERE = "ABCDEFGHIJ";

export const OSTACOLI = {
  lago: {nome: "un lago", icona: "🌊", colore: "#a9d6f0", bordo: "#1f78c8"},
  roccia: {nome: "una parete di roccia", icona: "🪨", colore: "#d8d1c4", bordo: "#8f8677"},
  rovi: {nome: "un bosco di rovi", icona: "🌿", colore: "#b9d9a6", bordo: "#5c9a4a"},
  // un pendio troppo ripido (sezioni 13–17): sulla carta NON è colorato, si capisce dalle curve di livello fitte
  ripido: {nome: "un pendio troppo ripido", icona: "⛰️", colore: "#d9c3a0", bordo: "#8a6a3a", nascosto: true},
};
// Linee lunghe sulla carta (sezioni 14–17): sentieri e torrenti. campo.linee = [{tipo, punti, nome}]
export const LINEE = {
  sentiero: {nome: "il sentiero", su: "sul sentiero", icona: "🥾", colore: "#8a5a2b", colorePano: "#cdb084"},
  torrente: {nome: "il torrente", su: "al torrente", icona: "🏞️", colore: "#1f78c8", colorePano: "#7fbfe6"},
};
export const ALTI = [
  {icona: "⛪", nome: "il campanile"}, {icona: "🗼", nome: "la torre"}, {icona: "📡", nome: "l'antenna"},
  {icona: "🏰", nome: "il castello"}, {icona: "🏭", nome: "la ciminiera"},
];
export const BASSI = [
  {icona: "⛲", nome: "la fontana"}, {icona: "🛖", nome: "la capanna"}, {icona: "🌳", nome: "la grande quercia"},
];

export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const vettore = g => ({x: Math.sin(g * Math.PI / 180), y: Math.cos(g * Math.PI / 180)});
export const angoloGriglia = (a, b) => norm(Math.atan2(b.x - a.x, b.y - a.y) * 180 / Math.PI);
export const azimutTra = (campo, a, b) => norm(angoloGriglia(a, b) - campo.X);
export const centro = (c, r) => ({x: c * CELLA + CELLA / 2, y: r * CELLA + CELLA / 2});
export const nomeCella = p => LETTERE[Math.floor(p.x / CELLA)] + (Math.floor(p.y / CELLA) + 1);

// opzioni:
//   ruotata    true: la griglia è ruotata rispetto al nord (X da 10° a 350°), false: nord in alto
//   densita    quanta parte del campo è occupata da ostacoli (0.12 – 0.3)
//   minimo     distanza minima tra partenza e bandiera, in quadretti (somma di colonne e righe)
//   bassi      quanti punti di riferimento bassi, oltre ai 3 alti
//   declinazione  true: c'è una declinazione magnetica D (da 5° a 12°, est o ovest; nel gioco più grande
//                 che in Italia, apposta). La bussola indica il nord magnetico: azimut magnetico = azimut − D
//   rilievo    true o {ripida, soglia}: colline e curve di livello; i quadretti dove il pendio supera
//              «soglia» (metri di salita per metro) diventano ostacoli «ripido», non colorati sulla carta
export function creaCampo(r, {ruotata = true, densita = .22, minimo = 8, bassi = 1, declinazione = false, rilievo = false} = {}){
  const X = ruotata ? 10 + 5 * r.intero(69) : 0;
  const D = declinazione ? [-1, 1][r.intero(2)] * (5 + r.intero(8)) : 0;
  for (let tentativo = 0; tentativo < 400; tentativo++){
    const griglia = Array.from({length: N}, () => Array(N).fill(null));
    // tre punti alti in tre angoli diversi (buoni per triangolare), più quelli bassi
    const angoli = r.mescola([[0, 2, 0, 2], [7, 9, 0, 2], [0, 2, 7, 9], [7, 9, 7, 9]]);
    const alti = r.mescola(ALTI).slice(0, 3), bassiScelti = r.mescola(BASSI).slice(0, bassi);
    const punti = [];
    alti.forEach((p, i) => {
      const [c0, c1, r0, r1] = angoli[i];
      const c = c0 + r.intero(c1 - c0 + 1), rr = r0 + r.intero(r1 - r0 + 1);
      griglia[c][rr] = {tipo: "punto"};
      punti.push({id: `p${i}`, ...p, alto: true, c, r: rr, ...centro(c, rr)});
    });
    bassiScelti.forEach((p, i) => {
      let c, rr;
      do { c = 2 + r.intero(6); rr = 2 + r.intero(6); } while (griglia[c][rr]);
      griglia[c][rr] = {tipo: "punto"};
      punti.push({id: `b${i}`, ...p, alto: false, c, r: rr, ...centro(c, rr)});
    });
    // ostacoli a macchie
    const tipi = Object.keys(OSTACOLI), obiettivo = Math.round(N * N * densita);
    let pieni = 0, macchia = 0, guardia = 0;
    while (pieni < obiettivo && guardia++ < 3000){
      const sx = r.intero(N), sy = r.intero(N);
      if (griglia[sx][sy]) continue;
      const tipo = r.scegli(tipi), quante = 1 + r.intero(4), celle = [[sx, sy]];
      griglia[sx][sy] = {tipo, macchia}; pieni++;
      for (let k = 1; k < quante; k++){
        const [bx, by] = r.scegli(celle), [dx, dy] = r.scegli([[1, 0], [-1, 0], [0, 1], [0, -1]]);
        const nx = bx + dx, ny = by + dy;
        if (nx < 0 || ny < 0 || nx >= N || ny >= N || griglia[nx][ny]) continue;
        griglia[nx][ny] = {tipo, macchia}; celle.push([nx, ny]); pieni++;
      }
      macchia++;
    }
    let ril = null;
    if (rilievo){
      const o = rilievo === true ? {} : rilievo;
      ril = creaRilievo(r, {ripida: !!o.ripida});
      const soglia = o.soglia ?? 1;   // 100% = 45°: lì non si passa
      if (o.ripida) for (let c = 0; c < N; c++) for (let rr = 0; rr < N; rr++){
        if (griglia[c][rr]) continue;
        let max = 0;
        for (const [i, j] of [[.2, .2], [.5, .2], [.8, .2], [.2, .5], [.5, .5], [.8, .5], [.2, .8], [.5, .8], [.8, .8]]) max = Math.max(max, pendenza(ril, {x: (c + i) * CELLA, y: (rr + j) * CELLA}));
        if (max > soglia) griglia[c][rr] = {tipo: "ripido", macchia: 998};
      }
    }
    const libere = [];
    for (let c = 0; c < N; c++) for (let rr = 0; rr < N; rr++) if (!griglia[c][rr]) libere.push({c, r: rr});
    const p = r.scegli(libere);
    const lontane = libere.filter(q => Math.abs(q.c - p.c) + Math.abs(q.r - p.r) >= minimo);
    if (!lontane.length) continue;
    const b = r.scegli(lontane);
    if (!raggiungibile(griglia, p, b)) continue;
    const scosta = v => v + r() * 40 - 20;
    const cp = centro(p.c, p.r), cb = centro(b.c, b.r);
    return {X, D, griglia, punti, rilievo: ril, linee: [], partenza: {x: scosta(cp.x), y: scosta(cp.y)}, bandiera: {x: scosta(cb.x), y: scosta(cb.y)}};
  }
  throw new Error("Campo non generato");
}

function raggiungibile(griglia, a, b){
  const visti = new Set([`${a.c},${a.r}`]), coda = [a];
  while (coda.length){
    const q = coda.shift();
    if (q.c === b.c && q.r === b.r) return true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){
      const n = {c: q.c + dx, r: q.r + dy}, k = `${n.c},${n.r}`;
      if (n.c < 0 || n.r < 0 || n.c >= N || n.r >= N || visti.has(k)) continue;
      const g = griglia[n.c][n.r];
      if (g && g.tipo !== "punto") continue;
      visti.add(k); coda.push(n);
    }
  }
  return false;
}

// Che cosa c'è nel punto p (in metri)? Il bordo, un ostacolo, oppure null.
// I margini di macchie dello stesso ostacolo si uniscono: non si passa tra due celle di lago.
export function urtoIn(campo, p, M = 4){
  if (p.x < M || p.y < M || p.x > LATO - M || p.y > LATO - M) return "bordo";
  const c = Math.floor(p.x / CELLA), r = Math.floor(p.y / CELLA);
  const g = campo.griglia[c] && campo.griglia[c][r];
  if (!g || g.tipo === "punto") return null;
  const stessa = (dx, dy) => { const n = campo.griglia[c + dx] && campo.griglia[c + dx][r + dy]; return !!n && n.macchia === g.macchia; };
  const lx = p.x - c * CELLA, ly = p.y - r * CELLA;
  const mS = stessa(-1, 0) ? 0 : M, mD = stessa(1, 0) ? 0 : M, mB = stessa(0, -1) ? 0 : M, mA = stessa(0, 1) ? 0 : M;
  return lx >= mS && lx <= CELLA - mD && ly >= mB && ly <= CELLA - mA ? g.tipo : null;
}

// Camminare dritto con un azimut vero per tanti metri: ci si ferma davanti a un ostacolo
export function cammina(campo, da, azimut, metri){
  const v = vettore(azimut + campo.X), passo = 1, n = Math.max(1, Math.ceil(metri / passo));
  let ultimo = {...da};
  for (let i = 1; i <= n; i++){
    const t = Math.min(i * passo, metri), p = {x: da.x + v.x * t, y: da.y + v.y * t};
    const u = urtoIn(campo, p);
    if (u) return {pos: ultimo, fatti: Math.max(0, t - passo), urto: u};
    ultimo = p;
  }
  return {pos: ultimo, fatti: metri, urto: null};
}

const libera = (campo, a, b) => {
  const d = dist(a, b), n = Math.ceil(d / 2);
  for (let i = 1; i < n; i++){ const t = i / n; if (urtoIn(campo, {x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t}, 3)) return false; }
  return true;
};

// La strada più corta che evita gli ostacoli (tratti dritti che girano attorno agli spigoli)
export function strada(campo, a, b){
  const nodi = [a, b], off = 6;
  for (let c = 0; c < N; c++) for (let r = 0; r < N; r++){
    const g = campo.griglia[c][r]; if (!g || g.tipo === "punto") continue;
    for (const [x, y] of [[c * CELLA - off, r * CELLA - off], [(c + 1) * CELLA + off, r * CELLA - off], [c * CELLA - off, (r + 1) * CELLA + off], [(c + 1) * CELLA + off, (r + 1) * CELLA + off]]){
      const p = {x, y};
      if (!urtoIn(campo, p, 3)) nodi.push(p);
    }
  }
  const n = nodi.length, D = Array(n).fill(Infinity), fatto = Array(n).fill(false);
  D[0] = 0;
  for (let it = 0; it < n; it++){
    let u = -1;
    for (let i = 0; i < n; i++) if (!fatto[i] && D[i] < Infinity && (u < 0 || D[i] < D[u])) u = i;
    if (u < 0) break;
    fatto[u] = true; if (u === 1) break;
    for (let v = 0; v < n; v++){
      if (fatto[v]) continue;
      const w = D[u] + dist(nodi[u], nodi[v]);
      if (w < D[v] && libera(campo, nodi[u], nodi[v])) D[v] = w;
    }
  }
  return D[1];
}

// Il minimo numero di tratti dritti per andare da a a b senza urti (grafo di visibilità
// sugli angoli degli ostacoli). Serve a scegliere campi né troppo facili né impossibili.
export function trattiMinimi(campo, a, b){
  const nodi = [a, b], off = 6;
  for (let c = 0; c < N; c++) for (let r = 0; r < N; r++){
    const g = campo.griglia[c][r]; if (!g || g.tipo === "punto") continue;
    for (const [x, y] of [[c * CELLA - off, r * CELLA - off], [(c + 1) * CELLA + off, r * CELLA - off], [c * CELLA - off, (r + 1) * CELLA + off], [(c + 1) * CELLA + off, (r + 1) * CELLA + off]]){
      const p = {x, y};
      if (!urtoIn(campo, p, 3)) nodi.push(p);
    }
  }
  const livello = Array(nodi.length).fill(-1), coda = [0];
  livello[0] = 0;
  while (coda.length){
    const u = coda.shift();
    if (u === 1) return livello[1];
    for (let v = 0; v < nodi.length; v++) if (livello[v] < 0 && libera(campo, nodi[u], nodi[v])){ livello[v] = livello[u] + 1; coda.push(v); }
  }
  return Infinity;
}

// ---------- la carta del navigatore ----------
const M = 70;   // margine per lettere, numeri, freccia del nord e scala
const f = v => Math.round(v * 10) / 10;
let contatore = 0;

// opzioni:
//   partenza / bandiera   true per disegnarle
//   segni      [{x, y, testo, grande}]
//   rette      [{p, angolo, colore}]   rette che passano per p con un angolo sulla griglia
//   goniometro {a, b}                  goniometro centrato in a, verso b
//   tratti     [[p1, p2, …]]           percorsi disegnati
//   scala      es. 10000: al posto della barra in metri si scrive «Scala 1:10 000» (sezione 10)
//   bandieraIcona  al posto di 🚩 (per esempio 🏠 il rifugio)
//   utm        {e0, n0}: al posto di lettere e numeri, le coordinate UTM delle righe (ogni 100 m) ai bordi (sezione 19)
export function campoSvg(campo, {partenza = true, bandiera = true, segni = [], rette = [], goniometro = null, tratti = [], scala = null, bandieraIcona = "🚩", utm = null} = {}){
  const Y = y => LATO - y, id = `campo${++contatore}`;
  let s = `<svg viewBox="${-M} ${-M} ${LATO + 2 * M} ${LATO + 2 * M + 60}" class="campo-svg" role="img" aria-label="Carta del campo" font-family="system-ui, sans-serif">`;
  s += `<defs><clipPath id="${id}"><rect x="0" y="0" width="${LATO}" height="${LATO}"/></clipPath></defs>`;
  s += `<rect x="0" y="0" width="${LATO}" height="${LATO}" fill="#f6f1e3"/>`;
  s += `<g clip-path="url(#${id})">`;
  for (let c = 0; c < N; c++) for (let r = 0; r < N; r++){
    const g = campo.griglia[c][r]; if (!g || g.tipo === "punto" || OSTACOLI[g.tipo].nascosto) continue;
    const o = OSTACOLI[g.tipo], x = c * CELLA, y = Y((r + 1) * CELLA);
    s += `<rect x="${x}" y="${y}" width="${CELLA}" height="${CELLA}" fill="${o.colore}"/>`;
    s += `<text x="${x + 50}" y="${y + 64}" font-size="38" text-anchor="middle" opacity=".75">${o.icona}</text>`;
  }
  if (campo.rilievo) s += isoipseSvg(campo.rilievo, {Y, equi: 10, lato: LATO, passo: 20});
  for (const l of campo.linee || []){
    const L = LINEE[l.tipo], pts = l.punti.map(p => `${f(p.x)},${f(Y(p.y))}`).join(" ");
    if (l.tipo === "torrente") s += `<polyline points="${pts}" fill="none" stroke="${L.colore}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/>`;
    else s += `<polyline points="${pts}" fill="none" stroke="#fff" stroke-width="12" stroke-linejoin="round" opacity=".7"/><polyline points="${pts}" fill="none" stroke="${L.colore}" stroke-width="7" stroke-dasharray="18 10" stroke-linejoin="round"/>`;
    for (const m of l.segni || []) s += `<text x="${f(m.x)}" y="${f(Y(m.y) + 18)}" font-size="${m.grande ? 56 : 44}" text-anchor="middle">${m.icona}</text>`;
  }
  for (let k = 0; k <= N; k++){
    s += `<line x1="${k * CELLA}" y1="0" x2="${k * CELLA}" y2="${LATO}" stroke="#26241f" stroke-opacity=".3" stroke-width="2"/>`;
    s += `<line x1="0" y1="${k * CELLA}" x2="${LATO}" y2="${k * CELLA}" stroke="#26241f" stroke-opacity=".3" stroke-width="2"/>`;
  }
  for (const t of tratti) if (t.length > 1) s += `<polyline points="${t.map(p => `${f(p.x)},${f(Y(p.y))}`).join(" ")}" fill="none" stroke="#c9581f" stroke-width="6" stroke-dasharray="14 10" stroke-linejoin="round"/>`;
  for (const rt of rette){
    const v = vettore(rt.angolo);
    s += `<line x1="${f(rt.p.x - v.x * 1600)}" y1="${f(Y(rt.p.y - v.y * 1600))}" x2="${f(rt.p.x + v.x * 1600)}" y2="${f(Y(rt.p.y + v.y * 1600))}" stroke="${rt.colore || "#c62828"}" stroke-width="4"/>`;
  }
  for (const p of campo.punti) s += `<text x="${f(p.x)}" y="${f(Y(p.y) + 22)}" font-size="${p.alto ? 62 : 50}" text-anchor="middle">${p.icona}</text>`;
  if (partenza) s += `<circle cx="${f(campo.partenza.x)}" cy="${f(Y(campo.partenza.y))}" r="16" fill="#1f6fb3" stroke="#fff" stroke-width="5"/>`;
  if (bandiera) s += `<text x="${f(campo.bandiera.x + 10)}" y="${f(Y(campo.bandiera.y) + 8)}" font-size="56" text-anchor="middle">${bandieraIcona}</text>`;
  for (const g of segni) s += `<text x="${f(g.x)}" y="${f(Y(g.y) + (g.grande ? 20 : 14))}" font-size="${g.grande ? 60 : 42}" text-anchor="middle">${g.testo}</text>`;
  if (goniometro && goniometro.a) s += goniometroSvg(goniometro.a, goniometro.b, Y, campo);
  s += `</g><rect x="0" y="0" width="${LATO}" height="${LATO}" fill="none" stroke="#26241f" stroke-width="4"/>`;
  if (utm){
    // come sulle carte vere: le cifre che cambiano (le centinaia) in grande, il resto in piccolo
    // (una riga sì e una no, se no sul telefono non si leggono)
    const et = v => { const t = String(v).replace(/\B(?=(\d{3})+$)/g, " "); return `<tspan font-size="27">${t.slice(0, -3)}</tspan><tspan font-size="38" font-weight="700">${t.slice(-3, -2)}</tspan><tspan font-size="27">${t.slice(-2)}</tspan>`; };
    for (let k = 0; k <= N; k += 2){
      s += `<line x1="${k * CELLA}" y1="${LATO}" x2="${k * CELLA}" y2="${LATO + 10}" stroke="#1f6fb3" stroke-width="4"/>`;
      // agli angoli i numeri vanno verso l'interno, così non si sovrappongono
      const ancora = k === 0 ? "start" : k === N ? "end" : "middle";
      s += `<text x="${k * CELLA}" y="${LATO + 46}" text-anchor="${ancora}" fill="#1f6fb3">${et(utm.e0 + k * CELLA)}</text>`;
      // il Nord sulle righe dispari: lontano dagli angoli, dove non c'è posto
      if (k < N) s += `<line x1="-10" y1="${Y((k + 1) * CELLA)}" x2="0" y2="${Y((k + 1) * CELLA)}" stroke="#1f6fb3" stroke-width="4"/><text transform="translate(-24 ${Y((k + 1) * CELLA)}) rotate(-90)" text-anchor="middle" fill="#1f6fb3">${et(utm.n0 + (k + 1) * CELLA)}</text>`;
    }
  } else for (let k = 0; k < N; k++){
    s += `<text x="${k * CELLA + 50}" y="${LATO + 46}" font-size="34" font-weight="700" text-anchor="middle" fill="#26241f">${LETTERE[k]}</text>`;
    s += `<text x="-36" y="${Y(k * CELLA + 50) + 12}" font-size="34" font-weight="700" text-anchor="middle" fill="#26241f">${k + 1}</text>`;
  }
  // freccia del nord, ruotata di X rispetto al lato alto della griglia
  s += `<g transform="translate(${LATO + 36} -34) rotate(${campo.X})"><line x1="0" y1="30" x2="0" y2="-18" stroke="#c62828" stroke-width="7"/><polygon points="0,-34 13,-12 -13,-12" fill="#c62828"/></g>`;
  // declinazione: la freccia del nord magnetico (NM), a D gradi dalla freccia del nord
  if (campo.D){
    s += `<g transform="translate(${LATO + 36} -34) rotate(${campo.X + campo.D})"><line x1="0" y1="30" x2="0" y2="-24" stroke="#1f6fb3" stroke-width="6" stroke-dasharray="10 5"/><polygon points="0,-36 12,-14 0,-20" fill="#1f6fb3"/></g>`;
    s += `<text x="0" y="${LATO + 100}" font-size="32" font-weight="700" fill="#1f6fb3">NM ┄ Declinazione ${Math.abs(campo.D)}° ${campo.D > 0 ? "E" : "O"}</text>`;
  }
  // scala
  if (scala) s += `<text x="${LATO}" y="${LATO + 96}" font-size="30" font-weight="700" text-anchor="end" fill="#26241f">Scala 1:${scala.toLocaleString("it-IT")}</text>`;
  else s += `<g transform="translate(${LATO - 300} ${LATO + 78})"><rect x="0" y="0" width="100" height="10" fill="#26241f"/><rect x="100" y="0" width="100" height="10" fill="#fff" stroke="#26241f" stroke-width="2"/><rect x="200" y="0" width="100" height="10" fill="#26241f"/><text x="0" y="40" font-size="24" text-anchor="middle">0</text><text x="200" y="40" font-size="24" text-anchor="middle">200</text><text x="300" y="40" font-size="24" text-anchor="middle">300 m</text></g>`;
  return s + `</svg>`;
}

// Goniometro trasparente centrato in a: 0° = lato alto della griglia, senso orario
// Sopra ci sono la freccia rossa del nord (a X gradi) e, con la declinazione, quella blu del nord magnetico.
function goniometroSvg(a, b, Y, campo = {X: 0, D: 0}){
  const R = 150;
  let s = `<g pointer-events="none"><circle cx="${f(a.x)}" cy="${f(Y(a.y))}" r="${R}" fill="#ffffff" fill-opacity=".55" stroke="#26241f" stroke-width="2"/>`;
  for (let g = 0; g < 360; g += 10){
    const v = vettore(g), l = g % 30 ? 10 : 20;
    s += `<line x1="${f(a.x + v.x * R)}" y1="${f(Y(a.y + v.y * R))}" x2="${f(a.x + v.x * (R - l))}" y2="${f(Y(a.y + v.y * (R - l)))}" stroke="#26241f" stroke-width="2"/>`;
    if (g % 30 === 0) s += `<text x="${f(a.x + v.x * (R - 36))}" y="${f(Y(a.y + v.y * (R - 36)) + 8)}" font-size="22" text-anchor="middle" fill="#26241f">${g}</text>`;
  }
  s += `<line x1="${f(a.x)}" y1="${f(Y(a.y))}" x2="${f(a.x)}" y2="${f(Y(a.y + R))}" stroke="#26241f" stroke-width="2" stroke-dasharray="6 6"/>`;
  const freccia = (ang, colore, tratt, nome, oltre) => {
    const w = vettore(ang);
    return `<line x1="${f(a.x)}" y1="${f(Y(a.y))}" x2="${f(a.x + w.x * (R + oltre - 20))}" y2="${f(Y(a.y + w.y * (R + oltre - 20)))}" stroke="${colore}" stroke-width="5" ${tratt ? `stroke-dasharray="12 6"` : ""}/><text x="${f(a.x + w.x * (R + oltre))}" y="${f(Y(a.y + w.y * (R + oltre)) + 10)}" font-size="30" font-weight="700" text-anchor="middle" fill="${colore}" stroke="#fff" stroke-width="6" paint-order="stroke">${nome}</text>`;
  };
  if (campo.X || campo.D) s += freccia(campo.X, "#c62828", false, "N", 30);
  if (campo.D) s += freccia(campo.X + campo.D, "#1f6fb3", true, "NM", 75);
  if (b && dist(a, b) > 1){
    const g = angoloGriglia(a, b), v0 = vettore(0), v1 = vettore(g), r = 60;
    s += `<path d="M${f(a.x + v0.x * r)} ${f(Y(a.y + v0.y * r))} A${r} ${r} 0 ${g > 180 ? 1 : 0} 1 ${f(a.x + v1.x * r)} ${f(Y(a.y + v1.y * r))}" fill="none" stroke="#c9581f" stroke-width="5"/>`;
    s += `<line x1="${f(a.x)}" y1="${f(Y(a.y))}" x2="${f(b.x)}" y2="${f(Y(b.y))}" stroke="#c9581f" stroke-width="5"/>`;
    s += `<circle cx="${f(b.x)}" cy="${f(Y(b.y))}" r="9" fill="#c9581f"/>`;
  }
  return s + `<circle cx="${f(a.x)}" cy="${f(Y(a.y))}" r="7" fill="#26241f"/></g>`;
}

// Dove ha toccato chi gioca, in metri sulla carta
export function inMetriCampo(svg, e){
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const p = pt.matrixTransform(svg.getScreenCTM().inverse());
  return {x: p.x, y: LATO - p.y};
}

// Quello che l'esploratore vede intorno a sé dalla posizione pos (azimut veri)
// Quanto lontano si vedono gli ostacoli (i punti di riferimento alti si vedono sempre)
export const VISTA = 100;

// Che cosa vede l'esploratore da pos: punti di riferimento (alti sempre, bassi entro 350 m),
// ostacoli entro VISTA metri come fasce larghe (da, a in gradi), la bandiera entro 150 m.
// nebbia: si vede solo entro tanti metri (sezioni 15 e 17); bandieraVista: da quanto lontano si vede la bandiera
export function visibili(campo, pos, {conBandiera = true, bandieraSempre = false, nebbia = null, bandieraVista = 150, bandieraIcona = "🚩"} = {}){
  const ogg = [], vista = nebbia ? Math.min(VISTA, nebbia) : VISTA;
  for (const p of campo.punti){
    const d = dist(pos, p);
    if (nebbia ? d < nebbia : (p.alto || d < 350)) ogg.push({id: p.id, icona: p.icona, nome: p.nome, gradi: azimutTra(campo, pos, p), distanza: p.alto ? 40 + d * .02 : 35 + d * .1});
  }
  for (let c = 0; c < N; c++) for (let r = 0; r < N; r++){
    const g = campo.griglia[c][r]; if (!g || g.tipo === "punto") continue;
    // distanza dal punto più vicino del quadretto
    const x0 = c * CELLA, y0 = r * CELLA;
    const dx = Math.max(x0 - pos.x, 0, pos.x - x0 - CELLA), dy = Math.max(y0 - pos.y, 0, pos.y - y0 - CELLA), d = Math.hypot(dx, dy);
    if (d > vista) continue;
    // fascia: solo la parte del quadretto entro VISTA metri (punti di prova sparsi nel quadretto)
    const q = centro(c, r), mezzo = azimutTra(campo, pos, q), rel = [];
    for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++){
      const pt = {x: x0 + i * CELLA / 10, y: y0 + j * CELLA / 10};
      if (dist(pos, pt) <= vista) rel.push(((azimutTra(campo, pos, pt) - mezzo + 540) % 360) - 180);
    }
    if (!rel.length) continue;
    let da = Math.min(...rel), a = Math.max(...rel);
    if (a - da > 178){ da = -89; a = 89; }   // ci sei proprio attaccato
    ogg.push({id: `o${c}-${r}`, icona: OSTACOLI[g.tipo].icona, gradi: mezzo, da: mezzo + da, a: mezzo + a, vicino: d, colore: OSTACOLI[g.tipo].colore, bordo: OSTACOLI[g.tipo].bordo, distanza: 25 + Math.max(d, 10) * .6, ostacolo: true});
  }
  // sentieri e torrenti: una fascia a terra per la parte entro la vista; se ci sei sopra, il sentiero davanti e dietro
  for (const [k, l] of (campo.linee || []).entries()){
    const L = LINEE[l.tipo], vicini = puntiLinea(l, 5).filter(q => dist(pos, q) <= vista);
    if (!vicini.length) continue;
    const vic = Math.min(...vicini.map(q => dist(pos, q)));
    if (vic < 8){
      const {dir} = vicinoLinea(l, pos);
      for (const [i, a] of [norm(dir - campo.X), norm(dir - campo.X + 180)].entries()) ogg.push({id: `l${k}-${i}`, gradi: a, sentiero: true, colore: L.colorePano});
      continue;
    }
    const mezzo = azimutTra(campo, pos, vicinoLinea(l, pos).p), rel = vicini.map(q => ((azimutTra(campo, pos, q) - mezzo + 540) % 360) - 180);
    ogg.push({id: `l${k}`, icona: L.icona, gradi: mezzo, da: mezzo + Math.min(...rel), a: mezzo + Math.max(...rel), vicino: vic, colore: L.colorePano, bordo: L.colore, distanza: 25 + vic * .6, ostacolo: true});
  }
  const db = dist(pos, campo.bandiera);
  if (conBandiera && (db < bandieraVista || bandieraSempre)) ogg.push({id: "bandiera", icona: bandieraIcona, nome: "la bandiera", gradi: azimutTra(campo, pos, campo.bandiera), distanza: 20 + db * .2});
  return ogg;
}

// Che cosa c'è davanti, guardando verso azimut, entro VISTA metri: a parole, senza metri.
export function davanti(campo, pos, azimut){
  const ris = cammina(campo, pos, azimut, VISTA);
  if (!ris.urto) return {libero: true, testo: "<b>libero</b>, fin dove vedi bene"};
  const cosa = ris.urto === "bordo" ? "🚧 il recinto del campo" : `${OSTACOLI[ris.urto].icona} ${OSTACOLI[ris.urto].nome.replace(/^(un|una) /, "")}`;
  const dove = ris.fatti < 20 ? "proprio davanti" : ris.fatti < 50 ? "vicino" : "più avanti";
  return {libero: false, urto: ris.urto, testo: `${cosa} <b>${dove}</b>`};
}

// Griglia con il goniometro e la freccia del nord a X gradi (sezione 6)
export function frecciaSvg(X, D = 0){
  const R = 80, f = v => Math.round(v * 10) / 10;
  let s = `<svg viewBox="-110 -110 220 232" class="freccia-svg" role="img" aria-label="Griglia con goniometro e freccia del nord">`;
  s += `<rect x="-100" y="-100" width="200" height="200" fill="#f6f1e3" stroke="#26241f" stroke-width="1.5"/>`;
  for (const k of [-50, 0, 50]) s += `<line x1="${k}" y1="-100" x2="${k}" y2="100" stroke="#26241f" stroke-opacity=".25"/><line x1="-100" y1="${k}" x2="100" y2="${k}" stroke="#26241f" stroke-opacity=".25"/>`;

  s += `<circle r="${R}" fill="#fff" fill-opacity=".7" stroke="#26241f" stroke-width="1"/>`;
  for (let g = 0; g < 360; g += 5){
    const v = vettore(g), l = g % 30 === 0 ? 10 : g % 10 === 0 ? 6 : 3;
    s += `<line x1="${f(v.x * R)}" y1="${f(-v.y * R)}" x2="${f(v.x * (R - l))}" y2="${f(-v.y * (R - l))}" stroke="#26241f" stroke-width="${g % 30 ? .6 : 1}"/>`;
    if (g % 30 === 0) s += `<text x="${f(v.x * (R - 18))}" y="${f(-v.y * (R - 18) + 3.5)}" font-size="9" text-anchor="middle" fill="#26241f">${g}</text>`;
  }
  s += `<line x1="0" y1="0" x2="0" y2="${-R}" stroke="#26241f" stroke-dasharray="3 3"/>`;
  const v = vettore(X);
  s += `<line x1="0" y1="0" x2="${f(v.x * (R + 8))}" y2="${f(-v.y * (R + 8))}" stroke="#c62828" stroke-width="3"/>`;
  s += `<g transform="translate(${f(v.x * (R + 14))} ${f(-v.y * (R + 14))}) rotate(${X})"><polygon points="0,-8 5,2 -5,2" fill="#c62828"/><text x="0" y="-11" font-size="10" font-weight="700" text-anchor="middle" fill="#c62828">N</text></g>`;
  if (D){
    const w = vettore(X + D);
    s += `<line x1="0" y1="0" x2="${f(w.x * (R - 4))}" y2="${f(-w.y * (R - 4))}" stroke="#1f6fb3" stroke-width="2.2" stroke-dasharray="5 3"/><text x="${f(w.x * (R - 30))}" y="${f(-w.y * (R - 30) + 4)}" font-size="9" font-weight="700" text-anchor="middle" fill="#1f6fb3" stroke="#fff" stroke-width="3" paint-order="stroke">NM</text>`;
  }
  // la didascalia sotto la griglia, così non copre mai la freccia
  s += `<text x="0" y="114" font-size="8.5" text-anchor="middle" fill="#6d6a5f">0° = lato alto della griglia</text>`;
  return s + `<circle r="3" fill="#26241f"/></svg>`;
}

// ---------- linee lunghe: sentieri e torrenti ----------
// Punti fitti lungo la linea, ogni «passo» metri
export function puntiLinea(l, passo = 5){
  const out = [];
  for (let i = 0; i + 1 < l.punti.length; i++){
    const a = l.punti[i], b = l.punti[i + 1], d = dist(a, b), n = Math.max(1, Math.ceil(d / passo));
    for (let k = 0; k < n; k++) out.push({x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n});
  }
  out.push(l.punti.at(-1));
  return out;
}
// Il punto della linea più vicino a p, la distanza e la direzione della linea lì (angolo sulla griglia)
export function vicinoLinea(l, p){
  let best = null;
  for (let i = 0; i + 1 < l.punti.length; i++){
    const a = l.punti[i], b = l.punti[i + 1], dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (L2 || 1)));
    const q = {x: a.x + dx * t, y: a.y + dy * t}, d = dist(p, q);
    if (!best || d < best.d) best = {p: q, d, dir: angoloGriglia(a, b), lungo: i, t};
  }
  return best;
}
// Lunghezza di una linea fino al punto più vicino a p (per «quanta strada ho fatto»)
export function lungoLinea(l, p){
  const v = vicinoLinea(l, p);
  let s = 0;
  for (let i = 0; i < v.lungo; i++) s += dist(l.punti[i], l.punti[i + 1]);
  return s + dist(l.punti[v.lungo], v.p);
}
// Il primo punto in cui il segmento a→b incrocia una delle linee (oltre «salta» metri da a)
export function incrocioLinee(campo, a, b, salta = 3){
  let best = null;
  for (const l of campo.linee || []){
    if (vicinoLinea(l, a).d < 8) continue;   // ci sei già sopra: camminarci lungo non ti ferma
    for (let i = 0; i + 1 < l.punti.length; i++){
      const p = l.punti[i], q = l.punti[i + 1];
      const r = {x: b.x - a.x, y: b.y - a.y}, s = {x: q.x - p.x, y: q.y - p.y}, den = r.x * s.y - r.y * s.x;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((p.x - a.x) * s.y - (p.y - a.y) * s.x) / den, u = ((p.x - a.x) * r.y - (p.y - a.y) * r.x) / den;
      if (t < 0 || t > 1 || u < 0 || u > 1) continue;
      const d = t * Math.hypot(r.x, r.y);
      if (d > salta && (!best || d < best.d)) best = {d, p: {x: a.x + r.x * t, y: a.y + r.y * t}, linea: l};
    }
  }
  return best;
}
export const quotaIn = (campo, p) => campo.rilievo ? quota(campo.rilievo, p) : null;
