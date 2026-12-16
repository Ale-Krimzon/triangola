// Sentieri e bivi (sezione 12): la carta di un bivio e la carta di una rete di sentieri.
// Coordinate in metri, con il bivio in (0, 0), x verso destra e y verso l'alto (sulla carta).
// Come nel campo: la griglia può essere ruotata di X rispetto al nord vero e la bussola segna
// il nord magnetico, a D gradi dal nord vero (D > 0 = est).
//   angolo sulla griglia = azimut vero + X        azimut magnetico = azimut vero − D
//
//   creaBivio(r, {n, ruotata, declinazione})  → {X, D, sentieri: [{id, az, curva, meta}], meta}
//   bivioSvg(b, {goniometro, meridiani, evidenzia})  → la carta del bivio (viewBox -190…190)
//   creaRete(r, {ruotata, declinazione})      → {X, D, sentieri: [{id, nome, angolo, p}]} rette sulla carta
//   reteSvg(rete, {goniometro, segni})        → la carta della rete
//   puntoCarta(svg, evento)                   → dove si è toccato, in metri sulla carta

import {norm} from "./direzioni.js";

export const METE = [
  {icona: "⛺", nome: "il campo"}, {icona: "🏠", nome: "il rifugio"}, {icona: "⛲", nome: "la fonte"},
  {icona: "⛪", nome: "la chiesetta"}, {icona: "🌉", nome: "il ponte"}, {icona: "🛖", nome: "la malga"},
];

const f = v => Math.round(v * 10) / 10;
const v = g => ({x: Math.sin(g * Math.PI / 180), y: Math.cos(g * Math.PI / 180)});
export const angoloGriglia = (a, b) => norm(Math.atan2(b.x - a.x, b.y - a.y) * 180 / Math.PI);
export const tre = g => String(norm(Math.round(g))).padStart(3, "0");

export function creaBivio(r, {n = 3 + r.intero(2), ruotata = false, declinazione = false} = {}){
  const X = ruotata ? [-1, 1][r.intero(2)] * (15 + 5 * r.intero(12)) : 0;
  const D = declinazione ? [-1, 1][r.intero(2)] * (6 + r.intero(7)) : 0;
  for (let t = 0; t < 500; t++){
    const az = [...Array(n)].map(() => r.intero(360));
    const ok = az.every((a, i) => az.every((b, j) => j <= i || Math.abs(((a - b) % 360 + 540) % 360 - 180) >= 45));
    if (!ok) continue;
    const mete = r.mescola(METE);
    const sentieri = az.map((a, i) => ({id: i, az: a, curva: (r() < .5 ? -1 : 1) * (10 + r.intero(25)), meta: mete[i]}));
    return {X, D, sentieri, meta: r.intero(n)};
  }
}

// I punti di un sentiero sulla carta: un tratto dritto, poi una curva dolce
export function puntiSentiero(b, s, lungo = 175){
  const g = s.az + b.X, pts = [{x: 0, y: 0}];
  let p = {x: v(g).x * 70, y: v(g).y * 70}, dir = g;
  pts.push(p);
  for (let k = 0; k < 4; k++){
    dir += s.curva / 4;
    const step = (lungo - 70) / 4;
    p = {x: p.x + v(dir).x * step, y: p.y + v(dir).y * step};
    pts.push(p);
  }
  return pts;
}

function frecceNord(X, D, cx, cy){
  let s = `<g transform="translate(${cx} ${cy}) rotate(${X})"><line x1="0" y1="14" x2="0" y2="-10" stroke="#c62828" stroke-width="3.5"/><polygon points="0,-19 7,-7 -7,-7" fill="#c62828"/><text x="0" y="-23" font-size="11" font-weight="700" text-anchor="middle" fill="#c62828">N</text></g>`;
  if (D) s += `<g transform="translate(${cx} ${cy}) rotate(${X + D})"><line x1="0" y1="14" x2="0" y2="-14" stroke="#1f6fb3" stroke-width="2" stroke-dasharray="4 3"/><polygon points="0,-19 5,-11 0,-13" fill="#1f6fb3"/></g>`;
  return s;
}

