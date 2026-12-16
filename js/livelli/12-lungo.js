// Sezione 12 · Allenamento «La bussola lungo il sentiero» (da soli)
// Sei al bivio con la carta sul terreno, vista dall'alto. La bussola è già appoggiata con il bordo
// lungo il sentiero che porta alla meta (freccia di direzione verso la meta).
//   1. Gira la ghiera finché le linee della bussola sono parallele ai meridiani (N verso il nord della carta).
//   2. Gira tutta la carta finché l'ago rosso entra nella casa (con la declinazione: l'ago resta D gradi
//      a destra, se est, o a sinistra, se ovest, della casa).
//   3. La freccia di direzione indica il sentiero vero: toccalo, fuori dalla carta.
// Angoli sullo schermo, in senso orario da «in alto»:
//   nord vero = nord; sentiero vero i = nord + az_i; carta girata di R (lato alto); griglia ruotata di X;
//   bussola B = R + az + X; N della ghiera = B − g; ago = nord + D. Carta orientata: R + X = nord.

import {casuale} from "../motore/caso.js";
import {norm} from "../motore/direzioni.js";
import {bussolaSvg, scarto} from "../motore/bussola.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {creaBivio, puntiSentiero} from "../motore/sentieri.js";

const f = v => Math.round(v * 10) / 10;
const TIPI = [{ruotata: false, declinazione: false}, {ruotata: true, declinazione: false}, {ruotata: false, declinazione: true}, {ruotata: true, declinazione: true}, {ruotata: true, declinazione: true}];
const K = 95 / 180;   // scala della carta nella scena

function cartaSvg(b){
  const h = 95;
  let s = `<rect x="${-h}" y="${-h}" width="${2 * h}" height="${2 * h}" fill="#f6f1e3" stroke="#26241f" stroke-width="1.5"/>`;
  for (let k = -h + 25; k < h; k += 25) s += `<line x1="${k}" y1="${-h}" x2="${k}" y2="${h}" stroke="#26241f" stroke-opacity=".1"/><line x1="${-h}" y1="${k}" x2="${h}" y2="${k}" stroke="#26241f" stroke-opacity=".1"/>`;
  s += `<clipPath id="taglio-lungo"><rect x="${-h}" y="${-h}" width="${2 * h}" height="${2 * h}"/></clipPath><g clip-path="url(#taglio-lungo)">`;
  s += `<g transform="rotate(${b.X})">`;
  for (let k = -200; k <= 200; k += 38) s += `<line x1="${k}" y1="-200" x2="${k}" y2="200" stroke="#1f78c8" stroke-width="1.2" stroke-opacity=".55" stroke-dasharray="7 4"/>`;
  s += `</g>`;
  for (const t of b.sentieri){
    const pts = puntiSentiero(b, t, 175).map(p => ({x: p.x * K, y: -p.y * K})), fine = pts.at(-1);
    s += `<polyline points="${pts.map(p => `${f(p.x)},${f(p.y)}`).join(" ")}" fill="none" stroke="#8a5a2b" stroke-width="2.6" stroke-dasharray="7 4"/>`;
    s += `<text x="${f(fine.x * .88)}" y="${f(fine.y * .88 + 6)}" font-size="16" text-anchor="middle">${t.meta.icona}</text>`;
  }
  s += `</g><circle r="3.5" fill="#26241f"/>`;
  // freccia del nord (+ nord magnetico) in un angolo
  s += `<g transform="translate(${h - 18} ${-h + 22}) rotate(${b.X})"><line y1="11" y2="-8" stroke="#c62828" stroke-width="2.5"/><polygon points="0,-15 5,-6 -5,-6" fill="#c62828"/></g>`;
  if (b.D) s += `<g transform="translate(${h - 18} ${-h + 22}) rotate(${b.X + b.D})"><line y1="11" y2="-12" stroke="#1f6fb3" stroke-width="1.6" stroke-dasharray="3 2"/></g>`;
  return s;
}

function scena(st, finale = null){
  const {b, R, nord, g} = st, s0 = b.sentieri[b.meta];
  const B = R + s0.az + b.X;
  let s = `<svg viewBox="-200 -200 400 400" class="orienta-svg" role="img" aria-label="Il bivio visto dall'alto, con la carta e la bussola">`;
  s += `<rect x="-200" y="-200" width="400" height="400" fill="#8fb36a"/>`;
  for (const t of b.sentieri){
    const a = (nord + t.az) * Math.PI / 180, giusto = finale && t.id === s0.id, scelto = finale && t.id === finale.scelto;
    s += `<line x1="0" y1="0" x2="${f(Math.sin(a) * 290)}" y2="${f(-Math.cos(a) * 290)}" stroke="${giusto ? "#2e7d32" : scelto ? "#c62828" : "#d2b48c"}" stroke-width="${giusto || scelto ? 18 : 16}" stroke-linecap="round" data-s="${t.id}"/>`;
  }
  s += `<g transform="rotate(${f(R)})">${cartaSvg(b)}</g>`;
  const k = .5;
  s += `<g transform="rotate(${f(B)}) translate(0 -50)"><svg x="${-72 * k}" y="${-114 * k}" width="${144 * k}" height="${222 * k}" viewBox="-72 -114 144 222" overflow="visible">`;
  s += bussolaSvg({ago: norm(nord + b.D - B), ghiera: g, gradi: true, colori: {meridiane: "#1f78c8"}}).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  s += `</svg></g>`;
  if (finale) s += `<g transform="rotate(${f(nord)})"><line x1="0" y1="190" x2="0" y2="-172" stroke="#c62828" stroke-width="2.5" stroke-dasharray="8 6" opacity=".75"/><polygon points="0,-192 9,-172 -9,-172" fill="#c62828"/></g>`;
  return s + `</svg>`;
}

