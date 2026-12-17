// Sezione 14 · Missione «Scegli il passaggio» (in coppia): colline ripide ma tutte percorribili.
// Ogni tratto che passa su un pendio più ripido del 40% conta come un urto: il navigatore deve
// leggere le curve di livello (fitte = ripido) e scegliere passaggi più dolci, anche se più lunghi.
import {missioneCampo} from "./campo-missione.js";
import {quota} from "../motore/rilievo.js";
import {dist, urtoIn} from "../motore/campo.js";

// la linea dritta deve passare su un pendio più ripido del limite
export const drittoRipido = (campo, max) => {
  const a = campo.partenza, b = campo.bandiera, n = Math.round(dist(a, b) / 20);
  for (let i = 0; i < n; i++){
    const p = {x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n}, q = {x: a.x + (b.x - a.x) * (i + 1) / n, y: a.y + (b.y - a.y) * (i + 1) / n};
    if (Math.abs(quota(campo.rilievo, q) - quota(campo.rilievo, p)) / dist(p, q) * 100 > max + 8) return true;
  }
  return false;
};

// ...e deve esistere un passaggio sotto il limite (con un po' di margine): ricerca su una griglia di 25 m
export function percorribile(campo, max){
  const P = 25, N = 40, id = (i, j) => i * (N + 1) + j, z = [], libero = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++){ const p = {x: i * P, y: j * P}; z[id(i, j)] = quota(campo.rilievo, p); libero[id(i, j)] = !urtoIn(campo, p, 6); }
  const vicino = p => [Math.round(p.x / P), Math.round(p.y / P)];
  const [si, sj] = vicino(campo.partenza), [ti, tj] = vicino(campo.bandiera);
  const visto = new Set([id(si, sj)]), coda = [[si, sj]];
  while (coda.length){
    const [i, j] = coda.shift();
    if (Math.abs(i - ti) <= 1 && Math.abs(j - tj) <= 1) return true;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]){
      const a = i + di, b = j + dj;
      if (a < 1 || b < 1 || a >= N || b >= N || visto.has(id(a, b)) || !libero[id(a, b)]) continue;
      if (Math.abs(z[id(a, b)] - z[id(i, j)]) / (P * Math.hypot(di, dj)) * 100 > max * .8) continue;
      visto.add(id(a, b)); coda.push([a, b]);
    }
  }
  return false;
}

export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "14.m1", ruotata: false, densita: .06, rilievo: {ripida: true, soglia: 99}, titolo: "Scegli il passaggio",
  prepara: campo => drittoRipido(campo, 40) && percorribile(campo, 40),
  esploratore: {altimetro: true, pendenzaMax: 40},
  istruzioniNav: "Guida l'esploratore alla bandiera 🚩, ma <b>mai su pendii più ripidi del 40%</b>: ogni tratto che ci passa conta come un urto. Con le curve ogni 10 m, il 40% vuol dire curve più vicine di 25 m. La linea dritta è troppo ripida: cerca un passaggio più dolce.",
  istruzioniEsp: "Segui il navigatore. Dopo ogni tratto vedi la pendenza più ripida che hai incontrato: se supera il 40% conta come un urto. Diglielo!"});