// Il goniometro trasparente centrato in c (coordinate della carta): tacche ogni 10°, numeri ogni 30°,
// 0° = lato alto della griglia. Sopra, la freccia rossa del nord (a X gradi) e, se c'è declinazione,
// quella blu tratteggiata del nord magnetico (a X + D). verso: il punto toccato (linea arancione).
function goniometroSvg(c, X, D, verso){
  const R = 78, cx = c.x, cy = -c.y;
  let s = `<g pointer-events="none"><circle cx="${f(cx)}" cy="${f(cy)}" r="${R}" fill="#fff" fill-opacity=".6" stroke="#26241f"/>`;
  for (let a = 0; a < 360; a += 10){
    const w = v(a), l = a % 30 ? 5 : 10;
    s += `<line x1="${f(cx + w.x * R)}" y1="${f(cy - w.y * R)}" x2="${f(cx + w.x * (R - l))}" y2="${f(cy - w.y * (R - l))}" stroke="#26241f" stroke-width="${a % 30 ? .6 : 1}"/>`;
    if (a % 30 === 0) s += `<text x="${f(cx + w.x * (R - 19))}" y="${f(cy - w.y * (R - 19) + 3.5)}" font-size="9.5" text-anchor="middle" fill="#26241f">${a}</text>`;
  }
  s += `<line x1="${f(cx)}" y1="${f(cy)}" x2="${f(cx)}" y2="${f(cy - R)}" stroke="#26241f" stroke-dasharray="3 3"/>`;
  const freccia = (ang, colore, tratt, nome) => { const w = v(ang); return `<line x1="${f(cx)}" y1="${f(cy)}" x2="${f(cx + w.x * (R + 6))}" y2="${f(cy - w.y * (R + 6))}" stroke="${colore}" stroke-width="2.4" ${tratt ? `stroke-dasharray="5 3"` : ""}/><text x="${f(cx + w.x * (R + 16))}" y="${f(cy - w.y * (R + 16) + 4)}" font-size="11" font-weight="700" text-anchor="middle" fill="${colore}">${nome}</text>`; };
  s += freccia(X, "#c62828", false, "N");
  if (D) s += freccia(X + D, "#1f6fb3", true, "NM");
  if (verso){
    s += `<line x1="${f(cx)}" y1="${f(cy)}" x2="${f(verso.x)}" y2="${f(-verso.y)}" stroke="#c9581f" stroke-width="2.5"/><circle cx="${f(verso.x)}" cy="${f(-verso.y)}" r="5" fill="#c9581f"/>`;
  }
  return s + `<circle cx="${f(cx)}" cy="${f(cy)}" r="3" fill="#26241f"/></g>`;
}

// La carta di un bivio. goniometro: un punto {x, y} toccato → linea e angolo dal bivio.
// evidenzia: id del sentiero da colorare; meridiani: linee blu parallele al nord.
export function bivioSvg(b, {goniometro = null, meridiani = false, evidenzia = null, meta = true} = {}){
  const Y = y => -y;
  let s = `<svg viewBox="-190 -190 380 410" class="bivio-svg" role="img" aria-label="La carta del bivio" font-family="system-ui, sans-serif">`;
  s += `<rect x="-180" y="-180" width="360" height="360" fill="#f6f1e3" stroke="#26241f" stroke-width="2"/>`;
  for (let k = -150; k <= 150; k += 50) s += `<line x1="${k}" y1="-180" x2="${k}" y2="180" stroke="#26241f" stroke-opacity=".14"/><line x1="-180" y1="${k}" x2="180" y2="${k}" stroke="#26241f" stroke-opacity=".14"/>`;
  s += `<clipPath id="taglio-bivio"><rect x="-180" y="-180" width="360" height="360"/></clipPath><g clip-path="url(#taglio-bivio)">`;
  if (meridiani){ s += `<g transform="rotate(${b.X})">`; for (let k = -300; k <= 300; k += 60) s += `<line x1="${k}" y1="-300" x2="${k}" y2="300" stroke="#1f78c8" stroke-width="1.3" stroke-opacity=".5" stroke-dasharray="9 5"/>`; s += `</g>`; }
  // qualche bosco qua e là
  for (const [x, y] of [[-120, -110], [110, 120], [-130, 120], [125, -130]]) s += `<text x="${x}" y="${y}" font-size="18" opacity=".45">🌲</text>`;
  for (const t of b.sentieri){
    const pts = puntiSentiero(b, t), fine = pts.at(-1), sel = evidenzia === t.id;
    s += `<polyline points="${pts.map(p => `${f(p.x)},${f(Y(p.y))}`).join(" ")}" fill="none" stroke="${sel ? "#c9581f" : "#8a5a2b"}" stroke-width="${sel ? 5 : 3.5}" stroke-dasharray="10 5" stroke-linejoin="round"/>`;
    if (meta){
      s += `<text x="${f(fine.x)}" y="${f(Y(fine.y) + 7)}" font-size="22" text-anchor="middle">${t.meta.icona}</text>`;
      const lx = Math.max(-150, Math.min(150, fine.x)), ly = Y(fine.y) + (fine.y > 0 ? 24 : -16);
      s += `<text x="${f(lx)}" y="${f(Math.max(-168, Math.min(176, ly)))}" font-size="11" font-weight="600" text-anchor="middle" fill="#26241f">${t.meta.nome}</text>`;
    }
  }
  s += `</g><circle cx="0" cy="0" r="6" fill="#26241f"/><text x="10" y="-8" font-size="11" font-weight="700" fill="#26241f">bivio</text>`;
  // il goniometro è sempre sul bivio, con la freccia del nord: si legge X senza indovinare
  s += goniometroSvg({x: 0, y: 0}, b.X, b.D, goniometro);
  if (goniometro) s += `<text x="180" y="214" font-size="14" font-weight="700" text-anchor="end" fill="#c9581f">📐 angolo sulla griglia ${tre(angoloGriglia({x: 0, y: 0}, goniometro))}°</text>`;
  else s += `<text x="180" y="214" font-size="12" text-anchor="end" fill="#26241f">Tocca lungo il sentiero per misurare</text>`;
  s += frecceNord(b.X, b.D, 158, -150);
  if (b.D) s += `<text x="-178" y="198" font-size="12" font-weight="700" fill="#1f6fb3">Declinazione ${Math.abs(b.D)}° ${b.D > 0 ? "E" : "O"}</text>`;
  return s + `</svg>`;
}

