// Il rilievo del campo (sezioni 13–17): colline fatte di «campane» sommate, più una leggera pendenza.
// Coordinate in metri come nel campo (x verso destra, y verso l'alto), quote in metri sul mare.
//
//   creaRilievo(r, {colline, ripida})  → {colline, base, gx, gy}
//   quota(ril, p)                      → la quota del punto p (ril.f(p), se il rilievo ha una sua funzione)
//   pendenza(ril, p)                   → la pendenza massima in p (metri di salita per metro)
//   salita(ril, a, b)                  → la pendenza media andando da a a b (+ sale, − scende)
//   profilo(ril, a, b, n)              → n + 1 quote lungo il segmento da a a b
//   isoipseSvg(ril, {Y, equi, lato})   → le curve di livello (ogni «equi» metri; ogni 50 m più marcate, con la quota)

export function creaRilievo(r, { colline = 2 + r.intero(2), ripida = false, lato = 1000 } = {}) {
  const c = [];
  for (let i = 0; i < colline; i++) {
    c.push({
      x: lato * (0.15 + r() * 0.7),
      y: lato * (0.15 + r() * 0.7),
      h: (ripida ? 130 : 70) + r.intero(ripida ? 90 : 80),
      s: (ripida ? 95 : 140) + r.intero(ripida ? 60 : 120),
    });
  }
  return { colline: c, base: 300 + 10 * r.intero(20), gx: (r() - 0.5) * 0.06, gy: (r() - 0.5) * 0.06 };
}

export function quota(ril, p) {
  if (ril.f) return ril.f(p); // un rilievo disegnato apposta (per esempio le forme del terreno)
  let z = ril.base + ril.gx * p.x + ril.gy * p.y;
  for (const c of ril.colline) {
    const d2 = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
    z += c.h * Math.exp(-d2 / (2 * c.s * c.s));
  }
  return z;
}

export function pendenza(ril, p) {
  const e = 3,
    dx = (quota(ril, { x: p.x + e, y: p.y }) - quota(ril, { x: p.x - e, y: p.y })) / (2 * e);
  const dy = (quota(ril, { x: p.x, y: p.y + e }) - quota(ril, { x: p.x, y: p.y - e })) / (2 * e);
  return Math.hypot(dx, dy);
}

export function salita(ril, a, b) {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  return d < 1 ? 0 : (quota(ril, b) - quota(ril, a)) / d;
}

export function profilo(ril, a, b, n = 40) {
  return [...Array(n + 1)].map((_, i) =>
    quota(ril, { x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n }),
  );
}

const f = (v) => Math.round(v * 10) / 10;

