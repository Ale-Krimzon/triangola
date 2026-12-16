// I pezzi delle missioni sul campo (sezioni 6, 7 e 8).
//
//   cartaNavigatore(el, campo, opzioni)   la carta con gli strumenti del navigatore:
//       📐 goniometro   due tocchi: angolo sulla griglia e distanza
//       🧒 esploratore  segna dove pensi che sia l'esploratore
//       ✏️ retta        tocca un punto e scrivi l'angolo sulla griglia: traccia una retta (sezione 8)
//   marciaEsploratore(el, campo, opzioni)  il paesaggio in prima persona con la bussola:
//       ci si gira, si scrivono i metri (o i doppi passi) e si cammina dritto davanti a sé

import {generatore} from "./caso.js";
import {scenaConBussola} from "./bussola.js";
import {tastierino} from "./tasti.js";
import {campoSvg, inMetriCampo, angoloGriglia, dist, cammina, visibili, davanti, azimutTra, OSTACOLI, frecciaSvg} from "./campo.js";

const tre = g => String(Math.round(g) % 360).padStart(3, "0");
const COLORI = ["#c62828", "#1f6fb3", "#2e7d32", "#7b1fa2"];

// scala: es. 10000 → il goniometro dà la distanza in centimetri sulla carta, da trasformare in metri (sezione 10)
// segnaBandiera: in più lo strumento «🚩 Segna la bandiera» (sezione 9)
export function cartaNavigatore(el, campo, {partenza = true, bandiera = true, rette = false, esploratore = true, scala = null, segnaBandiera = false} = {}){
  let modo = "goniometro", gon = {a: null, b: null}, marcatore = null, lineeTracciate = [], puntoRetta = null, bandieraSegnata = null;
  const strumenti = [["goniometro", "📐 Goniometro"], ...(esploratore ? [["esploratore", "🧒 Segna l'esploratore"]] : []), ...(rette ? [["retta", "✏️ Traccia una retta"]] : []), ...(segnaBandiera ? [["bandiera", "🚩 Segna la bandiera"]] : [])];
  el.innerHTML = `<div class="carta-nav">
      <div class="schede strumenti">${strumenti.map(([m, t]) => `<button class="btn" data-m="${m}">${t}</button>`).join("")}</div>
      <div class="campo-box"></div>
      <div class="lettura" aria-live="polite"></div>
      <div class="retta-box"></div>
      <div class="rette-elenco"></div>
      ${campo.X || campo.D ? `<details class="freccia-pannello" open><summary>🧭 La freccia del nord${campo.D ? " (e del nord magnetico)" : ""} di questa carta, sul goniometro</summary><div class="freccia-box">${frecciaSvg(campo.X, campo.D)}</div></details>` : ""}
    </div>`;
  const box = el.querySelector(".campo-box"), lettura = el.querySelector(".lettura");
  const aggancio = p => {
    const punti = [...campo.punti, ...(partenza ? [campo.partenza] : []), ...(bandiera ? [campo.bandiera] : []), ...(marcatore ? [marcatore] : [])];
    let migliore = null;
    for (const q of punti){ const d = dist(p, q); if (d < 40 && (!migliore || d < migliore.d)) migliore = {q, d}; }
    return migliore ? {x: migliore.q.x, y: migliore.q.y} : p;
  };
  const spiega = {
    goniometro: "Tocca il centro del goniometro (un punto di riferimento, la partenza…), poi la direzione: leggi l'angolo sulla griglia e la distanza.",
    esploratore: "Tocca la carta dove pensi che sia l'esploratore.",
    bandiera: "Tocca la carta dove pensi che sia la bandiera: dove si incrociano le rette.",
    retta: "Tocca il punto da cui parte la retta (per esempio un punto di riferimento), poi scrivi l'angolo sulla griglia.",
  };
  function disegna(){
    box.innerHTML = campoSvg(campo, {partenza, bandiera, scala, rette: lineeTracciate, goniometro: modo === "goniometro" ? gon : null,
      segni: [...(marcatore ? [{...marcatore, testo: "🧒", grande: true}] : []), ...(bandieraSegnata ? [{...bandieraSegnata, testo: "🚩", grande: true}] : []), ...(puntoRetta ? [{...puntoRetta, testo: "📍"}] : [])]});
    el.querySelectorAll("[data-m]").forEach(b => b.classList.toggle("primario", b.dataset.m === modo));
    if (modo === "goniometro" && gon.a && gon.b) lettura.innerHTML = `📐 Angolo sulla griglia: <b>${tre(angoloGriglia(gon.a, gon.b))}°</b> · ${scala ? `sulla carta: <b>${(dist(gon.a, gon.b) / (scala / 100)).toLocaleString("it-IT", {maximumFractionDigits: 1, minimumFractionDigits: 1})} cm</b> (scala 1:${scala.toLocaleString("it-IT")})` : `distanza: <b>${Math.round(dist(gon.a, gon.b) / 5) * 5} m</b>`}`;
    else lettura.innerHTML = `<span class="hint">${spiega[modo]}</span>`;
    el.querySelector(".rette-elenco").innerHTML = lineeTracciate.length ? `<div class="row">${lineeTracciate.map((r, i) => `<button class="btn piccolo" data-cancella="${i}" style="border-color:${r.colore};color:${r.colore}">✖ retta a ${tre(r.angolo)}°</button>`).join("")}</div>` : "";
    el.querySelectorAll("[data-cancella]").forEach(b => b.onclick = () => { lineeTracciate.splice(Number(b.dataset.cancella), 1); disegna(); });
  }
  el.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { modo = b.dataset.m; puntoRetta = null; el.querySelector(".retta-box").innerHTML = ""; disegna(); });
  box.addEventListener("click", e => {
    const svg = box.querySelector("svg"); if (!svg) return;
    const p = inMetriCampo(svg, e);
    if (modo === "goniometro"){
      if (!gon.a || gon.b) gon = {a: aggancio(p), b: null};
      else gon.b = aggancio(p);
    } else if (modo === "esploratore") marcatore = p;
    else if (modo === "bandiera") bandieraSegnata = p;
    else if (modo === "retta"){
      puntoRetta = aggancio(p);
      const rb = el.querySelector(".retta-box");
      rb.innerHTML = `<p class="centro">Angolo sulla griglia della retta:</p><div class="tastiera-box"></div>`;
      tastierino(rb.querySelector(".tastiera-box"), {cifre: 3, tre: true, unita: "°", onInvio: n => {
        lineeTracciate.push({p: puntoRetta, angolo: n % 360, colore: COLORI[lineeTracciate.length % COLORI.length]});
        puntoRetta = null; rb.innerHTML = ""; disegna();
      }});
    }
    disegna();
  });
  disegna();
  return {marcatore: () => marcatore, rette: () => lineeTracciate, bandiera: () => bandieraSegnata};
}

