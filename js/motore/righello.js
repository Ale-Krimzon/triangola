// Righello a pezzi sopra una carta del campo (campoSvg), per i livelli dove serve misurare.
// Si misura a tratti, come con un righello vero lungo un sentiero che curva:
//   - toccare la carta aggiunge un punto in fondo (un pezzo nuovo);
//   - trascinare un punto già messo lo sposta (si corregge un tratto già fatto);
//   - trascinare un pezzo a metà ci aggiunge un punto in mezzo (per seguire meglio una curva);
//   - annulla() toglie l'ultimo punto, pulisci() ricomincia da capo.
// Le lunghezze sono in centimetri sulla carta, secondo la scala (es. 10000 → 1 cm = 100 m).
//
// Uso:  const rig = righello(svg, {scala, onCambia: info => ...});
//       info = {punti, pezzi: [cm, ...], totale: cm}
//       rig.attivo = false  → il righello non risponde ai tocchi (per esempio mentre si segna la risposta)

import {inMetriCampo, LATO} from "./campo.js";

const f = v => Math.round(v * 10) / 10;
const ARANCIO = "#c9581f";

export function righello(svg, {scala, onCambia = () => {}}){
  const mPerCm = scala / 100, mm = scala / 1000;   // metri del campo in 1 cm e in 1 mm di carta
  const Y = y => LATO - y;
  let g = svg.querySelector("g.righello");
  if (!g){ g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "righello"); svg.append(g); }
  svg.style.touchAction = "none";                  // sulla carta il dito misura, non scorre la pagina

  const pts = [];
  let presa = -1;                                   // indice del punto che si sta trascinando
  const rig = {attivo: true, punti: pts};

  const info = () => {
    const pezzi = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y) / mPerCm);
    return {punti: pts, pezzi, totale: pezzi.reduce((a, b) => a + b, 0)};
  };

  const disegna = () => {
    let s = "";
    for (let i = 1; i < pts.length; i++){
      const a = pts[i - 1], b = pts[i], d = Math.hypot(b.x - a.x, b.y - a.y);
      if (d < 1) continue;
      const ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
      s += `<line x1="${f(a.x)}" y1="${f(Y(a.y))}" x2="${f(b.x)}" y2="${f(Y(b.y))}" stroke="${ARANCIO}" stroke-width="5" stroke-opacity=".85"/>`;
      for (let k = 0; k * mm <= d; k++){
        const l = k % 10 === 0 ? 26 : k % 5 === 0 ? 18 : 10, x = a.x + ux * k * mm, y = a.y + uy * k * mm;
        s += `<line x1="${f(x)}" y1="${f(Y(y))}" x2="${f(x - uy * l)}" y2="${f(Y(y + ux * l))}" stroke="${ARANCIO}" stroke-width="${k % 10 ? 2.5 : 4}"/>`;
      }
    }
    pts.forEach((p, i) => {
      const grande = i === presa;
      s += `<circle cx="${f(p.x)}" cy="${f(Y(p.y))}" r="${grande ? 18 : 11}" fill="${ARANCIO}" fill-opacity="${grande ? .6 : 1}" stroke="#fff" stroke-width="3"/>`;
    });
    g.innerHTML = s;
    onCambia(info());
  };

  // quanto è grande un dito, in metri del campo
  const dito = () => 24 * LATO / Math.max(1, svg.getBoundingClientRect().width);
  const dentro = p => ({x: Math.min(LATO, Math.max(0, p.x)), y: Math.min(LATO, Math.max(0, p.y))});

  let giu = null;
  svg.addEventListener("pointerdown", e => {
    if (!rig.attivo) return;
    const p = inMetriCampo(svg, e), r = dito();
    giu = {x: e.clientX, y: e.clientY, p};
    // 1) un punto già messo?
    let i = -1, best = r;
    pts.forEach((q, k) => { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < best){ best = d; i = k; } });
    // 2) altrimenti, un pezzo già fatto? ci si aggiunge un punto in mezzo
    if (i < 0) for (let k = 1; k < pts.length; k++){
      const a = pts[k - 1], b = pts[k], dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2));
      const d = Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y);
      if (d < r * .7 && t > .1 && t < .9){ pts.splice(k, 0, dentro(p)); i = k; break; }
    }
    if (i >= 0){ presa = i; giu.trascina = true; svg.setPointerCapture(e.pointerId); disegna(); }
  });
  svg.addEventListener("pointermove", e => {
    if (presa < 0 || !giu) return;
    pts[presa] = dentro(inMetriCampo(svg, e));
    disegna();
  });
  const fine = e => {
    if (!giu) return;
    const mosso = Math.hypot(e.clientX - giu.x, e.clientY - giu.y) > 6;
    if (!giu.trascina && !mosso && rig.attivo){
      const p = giu.p;
      if (p.x >= 0 && p.y >= 0 && p.x <= LATO && p.y <= LATO) pts.push(p);
    }
    presa = -1; giu = null;
    disegna();
  };
  svg.addEventListener("pointerup", fine);
  svg.addEventListener("pointercancel", () => { presa = -1; giu = null; disegna(); });

  rig.aggiorna = disegna;
  rig.annulla = () => { pts.pop(); disegna(); };
  rig.pulisci = () => { pts.length = 0; disegna(); };
  rig.nascondi = () => { pts.length = 0; g.innerHTML = ""; rig.attivo = false; svg.style.touchAction = ""; };
  disegna();
  return rig;
}