// Una rete di sentieri dritti che attraversano la carta, con angoli ben diversi (modulo 180°)
export function creaRete(r, {ruotata = false, declinazione = false} = {}){
  const X = ruotata ? [-1, 1][r.intero(2)] * (15 + 5 * r.intero(12)) : 0;
  const D = declinazione ? [-1, 1][r.intero(2)] * (6 + r.intero(7)) : 0;
  for (let t = 0; t < 500; t++){
    const angoli = [...Array(4)].map(() => r.intero(180));
    const ok = angoli.every((a, i) => angoli.every((b, j) => j <= i || Math.min(Math.abs(a - b), 180 - Math.abs(a - b)) >= 30));
    if (!ok) continue;
    const sentieri = angoli.map((a, i) => ({id: i, nome: String(101 + i), angolo: a, p: {x: -110 + r.intero(220), y: -110 + r.intero(220)}}));
    return {X, D, sentieri};
  }
}

// Gli estremi di un sentiero dritto tagliato dentro la carta (-180…180)
export function estremi(s){
  const w = v(s.angolo), L = 600;
  const a = {x: s.p.x - w.x * L, y: s.p.y - w.y * L}, b = {x: s.p.x + w.x * L, y: s.p.y + w.y * L};
  // taglio di Liang–Barsky sul quadrato
  let t0 = 0, t1 = 1;
  const dx = b.x - a.x, dy = b.y - a.y;
  for (const [p, q] of [[-dx, a.x + 180], [dx, 180 - a.x], [-dy, a.y + 180], [dy, 180 - a.y]]){
    if (p === 0) continue;
    const t = q / p;
    if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
  }
  return [{x: a.x + t0 * dx, y: a.y + t0 * dy}, {x: a.x + t1 * dx, y: a.y + t1 * dy}];
}

export function reteSvg(rete, {goniometro = null, segni = [], evidenzia = null} = {}){
  let s = `<svg viewBox="-190 -190 380 410" class="bivio-svg" role="img" aria-label="La carta dei sentieri" font-family="system-ui, sans-serif">`;
  s += `<rect x="-180" y="-180" width="360" height="360" fill="#f6f1e3" stroke="#26241f" stroke-width="2"/>`;
  for (let k = -150; k <= 150; k += 50) s += `<line x1="${k}" y1="-180" x2="${k}" y2="180" stroke="#26241f" stroke-opacity=".14"/><line x1="-180" y1="${k}" x2="180" y2="${k}" stroke="#26241f" stroke-opacity=".14"/>`;
  for (const t of rete.sentieri){
    const [a, b] = estremi(t), sel = evidenzia === t.id;
    s += `<line x1="${f(a.x)}" y1="${f(-a.y)}" x2="${f(b.x)}" y2="${f(-b.y)}" stroke="${sel ? "#2e7d32" : "#8a5a2b"}" stroke-width="${sel ? 5 : 3.5}" stroke-dasharray="10 5"/>`;
    const m = {x: a.x * .85 + b.x * .15, y: a.y * .85 + b.y * .15};
    s += `<rect x="${f(m.x - 15)}" y="${f(-m.y - 10)}" width="30" height="18" rx="4" fill="#fff" stroke="#c62828" stroke-width="1.5"/><text x="${f(m.x)}" y="${f(-m.y + 4)}" font-size="11" font-weight="700" text-anchor="middle" fill="#c62828">${t.nome}</text>`;
  }
  for (const g of segni) s += `<text x="${f(g.x)}" y="${f(-g.y + 8)}" font-size="22" text-anchor="middle">${g.testo}</text>`;
  if (goniometro && goniometro.a){
    const a = goniometro.a, b = goniometro.b;
    s += goniometroSvg(a, rete.X, rete.D, b);
    if (b) s += `<text x="180" y="214" font-size="14" font-weight="700" text-anchor="end" fill="#c9581f">📐 angolo sulla griglia ${tre(angoloGriglia(a, b))}°</text>`;
  }
  s += frecceNord(rete.X, rete.D, 158, -150);
  if (rete.D) s += `<text x="-178" y="198" font-size="12" font-weight="700" fill="#1f6fb3">Declinazione ${Math.abs(rete.D)}° ${rete.D > 0 ? "E" : "O"}</text>`;
  return s + `</svg>`;
}

export function puntoCarta(svg, e){
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const p = pt.matrixTransform(svg.getScreenCTM().inverse());
  return {x: p.x, y: -p.y};
}