// passo: metri di un doppio passo (sezione 7), oppure null per scrivere i metri
// linea: {da, a} la linea dritta da seguire (metodo dei 90°): dopo il secondo tratto di lato
//        l'esploratore sa, a parole, se è tornato sulla linea
// bandieraSempre: la bandiera si vede da lontano (sezione 9); arrivo: false = arrivare alla bandiera non finisce il gioco
// La bussola indica il nord magnetico (campo.D): le letture dell'esploratore sono azimut magnetici.
export function marciaEsploratore(el, campo, {seme = "campo", passo = null, partenza = campo.partenza, inizio = 0, onArrivo, mostraPosizione = false, linea = null, bandieraSempre = false, arrivo = true} = {}){
  const D = campo.D || 0;
  let pos = {...partenza}, dir = inizio, ghiera = 0, tratti = 0, urti = 0, metri = 0, finito = false;
  const percorso = [{...pos}];
  el.innerHTML = `<div class="marcia">
      <div class="quiz-testa"><span>Tratti: <b class="m-tratti">0</b> · urti: <b class="m-urti">0</b></span><span>Metri: <b class="m-metri">0</b></span></div>
      <div class="m-scena"></div>
      <p class="m-davanti" aria-live="polite"></p>
      <div class="m-esito" aria-live="polite"></div>
      <details class="m-diario" hidden><summary>📋 I tuoi tratti</summary><ol></ol></details>
      <p class="centro m-domanda">${passo ? `Quanti <b>doppi passi</b>? (Il tuo doppio passo è <b>${passo.toLocaleString("it-IT")} m</b>.)` : "Quanti <b>metri</b> cammini dritto davanti a te?"}</p>
      <div class="tastiera-box"></div>
    </div>`;
  const $ = s => el.querySelector(s);
  let scena, lati = 0;
  const azLinea = linea ? azimutTra(campo, linea.da, linea.a) : 0;
  // distanza di p dalla linea dritta
  const fuoriLinea = p => {
    const {da, a} = linea, L = dist(da, a);
    return Math.abs((a.x - da.x) * (da.y - p.y) - (da.x - p.x) * (a.y - da.y)) / L;
  };
  function mostraScena(){
    scena = scenaConBussola($(".m-scena"), generatore(seme), {oggetti: visibili(campo, pos, {bandieraSempre}), gradi: true, inizio: dir, ghiera, seme, declinazione: D,
      onGira: d => { $(".m-davanti").innerHTML = `👀 Davanti a te: ${davanti(campo, pos, d).testo}`; }});
  }
  mostraScena();
  const t = tastierino($(".tastiera-box"), {cifre: 4, unita: passo ? " doppi passi" : " m", onInvio: n => {
    if (finito || !n) return;
    dir = scena.pano.direzione(); ghiera = scena.bussola.ghiera();
    const m = passo ? n * passo : n;
    const ris = cammina(campo, pos, dir, m);
    tratti++; metri += ris.fatti;
    if (ris.urto) urti++;
    pos = ris.pos; percorso.push({...pos});
    $(".m-tratti").textContent = tratti; $(".m-urti").textContent = urti; $(".m-metri").textContent = Math.round(metri);
    const d = dist(pos, campo.bandiera);
    let msg = `🚶 Hai camminato verso ${tre(dir - D + 360)}° per ${Math.round(ris.fatti)} m${passo ? ` (${n} doppi passi)` : ""}.`;
    if (ris.urto) msg = `🛑 Ti sei fermato dopo ${Math.round(ris.fatti)} m${passo ? ` (circa ${Math.round(ris.fatti / passo)} doppi passi)` : ""}: davanti c'è ${ris.urto === "bordo" ? "il recinto del campo" : OSTACOLI[ris.urto].nome}. Dillo al navigatore.`;
    if (linea){
      // tratto di lato: a destra (+) o a sinistra (−) della linea. Si dice se si è tornati sulla linea
      // solo quando si torna dalla parte opposta (i passi di lato si possono fare a pezzi)
      const rel = ((dir - azLinea + 540) % 360) - 180, scarto = Math.abs(rel), lato = Math.sign(rel);
      const ritorno = scarto > 60 && scarto < 120 && lati && lato !== lati;
      if (scarto > 60 && scarto < 120) lati = lato;
      if (ritorno && !ris.urto){
        const f = fuoriLinea(pos);
        msg += f < 10 ? " 📏 Sei di nuovo sulla linea dritta: quasi esatto!" : f < 30 ? " 📏 Sei vicino alla linea dritta, un po' fuori: pochi passi di differenza." : " 📏 Sei lontano dalla linea dritta: hai rifatto gli stessi passi del primo tratto di lato?";
      }
    }
    // il diario dei tratti: azimut e distanza, uno per uno
    const quanto = passo ? `${ris.urto ? Math.round(ris.fatti / passo) : n} doppi passi (${Math.round(ris.fatti)} m)` : `${Math.round(ris.fatti)} m`;
    const riga = document.createElement("li");
    riga.innerHTML = `<b>${tre(dir - D + 360)}°</b> · ${quanto}${ris.urto ? ` <span class="m-urto">🛑 fermato davanti ${ris.urto === "bordo" ? "al recinto" : `a ${OSTACOLI[ris.urto].nome}`}: ne avevi scritti ${n}</span>` : ""}`;
    $(".m-diario ol").appendChild(riga);
    $(".m-diario").hidden = false; $(".m-diario").open = true;
    if (mostraPosizione) msg += ` Ora sei nel quadretto ${String.fromCharCode(65 + Math.floor(pos.x / 100))}${Math.floor(pos.y / 100) + 1}.`;
    t.svuota();
    if (arrivo && d <= 25){
      finito = true;
      $(".m-esito").innerHTML = `<div class="msg bene">🚩 Sei arrivato alla bandiera!</div>`;
      t.blocca(true);
      return setTimeout(() => onArrivo({tratti, urti, metri, percorso}), 900);
    }
    $(".m-esito").innerHTML = `<div class="msg ${ris.urto ? "avviso" : ""}">${msg}${d < 150 ? " Vedi la bandiera 🚩!" : ""}</div>`;
    mostraScena();
  }});
  return {posizione: () => pos, percorso: () => percorso};
}
