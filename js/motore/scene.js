// Pezzi comuni per le scene delle sezioni 13–17: sentieri e torrenti che attraversano il campo,
// punti lungo una linea, sentieri che salgono su una collina.

import {CELLA, N, LATO, dist, puntiLinea, urtoIn} from "./campo.js";
import {quota} from "./rilievo.js";

// Una linea che attraversa il campo da ovest a est (o da sud a nord), con qualche curva
export function lineaAttraverso(r, {verticale = false, da = 300, a = 700, onda = 70} = {}){
  const base = da + r() * (a - da), punti = [];
  for (let i = 0; i <= 6; i++){
    const t = -20 + i * (LATO + 40) / 6, o = Math.max(60, Math.min(LATO - 60, base + (r() * 2 - 1) * onda));
    punti.push(verticale ? {x: o, y: t} : {x: t, y: o});
  }
  return punti;
}

// Toglie gli ostacoli dai quadretti che la linea attraversa (non i punti di riferimento)
export function liberaSotto(campo, l){
  for (const p of puntiLinea(l, 10)){
    const c = Math.floor(p.x / CELLA), rr = Math.floor(p.y / CELLA);
    if (c < 0 || rr < 0 || c >= N || rr >= N) continue;
    const g = campo.griglia[c][rr];
    if (g && g.tipo !== "punto") campo.griglia[c][rr] = null;
  }
}

// Lunghezza totale e punto a una certa distanza lungo la linea
export const lunghezza = l => l.punti.slice(1).reduce((s, p, i) => s + dist(l.punti[i], p), 0);
export function puntoLungo(l, m){
  let resto = m;
  for (let i = 0; i + 1 < l.punti.length; i++){
    const a = l.punti[i], b = l.punti[i + 1], d = dist(a, b);
    if (resto <= d){ const t = resto / d; return {x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t}; }
    resto -= d;
  }
  return {...l.punti.at(-1)};
}
export const dentro = (p, m = 40) => p.x > m && p.y > m && p.x < LATO - m && p.y < LATO - m;

// Un punto libero (niente ostacoli entro «margine» metri)
export function libero(campo, p, margine = 20){
  for (const [dx, dy] of [[0, 0], [margine, 0], [-margine, 0], [0, margine], [0, -margine]]) if (urtoIn(campo, {x: p.x + dx, y: p.y + dy})) return false;
  return true;
}

// Un sentiero che sale verso la cima della collina più alta, sempre in salita
export function sentieroInSalita(r, ril){
  const c = ril.colline.slice().sort((a, b) => b.h - a.h)[0];
  for (let k = 0; k < 60; k++){
    const ang = r() * Math.PI * 2, R0 = c.s * (2 + r() * .6);
    const start = {x: c.x + Math.cos(ang) * R0, y: c.y + Math.sin(ang) * R0};
    if (!dentro(start, 30)) continue;
    const punti = [];
    for (let i = 0; i <= 6; i++){
      const t = i / 6 * .88, lat = i && i < 6 ? (r() * 2 - 1) * 35 : 0;
      const x = start.x + (c.x - start.x) * t - Math.sin(ang) * lat, y = start.y + (c.y - start.y) * t + Math.cos(ang) * lat;
      punti.push({x, y});
    }
    const l = {tipo: "sentiero", punti};
    const q = puntiLinea(l, 5).map(p => quota(ril, p));
    if (q.every((v, i) => !i || v > q[i - 1] + .05) && q.at(-1) - q[0] > 60 && punti.every(p => dentro(p, 20))) return l;
  }
  return null;
}