// Curve di livello con i «quadratini in marcia» (marching squares) su una griglia di passo metri.
export function isoipseSvg(
  ril,
  {
    Y = (y) => y,
    equi = 10,
    lato = 1000,
    passo = 20,
    x0 = 0,
    y0 = 0,
    spessore = 2,
    etichette = true,
    maestre = 50,
    trattini = true,
  } = {},
) {
  const n = Math.round(lato / passo),
    z = [];
  for (let i = 0; i <= n; i++) {
    z.push([]);
    for (let j = 0; j <= n; j++) z[i].push(quota(ril, { x: x0 + i * passo, y: y0 + j * passo }));
  }
  let min = Infinity,
    max = -Infinity;
  for (const col of z)
    for (const v of col) {
      min = Math.min(min, v);
      max = Math.max(max, v);
    }
  let s = '';
  const scritte = []; // le quote scritte sulla carta: {L, x, y}
  for (let L = Math.ceil(min / equi) * equi; L <= max; L += equi) {
    const segmenti = [];
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const a = z[i][j],
          b = z[i + 1][j],
          c = z[i + 1][j + 1],
          d = z[i][j + 1];
        const pts = [];
        const lato_ = (p, q, P, Q) => {
          if (p < L !== q < L) {
            const t = (L - p) / (q - p);
            pts.push({ x: P.x + (Q.x - P.x) * t, y: P.y + (Q.y - P.y) * t });
          }
        };
        const A = { x: x0 + i * passo, y: y0 + j * passo },
          B = { x: A.x + passo, y: A.y },
          C = { x: A.x + passo, y: A.y + passo },
          Dd = { x: A.x, y: A.y + passo };
        lato_(a, b, A, B);
        lato_(b, c, B, C);
        lato_(c, d, C, Dd);
        lato_(d, a, Dd, A);
        if (pts.length === 2) segmenti.push(pts);
        else if (pts.length === 4) {
          segmenti.push([pts[0], pts[1]]);
          segmenti.push([pts[2], pts[3]]);
        }
      }
    if (!segmenti.length) continue;
    const maestra = maestre > 0 && L % maestre === 0; // maestre: ogni quanti metri una curva marcata (0 = nessuna)
    s += `<path d="${segmenti.map(([p, q]) => `M${f(p.x)} ${f(Y(p.y))}L${f(q.x)} ${f(Y(q.y))}`).join('')}" fill="none" stroke="#cf9963" stroke-opacity="${maestra ? 0.7 : 0.4}" stroke-width="${maestra ? spessore * 2 : spessore}" stroke-linecap="round"/>`;
    if (maestra && etichette)
      // una quota su ogni pezzo di curva abbastanza lungo (come sulle carte vere), non una sola per tutta la carta
      for (const pezzo of pezzi(segmenti)) {
        if (pezzo.lunghezza < lato * 0.12) continue;
        const [p, q] = pezzo.segmenti[Math.floor(pezzo.segmenti.length / 2)];
        scritte.push({ L, x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
        s += `<text x="${f((p.x + q.x) / 2)}" y="${f(Y((p.y + q.y) / 2))}" font-size="${spessore * 13}" font-weight="700" text-anchor="middle" dominant-baseline="middle" fill="#8a5420" stroke="#f6f1e3" stroke-width="${spessore * 3}" paint-order="stroke">${L}</text>`;
      }
  }
  if (trattini) s += trattiniDiPendenza(ril, z, { n, passo, x0, y0, equi, Y, spessore, scritte });
  return s;
}

// I segmenti di una curva divisi in pezzi collegati (ogni anello o tratto di curva per conto suo)
function pezzi(segmenti) {
  const chiave = (p) => `${Math.round(p.x * 100)},${Math.round(p.y * 100)}`,
    padre = segmenti.map((_, i) => i),
    radice = (i) => (padre[i] === i ? i : (padre[i] = radice(padre[i]))),
    dove = new Map();
  segmenti.forEach(([p, q], i) => {
    for (const k of [chiave(p), chiave(q)]) {
      if (dove.has(k)) padre[radice(i)] = radice(dove.get(k));
      else dove.set(k, i);
    }
  });
  const gruppi = new Map();
  segmenti.forEach((sg, i) => {
    const r = radice(i);
    if (!gruppi.has(r)) gruppi.set(r, { segmenti: [], lunghezza: 0 });
    const g = gruppi.get(r);
    g.segmenti.push(sg);
    g.lunghezza += Math.hypot(sg[1].x - sg[0].x, sg[1].y - sg[0].y);
  });
  return [...gruppi.values()];
}

// TRATTINI DI PENDENZA: la regola (vale ovunque ci sono curve di livello)
// Il dubbio «si sale o si scende?» nasce con le curve chiuse una dentro l'altra attorno a un punto (un «nido»):
// può essere una cima o una buca.
//   1. Un nido con almeno due quote diverse scritte (sulle sue curve, o la prima quota che si incontra uscendo
//      dal nido) si capisce: niente trattino.
//   2. Un nido con una quota sola o nessuna è dubbio: un trattino sulla sua curva più interna, verso il basso
//      (verso l'esterno se è una cima, verso il centro se è una buca).
//   3. Se in tutto il disegno ci sono meno di due quote diverse, basta UN trattino in tutto: in una buca se c'è,
//      altrimenti sulla cima più alta, altrimenti a metà del pendio, verso valle.
//   4. Al massimo un trattino per nido. Più vette dentro la stessa curva grande sono nidi separati.
// Il trattino parte dalla curva e punta verso il basso. La maggior parte dei disegni non ne ha bisogno.
function trattiniDiPendenza(ril, z, { n, passo, x0, y0, equi, Y, spessore, scritte }) {
  const id = (i, j) => i * (n + 1) + j,
    dentro = (i, j) => i >= 0 && j >= 0 && i <= n && j <= n,
    V8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

  // i punti più alti (cime) e più bassi (buche) della griglia; un pianoro piatto conta come un punto solo
  const estremi = [];
  for (const tipo of ['cima', 'buca']) {
    const meglio = (a, b) => (tipo === 'cima' ? a > b + 1e-6 : a < b - 1e-6);
    const candidato = (i, j) => V8.every(([a, b]) => !dentro(i + a, j + b) || !meglio(z[i + a][j + b], z[i][j]));
    const visto = new Set();
    for (let i = 1; i < n; i++)
      for (let j = 1; j < n; j++) {
        if (visto.has(id(i, j)) || !candidato(i, j)) continue;
        const celle = [], coda = [[i, j]];
        visto.add(id(i, j));
        while (coda.length) {
          const [a, b] = coda.pop();
          celle.push([a, b]);
          for (const [da, db] of V8) {
            const c = a + da, d = b + db;
            if (dentro(c, d) && !visto.has(id(c, d)) && Math.abs(z[c][d] - z[i][j]) < 1e-6 && candidato(c, d)) {
              visto.add(id(c, d));
              coda.push([c, d]);
            }
          }
        }
        const [ci, cj] = celle[Math.floor(celle.length / 2)];
        estremi.push({ tipo, i: ci, j: cj, v: z[ci][cj], celle });
      }
  }

  // la zona sopra (cima) o sotto (buca) la quota L che contiene il punto
  const zona = (e, L) => {
    const sopra = e.tipo === 'cima';
    const ok = (i, j) => (sopra ? z[i][j] >= L : z[i][j] <= L);
    const dentroZona = new Set([id(e.i, e.j)]), coda = [[e.i, e.j]];
    let bordo = false;
    while (coda.length) {
      const [a, b] = coda.pop();
      if (a === 0 || b === 0 || a === n || b === n) bordo = true;
      for (const [da, db] of V8.slice(0, 4)) {
        const c = a + da, d = b + db;
        if (dentro(c, d) && !dentroZona.has(id(c, d)) && ok(c, d)) {
          dentroZona.add(id(c, d));
          coda.push([c, d]);
        }
      }
    }
    return { celle: dentroZona, bordo };
  };
  // una quota scritta sta su questa curva se la sua casella tocca la zona e anche il fuori
  const scrittaSu = (w, Z) => {
    const i = Math.floor((w.x - x0) / passo), j = Math.floor((w.y - y0) / passo);
    const angoli = [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].filter(([a, b]) => dentro(a, b));
    const n1 = angoli.filter(([a, b]) => Z.celle.has(id(a, b))).length;
    return n1 > 0 && n1 < angoli.length;
  };

  // i nidi: per ogni punto, le curve chiuse che girano attorno a lui solo
  const nidi = [];
  for (const e of estremi) {
    const su = e.tipo === 'cima';
    const altri = estremi.filter((o) => o !== e && o.tipo === e.tipo);
    const curve = [];
    let L = su ? Math.ceil(e.v / equi) * equi - equi : Math.floor(e.v / equi) * equi + equi, fuori = null;
    for (;; L += su ? -equi : equi) {
      const Z = zona(e, L);
      if (Z.bordo || altri.some((o) => Z.celle.has(id(o.i, o.j)))) {
        fuori = Z;
        break;
      }
      curve.push({ L, Z });
    }
    if (!curve.length) continue;
    const quote = new Set();
    for (const c of curve) for (const w of scritte) if (w.L === c.L && scrittaSu(w, c.Z)) quote.add(w.L);
    // fuori dal nido: la prima quota scritta che si incontra scendendo (cima) o salendo (buca) dal nido
    for (let k = 0, Lf = L, Zf = fuori; k < 12 && quote.size < 2; k++, Lf += su ? -equi : equi, Zf = zona(e, Lf))
      for (const w of scritte) if (w.L === Lf && scrittaSu(w, Zf)) quote.add(w.L);
    nidi.push({ e, interna: curve[0].L, chiaro: quote.size >= 2 });
  }

  const lungo = 6 + spessore * 5;
  const segno = (px, py, ux, uy) =>
    `<line x1="${f(px)}" y1="${f(Y(py))}" x2="${f(px + ux * lungo)}" y2="${f(Y(py + uy * lungo))}" stroke="#cf9963" stroke-opacity="0.9" stroke-width="${spessore}" stroke-linecap="round"/>`;
  // il trattino sulla curva più interna del nido, lungo la diagonale verso sud-est
  const trattinoNido = ({ e, interna }) => {
    const cx = x0 + e.i * passo, cy = y0 + e.j * passo, ux = Math.SQRT1_2, uy = -Math.SQRT1_2;
    for (let d = 0.5; d <= n * passo; d += 0.5) {
      const px = cx + ux * d, py = cy + uy * d, q = quota(ril, { x: px, y: py });
      if (e.tipo === 'cima' ? q <= interna : q >= interna)
        return e.tipo === 'cima' ? segno(px, py, ux, uy) : segno(px, py, -ux, -uy);
    }
    return '';
  };
  // senza nidi: un trattino a metà del disegno, nel verso in cui il terreno scende
  const trattinoPendio = () => {
    const cx = x0 + (n * passo) / 2, cy = y0 + (n * passo) / 2, q0 = quota(ril, { x: cx, y: cy });
    const gx = quota(ril, { x: cx + 2, y: cy }) - quota(ril, { x: cx - 2, y: cy }),
      gy = quota(ril, { x: cx, y: cy + 2 }) - quota(ril, { x: cx, y: cy - 2 }),
      g = Math.hypot(gx, gy);
    if (g < 1e-3) return '';
    const ux = -gx / g, uy = -gy / g, L = Math.ceil(q0 / equi) * equi - equi;
    for (let d = 0.5; d <= n * passo; d += 0.5) {
      const px = cx + ux * d, py = cy + uy * d;
      if (quota(ril, { x: px, y: py }) <= L) return segno(px, py, ux, uy);
    }
    return '';
  };

  if (new Set(scritte.map((w) => w.L)).size >= 2) return nidi.filter((x) => !x.chiaro).map(trattinoNido).join('');
  // meno di due quote in tutto il disegno: un trattino solo
  const buca = nidi.filter((x) => x.e.tipo === 'buca').sort((a, b) => a.e.v - b.e.v)[0];
  const cima = nidi.filter((x) => x.e.tipo === 'cima').sort((a, b) => b.e.v - a.e.v)[0];
  return buca ? trattinoNido(buca) : cima ? trattinoNido(cima) : trattinoPendio();
}
