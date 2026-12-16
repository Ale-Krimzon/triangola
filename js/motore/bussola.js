// La bussola da orientamento, vista dall'alto, con la basetta che punta in avanti.
// Usata nella sezione 2 (e riutilizzabile dopo).
//
//   bussolaSvg({ago, ghiera, parti, colori})  → stringa SVG
//     ago      dove punta la parte rossa dell'ago, in gradi sullo schermo (0 = in alto, verso la freccia di direzione)
//     ghiera   la direzione che si legge all'indice, in gradi (0 = N, 90 = E…): la ghiera è girata di conseguenza
//     parti    true = ogni parte si può toccare (data-parte="…")
//     colori   {parte: colore} per evidenziare delle parti, es. {ago: "#ffb300"}
//
//   creaBussola(el, {ghiera, gradi, onCambia})  → bussola "viva" con i pulsanti per girare la ghiera
//     gradi = true: ghiera con i gradi, pulsanti da 1° e 10° e la lente per leggere il grado esatto
//     .gira(dir)      chi gioca guarda verso dir (gradi): l'ago si sposta di conseguenza
//     .ghiera()       la lettura all'indice (gradi)
//     .rossoInCasa()  true se l'ago è dentro la freccia di orientamento
//
//   scenaConBussola(el, r, {oggetti, onTocca})  → panorama senza nastro + bussola viva, collegati
//     r = generatore di numeri casuali (motore/caso.js); senza oggetti mette alberi e case a caso

import {DIREZIONI, norm} from "./direzioni.js";
import {creaPanorama} from "./panorama.js";

// Le parti, con il nome usato nella teoria
export const PARTI = [
  {id: "freccia", nome: "Freccia di direzione", serve: "indica dove vuoi andare: la punti verso la meta"},
  {id: "indice", nome: "Indice", serve: "è il segno dove si legge la direzione sulla ghiera"},
  {id: "ghiera", nome: "Ghiera girevole", serve: "si gira con le dita e porta le lettere dei punti cardinali"},
  {id: "ago", nome: "Ago magnetico", serve: "la sua punta rossa indica sempre il nord"},
  {id: "casa", nome: "Freccia di orientamento («casa»)", serve: "è la «casa» in cui si mette la punta rossa dell'ago"},
  {id: "meridiane", nome: "Linee meridiane", serve: "sono parallele alla casa e servono per usare la bussola sulla carta"},
  {id: "righello", nome: "Righello", serve: "serve a misurare le distanze sulla carta"},
  {id: "basetta", nome: "Basetta", serve: "è la base trasparente su cui è montato tutto"},
];
export const parte = id => PARTI.find(p => p.id === id);

const CY = 25;            // centro della ghiera
const R_GHIERA = 59, R_CAPSULA = 39;

