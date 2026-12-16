// Vista in prima persona: un paesaggio a 360° che si gira trascinando o con i pulsanti.
// Riutilizzabile da più livelli.
//
//   const p = creaPanorama(contenitore, {oggetti, seme, nastro: "lettere" | "gradi" | "nessuno", onTocca, onGira})
//   oggetti: [{id, icona, gradi, distanza?}]   distanza in metri (facoltativa: cambia la grandezza)
//            con da, a, vicino, colore, bordo: una fascia larga a terra (un ostacolo vicino), da «da» ad «a» gradi
//            con sentiero: true un sentiero che parte dai tuoi piedi e va verso «gradi» (si può toccare)
//   nastro "nessuno": in alto non si vedono le direzioni (si usa la bussola)
//   onGira(gradi): chiamata ogni volta che chi gioca si gira
//   passi: i pulsanti per girarsi, in gradi (default [-45, -10, 10, 45])
//   p.evidenzia(id, "giusto" | "sbagliato")    p.direzione()   p.distruggi()

import {generatore} from "./caso.js";
import {DIREZIONI, norm} from "./direzioni.js";

const FOV = 100;   // gradi visibili

export function creaPanorama(el, opz){
  const {oggetti, seme = "colline", nastro = "lettere", onTocca = () => {}, onGira = () => {}, passi = [-45, -10, 10, 45]} = opz;
  const nomePasso = g => ({"-45": "⟲", "-10": "◀", "10": "▶", "45": "⟳", "-1": "‹1°", "1": "1°›"})[g] || (g > 0 ? `${g}°›` : `‹${-g}°`);
  let dir = opz.inizio ?? 0;
  const segni = {};
  const r = generatore(seme + "-colline");
  const comp = [...Array(5)].map((_, i) => ({a: 2 + r() * 6 / (i + 1), f: 1 + i * 2 + r.intero(3), ph: r() * Math.PI * 2}));
  const colline = [...Array(360)].map((_, b) => comp.reduce((s, c) => s + c.a * Math.sin(b * Math.PI / 180 * c.f + c.ph), 0));

  el.innerHTML = `<div class="pano">
      <svg viewBox="0 0 400 200" class="pano-svg" role="img" aria-label="Il paesaggio intorno a te"></svg>
      <div class="pano-giro">
        ${passi.map(g => `<button class="btn" data-g="${g}" aria-label="Gira a ${g < 0 ? "sinistra" : "destra"} di ${Math.abs(g)} gradi">${nomePasso(g)}</button>`).join("")}
      </div>
    </div>`;
  const svg = el.querySelector("svg");
  const rel = b => ((b - dir + 540) % 360) - 180;
  const x = rel => 200 + rel / FOV * 400;

  function disegna(){
    const H = 130;
    let s = `<rect x="0" y="0" width="400" height="${H}" fill="#a9d4f2"/>`;
    let p = `M0 ${H}`;
    for (let px = 0; px <= 400; px += 4){ const b = Math.round(norm(dir + (px - 200) / 400 * FOV)) % 360; p += ` L${px} ${H - 16 - colline[b]}`; }
    s += `<path d="${p} L400 ${H} Z" fill="#a3b9a1"/><rect x="0" y="${H}" width="400" height="${200 - H}" fill="#86a862"/>`;
    for (const o of oggetti.slice().sort((a, b) => (b.sentiero ? 1e9 : b.distanza || 0) - (a.sentiero ? 1e9 : a.distanza || 0))){
      const rr = rel(o.gradi), mezza = o.da !== undefined ? (o.a - o.da) / 2 : 0; if (Math.abs(rr) > FOV / 2 + 12 + mezza) continue;
      if (o.sentiero){
        // un sentiero a terra: dai piedi di chi guarda fino all'orizzonte, verso o.gradi
        if (Math.abs(rr) > 88) continue;
        const xo = x(rr), cls = segni[o.id] ? `ogg sentiero ${segni[o.id]}` : "ogg sentiero";
        s += `<g class="${cls}" data-id="${o.id}"><polygon points="${200 - 26},200 ${200 + 26},200 ${xo + 3},${H} ${xo - 3},${H}" fill="#cdb084" stroke="#a5875b" stroke-width="1.2"/></g>`;
        if (segni[o.id]) s += `<text x="${Math.max(12, Math.min(388, xo))}" y="${H - 6}" font-size="22" text-anchor="middle">${segni[o.id] === "giusto" ? "✅" : "❌"}</text>`;
        continue;
      }
      if (o.da !== undefined){
        // fascia a terra: più è vicina, più è alta e in basso
        const x1 = x(rel(o.gradi) + (o.da - o.gradi)), x2 = x(rel(o.gradi) + (o.a - o.gradi));
        const t = Math.max(0, Math.min(1, o.vicino / 100)), alto = H + 2 + t * 10, basso = H + 14 + (1 - t) * 52;
        s += `<g class="ogg fascia" data-id="${o.id}"><rect x="${x1}" y="${alto}" width="${Math.max(2, x2 - x1)}" height="${basso - alto}" fill="${o.colore}" stroke="${o.bordo}" stroke-width="1.2" rx="3"/>`;
        const vx = Math.max(x1 + 12, Math.min(x2 - 12, x(rr)));
        if (x2 - x1 > 18) s += `<text x="${vx}" y="${(alto + basso) / 2 + 7}" font-size="${Math.min(22, 10 + (basso - alto) / 4)}" text-anchor="middle">${o.icona}</text>`;
        s += `</g>`;
        continue;
      }
      const size = o.distanza ? Math.max(18, Math.min(56, 1400 / o.distanza)) : 44;
      const cls = segni[o.id] ? `ogg ${segni[o.id]}` : "ogg";
      s += `<g class="${cls}" data-id="${o.id}"><text x="${x(rr)}" y="${H + 14}" font-size="${size}" text-anchor="middle">${o.icona}</text></g>`;
      if (segni[o.id]) s += `<text x="${x(rr)}" y="${H - size}" font-size="22" text-anchor="middle">${segni[o.id] === "giusto" ? "✅" : "❌"}</text>`;
    }
    // nastro della bussola (non c'è con nastro "nessuno")
    if (nastro !== "nessuno") s += `<rect x="0" y="0" width="400" height="30" fill="#1d2a24" opacity=".88"/>`;
    if (nastro !== "nessuno") for (let d = Math.floor(dir - FOV / 2) - 1; d <= dir + FOV / 2 + 1; d++){
      const b = norm(d), px = x(d - dir);
      if (nastro === "lettere"){
        if (b % 45 === 0){
          const dd = DIREZIONI.find(k => k.gradi === b);
          s += `<line x1="${px}" y1="30" x2="${px}" y2="22" stroke="#fff" stroke-width="1.5"/>`;
          s += `<text x="${px}" y="17" font-size="${dd.sigla.length > 1 ? 12 : 15}" font-weight="700" text-anchor="middle" fill="${b === 0 ? "#ff7b6b" : "#fff"}">${dd.sigla}</text>`;
        } else if (b % 15 === 0) s += `<line x1="${px}" y1="30" x2="${px}" y2="26" stroke="#fff" stroke-width=".8"/>`;
      } else {
        const L = b % 10 === 0 ? 9 : b % 5 === 0 ? 6 : 3;
        s += `<line x1="${px}" y1="30" x2="${px}" y2="${30 - L}" stroke="#fff" stroke-width="${b % 10 === 0 ? 1 : .6}"/>`;
        if (b % 10 === 0){ const lbl = {0: "N", 90: "E", 180: "S", 270: "O"}[b] ?? b; s += `<text x="${px}" y="13" font-size="10" font-weight="700" text-anchor="middle" fill="${b === 0 ? "#ff7b6b" : "#fff"}">${lbl}</text>`; }
      }
    }
    s += `<line x1="200" y1="30" x2="200" y2="200" stroke="#ff5a36" stroke-width="1" opacity=".55"/><path d="M193 30 L200 38 L207 30 Z" fill="#ff5a36"/>`;
    svg.innerHTML = s;
    onGira(dir);
  }

  // girarsi
  el.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { dir = norm(dir + Number(b.dataset.g)); disegna(); });
  let trascina = null, mosso = false;
  svg.addEventListener("pointerdown", e => { trascina = {x: e.clientX, d: dir}; mosso = false; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener("pointermove", e => {
    if (!trascina) return;
    const dx = e.clientX - trascina.x; if (Math.abs(dx) > 6) mosso = true;
    dir = norm(trascina.d - dx / svg.getBoundingClientRect().width * FOV); disegna();
  });
  svg.addEventListener("pointerup", e => {
    const era = trascina; trascina = null;
    if (!era || mosso) return;
    // un tocco senza trascinare = scelta di un oggetto
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    let migliore = null;
    for (const o of oggetti){
      let d;
      if (o.sentiero){
        // distanza dal segmento piedi → orizzonte
        const rr = rel(o.gradi); if (Math.abs(rr) > 88) continue;
        const ax = 200, ay = 200, bx = x(rr), by = 130, t = Math.max(0, Math.min(1, ((p.x - ax) * (bx - ax) + (p.y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
        d = Math.hypot(p.x - (ax + t * (bx - ax)), p.y - (ay + t * (by - ay)));
        if (p.y < 125) continue;
      } else {
        d = Math.abs(x(rel(o.gradi)) - p.x); if (p.y <= 60) continue;
      }
      if (d < 30 && (!migliore || d < migliore.d)) migliore = {o, d};
    }
    if (migliore) onTocca(migliore.o);
  });
  const tasti = e => { if (!document.body.contains(el)) return document.removeEventListener("keydown", tasti); if (e.key === "ArrowLeft"){ dir = norm(dir - 10); disegna(); } if (e.key === "ArrowRight"){ dir = norm(dir + 10); disegna(); } };
  document.addEventListener("keydown", tasti);

  disegna();
  return {
    evidenzia(id, tipo){ segni[id] = tipo; disegna(); },
    pulisci(){ for (const k in segni) delete segni[k]; disegna(); },
    direzione: () => dir,
    distruggi(){ document.removeEventListener("keydown", tasti); el.innerHTML = ""; },
  };
}