function domanda(r, tipo, i){
  const b = creaBivio(r, tipo), s0 = b.sentieri[b.meta];
  const st = {b, R: 5 * r.intero(72), nord: 5 * r.intero(72), g: 5 * r.intero(72)};
  if (scarto(st.g, s0.az) < 25) st.g = norm(st.g + 100);
  if (scarto(st.R + b.X, st.nord) < 25) st.R = norm(st.R + 130);
  const dNota = b.D ? ` Declinazione <b>${Math.abs(b.D)}° ${b.D > 0 ? "est" : "ovest"}</b>: con la carta orientata l'ago rosso resta <b>${Math.abs(b.D)}° ${b.D > 0 ? "a destra" : "a sinistra"}</b> della casa.` : "";
  return {
    testo: `${i === 0 ? "La bussola è appoggiata lungo il sentiero che porta alla meta. <b>1.</b> Ghiera: linee della bussola parallele ai meridiani blu, N verso il nord della carta. <b>2.</b> Gira la carta finché il rosso entra nella casa. <b>3.</b> Tocca, fuori dalla carta, il sentiero vero indicato dalla freccia di direzione." : `Vai verso <b>${s0.meta.icona} ${s0.meta.nome}</b>: orienta la carta con la bussola lungo il sentiero e tocca il sentiero vero.`}${dNota}`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="orienta-box"></div>
        <div class="orienta-comandi">
          <div><span>Ghiera</span>${[-10, -1, 1, 10].map(p => `<button class="btn piccolo" data-ghiera="${p}">${p < 0 ? `⟲ ${-p}°` : `${p}° ⟳`}</button>`).join("")}</div>
          <div><span>Carta</span>${[-45, -10, -1, 1, 10, 45].map(p => `<button class="btn piccolo" data-carta="${p}">${p < 0 ? `⟲ ${-p}°` : `${p}° ⟳`}</button>`).join("")}</div>
        </div>
        <p class="hint centro">Quando la carta è orientata, tocca il sentiero vero (sull'erba, fuori dalla carta).</p>`;
      const box = corpo.querySelector(".orienta-box");
      const disegna = () => { box.innerHTML = scena(st); };
      corpo.querySelectorAll("[data-ghiera]").forEach(el => el.onclick = () => { st.g = norm(st.g + Number(el.dataset.ghiera)); disegna(); });
      corpo.querySelectorAll("[data-carta]").forEach(el => el.onclick = () => { st.R = norm(st.R + Number(el.dataset.carta)); disegna(); });
      disegna();
      box.onclick = e => {
        const svg = box.querySelector("svg"), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        if (Math.hypot(p.x, p.y) < 100) return;
        const ang = norm(Math.atan2(p.x, -p.y) * 180 / Math.PI);
        let scelto = null, migliore = 25;
        for (const t of b.sentieri){ const d = scarto(ang, st.nord + t.az); if (d < migliore){ migliore = d; scelto = t; } }
        if (!scelto) return;
        box.onclick = null;
        const e1 = scarto(st.R + s0.az + b.X - st.g, st.R + b.X), e2 = scarto(st.R + b.X, st.nord);
        box.innerHTML = scena(st, {scelto: scelto.id});
        let spiega;
        if (scelto.id !== s0.id) spiega = "Non è quello: il sentiero giusto è il verde. La freccia di direzione della bussola, con la carta orientata, punta proprio lì.";
        else if (e1 > 5) spiega = `Sentiero giusto, ma le linee della bussola non erano parallele ai meridiani (${Math.round(e1)}° di differenza): la carta non era orientata bene.`;
        else if (e2 > 5 && b.D && Math.abs(e2 - Math.abs(b.D)) <= 4) spiega = `Sentiero giusto, ma la carta era orientata sul nord <b>magnetico</b>: con la declinazione di ${Math.abs(b.D)}° l'ago doveva restare ${Math.abs(b.D)}° ${b.D > 0 ? "a destra" : "a sinistra"} della casa. Su un bivio con sentieri vicini avresti potuto sbagliare.`;
        else if (e2 > 5) spiega = `Sentiero giusto, ma la carta era girata di ${Math.round(e2)}° rispetto al nord vero (la freccia rossa tratteggiata).`;
        else spiega = `Carta orientata e sentiero giusto! Nota: la ghiera ora segna <b>${String(norm(Math.round(st.g))).padStart(3, "0")}°</b>, cioè l'azimut del sentiero${b.D ? ` (sulla bussola, con la declinazione, ${String(norm(Math.round(st.g - b.D))).padStart(3, "0")}°)` : ""}: hai fatto lo stesso conto del primo metodo, senza leggere un numero.`;
        rispondi(scelto.id === s0.id && e1 <= 5 && e2 <= 5, spiega);
      };
    },
  };
}

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: TIPI.map((t, i) => domanda(r, t, i)), minimo: 3});
}