export function bussolaSvg({ago = 0, ghiera = 0, parti = false, colori = {}, gradi = false} = {}){
  const c = (id, normale) => colori[id] || normale;
  const tocca = id => parti ? ` data-parte="${id}" class="parte"` : ` data-pz="${id}"`;
  const spesso = id => colori[id] ? 3 : 0;
  let s = `<svg viewBox="-72 -114 144 222" class="bussola-svg" role="img" aria-label="Bussola da orientamento">`;
  // basetta
  s += `<rect${tocca("basetta")} x="-62" y="-108" width="124" height="208" rx="12" fill="${c("basetta", "#e3eef5")}" stroke="#26241f" stroke-width="1.4"/>`;
  // righello sul bordo sinistro
  s += `<g${tocca("righello")}><rect x="-62" y="-100" width="11" height="192" fill="${colori.righello ? colori.righello : "transparent"}" opacity="${colori.righello ? .55 : 1}"/>`;
  for (let y = -96; y <= 88; y += 6) s += `<line x1="-62" y1="${y}" x2="${(y + 96) % 30 === 0 ? -53 : -57}" y2="${y}" stroke="#26241f" stroke-width=".8"/>`;
  s += `</g>`;
  // freccia di direzione e linea verso l'indice
  s += `<g${tocca("freccia")}><polygon points="0,-104 14,-78 5,-78 5,-58 -5,-58 -5,-78 -14,-78" fill="${c("freccia", "#c9581f")}" stroke="${colori.freccia ? "#26241f" : "none"}" stroke-width="${spesso("freccia")}"/></g>`;
  s += `<line x1="0" y1="-58" x2="0" y2="${CY - R_GHIERA - 8}" stroke="#c9581f" stroke-width="1.5" stroke-dasharray="3 3" pointer-events="none"/>`;
  // ghiera (gira: la lettura «ghiera» sta in alto, all'indice)
  s += `<g${tocca("ghiera")}><circle cx="0" cy="${CY}" r="${R_GHIERA}" fill="${c("ghiera", "#26241f")}"/></g>`;
  s += `<g transform="rotate(${-ghiera} 0 ${CY})" pointer-events="none">`;
  const bianco = colori.ghiera ? "#26241f" : "#fff";
  if (gradi){
    // ghiera con i gradi: un segno ogni 5°, più lungo ogni 10°, numeri ogni 30° e lettere N, E, S, O
    for (let g = 0; g < 360; g += 5){
      const a = g * Math.PI / 180, r1 = R_GHIERA - 1.5, r2 = R_GHIERA - (g % 10 ? 4 : 7);
      s += `<line x1="${r1 * Math.sin(a)}" y1="${CY - r1 * Math.cos(a)}" x2="${r2 * Math.sin(a)}" y2="${CY - r2 * Math.cos(a)}" stroke="${bianco}" stroke-width="${g % 10 ? .6 : 1}"/>`;
    }
    for (let g = 0; g < 360; g += 30){
      const a = g * Math.PI / 180, r = R_GHIERA - 13;
      const x = r * Math.sin(a), y = CY - r * Math.cos(a);
      const testo = {0: "N", 90: "E", 180: "S", 270: "O"}[g] ?? g;
      s += `<text x="${x}" y="${y + 3}" font-size="${g % 90 ? 7.5 : 10.5}" font-weight="700" text-anchor="middle" fill="${g === 0 ? "#ff8a7a" : bianco}" transform="rotate(${g} ${x} ${y})">${testo}</text>`;
    }
  } else for (let g = 0; g < 360; g += 15){
    if (g % 45 === 0) continue;   // sulle 8 direzioni c'è la lettera
    const a = g * Math.PI / 180, r1 = R_GHIERA - 2, r2 = R_GHIERA - 6;
    s += `<line x1="${r1 * Math.sin(a)}" y1="${CY - r1 * Math.cos(a)}" x2="${r2 * Math.sin(a)}" y2="${CY - r2 * Math.cos(a)}" stroke="${bianco}" stroke-width="1"/>`;
  }
  if (!gradi) for (const d of DIREZIONI){
    const a = d.gradi * Math.PI / 180, r = R_GHIERA - 10;
    const x = r * Math.sin(a), y = CY - r * Math.cos(a);
    s += `<text x="${x}" y="${y + (d.gradi % 90 ? 3 : 4)}" font-size="${d.gradi % 90 ? 8.5 : 11.5}" font-weight="700" text-anchor="middle" fill="${d.gradi === 0 ? "#ff8a7a" : colori.ghiera ? "#26241f" : "#fff"}" transform="rotate(${d.gradi} ${x} ${y})">${d.sigla}</text>`;
  }
  s += `</g>`;
  // indice: il segno in alto sulla ghiera
  s += `<g${tocca("indice")}><circle cx="0" cy="${CY - R_GHIERA - 4}" r="8" fill="${colori.indice ? colori.indice : "transparent"}"/><polygon points="-5,${CY - R_GHIERA - 8} 5,${CY - R_GHIERA - 8} 0,${CY - R_GHIERA}" fill="#c9581f" stroke="#26241f" stroke-width="${colori.indice ? 1 : 0}"/></g>`;
  // capsula, linee meridiane e casa (girano con la ghiera)
  s += `<circle cx="0" cy="${CY}" r="${R_CAPSULA}" fill="#f4f9fb" pointer-events="none"/>`;
  s += `<g transform="rotate(${-ghiera} 0 ${CY})">`;
  s += `<g${tocca("meridiane")}>`;
  for (const x of [-24, -12, 12, 24]){
    const h = Math.sqrt(R_CAPSULA * R_CAPSULA - x * x) - 2;
    s += `<line x1="${x}" y1="${CY - h}" x2="${x}" y2="${CY + h}" stroke="${c("meridiane", "#9ab6c8")}" stroke-width="${colori.meridiane ? 2.5 : 1}"/>`;
    if (parti) s += `<line x1="${x}" y1="${CY - h}" x2="${x}" y2="${CY + h}" stroke="transparent" stroke-width="9"/>`;
  }
  s += `</g>`;
  s += `<g${tocca("casa")}><polygon points="0,${CY - 33} 9,${CY - 17} 4,${CY - 17} 4,${CY + 29} -4,${CY + 29} -4,${CY - 17} -9,${CY - 17}" fill="${colori.casa ? colori.casa : "rgba(255,255,255,0.01)"}" stroke="#c62828" stroke-width="1.6"/></g>`;
  s += `</g>`;
  // ago magnetico
  s += `<g${tocca("ago")} transform="rotate(${ago} 0 ${CY})">`;
  if (parti) s += `<rect x="-7" y="${CY - 33}" width="14" height="66" fill="transparent"/>`;
  s += `<polygon points="0,${CY - 31} 5,${CY} -5,${CY}" fill="${colori.ago ? colori.ago : "#d32f2f"}" stroke="${colori.ago ? "#26241f" : "none"}"/><polygon points="0,${CY + 31} 5,${CY} -5,${CY}" fill="#fff" stroke="#26241f" stroke-width=".8"/>`;
  s += `</g><circle cx="0" cy="${CY}" r="2.2" fill="#26241f" pointer-events="none"/>`;
  return s + `</svg>`;
}

