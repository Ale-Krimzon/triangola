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
    if (maestra && etichette) {
      const [p, q] = segmenti[Math.floor(segmenti.length / 2)];
      s += `<text x="${f((p.x + q.x) / 2)}" y="${f(Y((p.y + q.y) / 2))}" font-size="${spessore * 13}" font-weight="700" text-anchor="middle" dominant-baseline="middle" fill="#8a5420" stroke="#f6f1e3" stroke-width="${spessore * 3}" paint-order="stroke">${L}</text>`;
    }
  }
  return s;
}

// Trattini di pendenza di una conca (cratere, dolina, buca): dove le curve chiuse potrebbero far pensare a
// una cima, si mette su ogni curva un trattino che parte dalla curva e punta verso il basso (verso il fondo).
// Di solito uno per curva; con ripeti > 1 si ripete lungo la curva (per curve lunghe).
//   conca = { x, y, raggio, ripeti }   (x, y) = il fondo; raggio = fin dove arrivano le curve della conca
export function trattiniSvg(ril, { x, y, raggio, ripeti = 1 }, { equi = 10, Y = (v) => v, spessore = 2 } = {}) {
  const fondo = quota(ril, { x, y }),
    raggi = 72,
    lungo = 6 + spessore * 5;
  let s = '';
  for (let L = Math.floor(fondo / equi) * equi + equi, n = 0; ; L += equi, n++) {
    const punti = [];
    for (let k = 0; k < raggi; k++) {
      const a = (k / raggi) * 2 * Math.PI,
        ux = Math.cos(a),
        uy = Math.sin(a);
      for (let d = 1; d <= raggio; d++)
        if (quota(ril, { x: x + ux * d, y: y + uy * d }) >= L) {
          punti.push({ px: x + ux * d, py: y + uy * d, ux, uy });
          break;
        }
    }
    if (punti.length < raggi) break; // questa curva esce dalla conca: le curve della conca sono finite
    for (let t = 0; t < ripeti; t++) {
      // un posto diverso per ogni curva, così i trattini non finiscono tutti in fila
      const { px, py, ux, uy } = punti[Math.floor(((0.1 + n * 0.29 + t / ripeti) % 1) * raggi)];
      s += `<line x1="${f(px)}" y1="${f(Y(py))}" x2="${f(px - ux * lungo)}" y2="${f(Y(py - uy * lungo))}" stroke="#cf9963" stroke-opacity="0.9" stroke-width="${spessore}" stroke-linecap="round"/>`;
    }
  }
  return s;
}