// Differenza tra due direzioni, da 0 a 180
export const scarto = (a, b) => { const d = Math.abs(norm(a) - norm(b)) % 360; return d > 180 ? 360 - d : d; };

// declinazione: gradi tra nord vero e nord magnetico (positiva = est). L'ago indica il nord MAGNETICO.
export function creaBussola(el, {ghiera = 0, ghieraMobile = true, gradi = false, declinazione = 0, onCambia = () => {}} = {}){
  let dir = 0, g = ghiera;
  const passi = gradi ? [-10, -1, 1, 10] : [-45, 45];
  const nome = p => gradi ? (p < 0 ? `⟲ ${-p}°` : `${p}° ⟳`) : (p < 0 ? "⟲ ghiera" : "ghiera ⟳");
  el.innerHTML = `<div class="bussola-box">
      <div class="bussola-disegno"></div>
      ${gradi ? `<div class="lente-box" aria-hidden="true"></div>` : ""}
      ${ghieraMobile ? `<div class="bussola-giro">
        ${passi.map(p => `<button class="btn" data-ghiera="${p}" aria-label="Gira la ghiera ${p < 0 ? "a sinistra" : "a destra"}${gradi ? ` di ${Math.abs(p)} gradi` : ""}">${nome(p)}</button>`).join("")}
      </div>` : ""}
    </div>`;
  const disegno = el.querySelector(".bussola-disegno"), lente = el.querySelector(".lente-box");
  // l'ago indica il nord: se guardo verso dir, il nord è a -dir rispetto alla freccia di direzione
  const ridisegna = () => {
    disegno.innerHTML = bussolaSvg({ago: norm(declinazione - dir), ghiera: g, gradi});
    if (lente) lente.innerHTML = lenteSvg(g);
  };
  el.querySelectorAll("[data-ghiera]").forEach(b => b.onclick = () => { g = norm(g + Number(b.dataset.ghiera)); ridisegna(); onCambia(g); });
  ridisegna();
  return {
    gira(d){ dir = d; ridisegna(); },
    ghiera: () => g,
    imposta(v){ g = norm(v); ridisegna(); },
    rossoInCasa: (tolleranza = 20) => scarto(dir - declinazione, g) <= tolleranza,
  };
}

// La lente sopra l'indice: la ghiera vista da vicino, per leggere il grado esatto
export function lenteSvg(g){
  let s = `<svg viewBox="0 0 200 40" class="lente-svg" role="img" aria-label="Lente sull'indice della ghiera">`;
  s += `<rect x="0" y="0" width="200" height="40" rx="8" fill="#26241f"/>`;
  for (let d = Math.floor(g) - 16; d <= Math.ceil(g) + 16; d++){
    const x = 100 + (d - g) * 6;
    if (x < 4 || x > 196) continue;
    const b = norm(d), L = b % 10 === 0 ? 12 : b % 5 === 0 ? 8 : 5;
    s += `<line x1="${x}" y1="40" x2="${x}" y2="${40 - L}" stroke="#fff" stroke-width="${b % 10 === 0 ? 1.4 : .8}"/>`;
    if (b % 10 === 0) s += `<text x="${x}" y="19" font-size="12" font-weight="700" text-anchor="middle" fill="${b === 0 ? "#ff8a7a" : "#fff"}">${String(b).padStart(3, "0")}</text>`;
  }
  s += `<line x1="100" y1="2" x2="100" y2="40" stroke="#ff7043" stroke-width="2"/><polygon points="94,0 106,0 100,7" fill="#ff7043"/>`;
  return s + `</svg>`;
}

const SFONDO = ["🌳", "🌲", "🏠", "⛰️", "🌳", "🪨"];

// Panorama + bussola, collegati: quando ti giri, l'ago si sposta
export function scenaConBussola(corpo, r, {oggetti, onTocca, onGira = () => {}, gradi = false, inizio, ghiera = 0, seme, declinazione = 0} = {}){
  corpo.innerHTML = `<div class="con-bussola"><div class="cb-pano"></div><div class="cb-bussola"></div></div>`;
  const b = creaBussola(corpo.querySelector(".cb-bussola"), {gradi, ghiera, declinazione});
  const ogg = oggetti || r.mescola(DIREZIONI).slice(0, 5).map((d, k) => ({id: k, icona: SFONDO[k], gradi: (d.gradi + 10 + r.intero(25)) % 360}));
  const p = creaPanorama(corpo.querySelector(".cb-pano"), {oggetti: ogg, seme: seme ?? String(r()), nastro: "nessuno", inizio: inizio ?? 10 * r.intero(36), onGira: d => { b.gira(d); onGira(d); }, onTocca, ...(gradi ? {passi: [-45, -10, -1, 1, 10, 45]} : {})});
  return {pano: p, bussola: b};
}
