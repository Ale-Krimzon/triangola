// Sezione 5 · Missione «Battaglia topografica» (in coppia)
// Come la battaglia navale, ma su una carta vera: con lo stesso codice partita i due
// telefoni hanno la stessa carta (fiume, lago, rocce, luoghi). Ognuno pianta di nascosto
// le tende della sua pattuglia: una da 3 quadretti, una da 2, una da 1. Mai su acqua,
// roccia, ponti o luoghi.
// Poi, a turno, ci si spara le coordinate a voce. Chi riceve il colpo lo scrive sul suo
// telefono, che gli dice cosa rispondere: «Acqua» (con la direzione della tenda più vicina),
// «Colpita» o «Abbattuta». Sull'altra carta ognuno segna i propri colpi.
// Quando tutte le tende di un giocatore sono abbattute, il suo telefono mostra il codice
// risultato; il compagno lo scrive sul suo. Le stelle dipendono da quanti colpi sono serviti.

import {generatore} from "../motore/caso.js";
import {creaCarta, cartaSvg, nomeCella, tastiera, suTocco, stessa, direzioneVerso, TERRENO} from "../motore/reticolo.js";
import {DIREZIONI} from "../motore/direzioni.js";

const TENDE = [3, 2, 1];
const ARANCIO = "#c9581f";

export function avvia(el, api){
  const carta = creaCarta(generatore(`5.m1-${api.codice}`), {senza: ["⛺"]});
  const piantabile = q => carta.dentro(q.c, q.r) && (carta.tipo(q.c, q.r) === "prato" || carta.tipo(q.c, q.r) === "bosco") && !carta.luogoIn(q.c, q.r);
  const k = q => `${q.c},${q.r}`;

  // ---------- 1. piantare le tende ----------
  let tende = [];                  // {lun, celle: [{c, r}], colpite: Set}
  let verticale = false;
  const occupata = q => tende.some(t => t.celle.some(x => stessa(x, q)));
  const celleTenda = (q, lun, vert) => Array.from({length: lun}, (_, i) => vert ? {c: q.c, r: q.r + i} : {c: q.c + i, r: q.r});
  const prossima = () => TENDE.find(l => !tende.some(t => t.lun === l));   // la prossima tenda da piantare

  function piazza(){
    const lun = prossima();
    el.innerHTML = `<div class="missione">
        <div class="quiz-testa"><span>Battaglia topografica · pianta le tende</span><span>Codice ${api.codice}</span></div>
        <p class="domanda">${lun ? `Tocca il quadretto dove piantare la tenda da <b>${lun}</b> ${lun === 1 ? "quadretto" : "quadretti"}${lun > 1 ? ` (si allunga verso ${verticale ? "nord" : "est"})` : ""}.` : "Tende piantate! Quando siete pronti tutti e due, comincia la battaglia."}</p>
        <p class="hint">Non si piantano tende su acqua, roccia, ponti o luoghi. Tocca una tenda per toglierla. Non far vedere la carta al compagno!</p>
        <div class="reticolo-box">${cartaSvg(carta, {toccabile: true, evidenzia: tende.flatMap(t => t.celle.map(q => ({...q, colore: ARANCIO}))), segni: tende.flatMap(t => t.celle.map(q => ({...q, testo: "⛺"})))})}</div>
        <div id="esito" aria-live="polite"></div>
        <div class="row centro-row">
          <button class="btn" id="gira">↻ ${verticale ? "In verticale (verso nord)" : "In orizzontale (verso est)"}</button>
          <button class="btn" id="caso">🎲 A caso</button>
          <button class="btn primario" id="pronto" ${lun ? "disabled" : ""}>✅ Pronto!</button>
        </div>
      </div>`;
    el.querySelector("#gira").onclick = () => { verticale = !verticale; piazza(); };
    el.querySelector("#caso").onclick = () => { tende = aCaso(); piazza(); };
    el.querySelector("#pronto").onclick = () => { if (!prossima()) battaglia(); };
    suTocco(el.querySelector(".reticolo-box"), q => {
      const t = tende.find(t => t.celle.some(x => stessa(x, q)));
      if (t){ tende = tende.filter(x => x !== t); return piazza(); }
      if (!lun) return;
      const celle = celleTenda(q, lun, verticale);
      if (!celle.every(piantabile)) return el.querySelector("#esito").innerHTML = `<div class="msg avviso">Lì non ci sta: la tenda finirebbe ${celle.some(x => !carta.dentro(x.c, x.r)) ? "fuori dalla carta" : "su acqua, roccia, un ponte o un luogo"}.</div>`;
      if (celle.some(occupata)) return el.querySelector("#esito").innerHTML = `<div class="msg avviso">Lì c'è già un'altra tenda.</div>`;
      tende.push({lun, celle, colpite: new Set()});
      piazza();
    });
  }

  function aCaso(){
    const r = generatore(Math.random() + "");
    for (;;){
      const nuove = [];
      let ok = true;
      for (const lun of TENDE){
        let messa = false;
        for (let t = 0; t < 200 && !messa; t++){
          const celle = celleTenda({c: r.intero(carta.colonne), r: r.intero(carta.righe)}, lun, r() < .5);
          if (celle.every(piantabile) && !celle.some(q => nuove.some(n => n.celle.some(x => stessa(x, q))))){ nuove.push({lun, celle, colpite: new Set()}); messa = true; }
        }
        if (!messa){ ok = false; break; }
      }
      if (ok) return nuove;
    }
  }

  // ---------- 2. la battaglia ----------
  const ricevuti = new Map();     // colpi del compagno sulla mia carta: k → testo
  const sparati = new Map();      // i miei colpi sulla carta del compagno: k → {esito, sigla}
  let scheda = api.ruolo === "nav" ? "spara" : "ricevi";
  let selezione = null, fine = false;
  const abbattuteMie = () => tende.filter(t => t.colpite.size === t.lun).length;
  const abbattuteSue = () => [...sparati.values()].filter(v => v.esito === "abbattuta").length;

  function battaglia(){
    if (fine) return;
    el.innerHTML = `<div class="missione">
        <div class="quiz-testa"><span>Battaglia topografica</span><span>Codice ${api.codice}</span></div>
        <p class="hint">A turno, un colpo a testa: comincia ${api.ruolo === "nav" ? "tu, che sei il navigatore" : "il navigatore"}. Le coordinate si dicono a voce: prima la lettera, poi il numero.</p>
        <div class="schede">
          <button class="btn ${scheda === "spara" ? "primario" : ""}" data-s="spara">🎯 Spari tu</button>
          <button class="btn ${scheda === "ricevi" ? "primario" : ""}" data-s="ricevi">🛡️ Ti spara il compagno</button>
        </div>
        <div id="scheda"></div>
      </div>`;
    el.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { scheda = b.dataset.s; selezione = null; battaglia(); });
    scheda === "spara" ? schedaSpara() : schedaRicevi();
  }

  // carta del compagno: ci segno i miei colpi
  function schedaSpara(){
    const box = el.querySelector("#scheda");
    const segni = [...sparati].map(([kk, v]) => { const [c, r] = kk.split(",").map(Number); return {c, r, testo: v.esito === "acqua" ? (v.sigla || "•") : v.esito === "colpita" ? "🔥" : "❌", colore: "#1f6fb3"}; });
    box.innerHTML = `<p class="domanda">Tende abbattute: <b>${abbattuteSue()} di ${TENDE.length}</b>. ${selezione ? `Hai detto <b>${nomeCella(selezione.c, selezione.r)}</b>: cosa ti risponde il compagno?` : "Scegli dove sparare e tocca il quadretto, poi dillo al compagno."}</p>
      <div class="reticolo-box">${cartaSvg(carta, {toccabile: true, segni, evidenzia: selezione ? [{...selezione, colore: "#ffb300"}] : []})}</div>
      <div id="risposta"></div>
      <p class="hint">💧 con la sigla = acqua, e la direzione della tenda più vicina · 🔥 colpita · ❌ abbattuta</p>`;
    suTocco(box.querySelector(".reticolo-box"), q => { if (!sparati.has(k(q))){ selezione = q; schedaSpara(); } });
    if (!selezione) return;
    const ris = box.querySelector("#risposta");
    ris.innerHTML = `<div class="scelte">
        <button class="btn scelta" data-e="acqua">💧 Acqua</button>
        <button class="btn scelta" data-e="colpita">🔥 Colpita</button>
        <button class="btn scelta" data-e="abbattuta">❌ Abbattuta</button>
      </div>`;
    ris.querySelectorAll("[data-e]").forEach(b => b.onclick = () => {
      if (b.dataset.e !== "acqua"){ sparati.set(k(selezione), {esito: b.dataset.e}); selezione = null; return dopoColpo(); }
      ris.innerHTML = `<p>In che direzione è la tenda più vicina, secondo il compagno?</p>
        <div class="scelte lettere">${DIREZIONI.map(d => `<button class="btn scelta" data-g="${d.sigla}">${d.sigla}</button>`).join("")}</div>
        <p class="centro"><button class="link" data-g="">Non l'ha detto</button></p>`;
      ris.querySelectorAll("[data-g]").forEach(x => x.onclick = () => { sparati.set(k(selezione), {esito: "acqua", sigla: x.dataset.g}); selezione = null; dopoColpo(); });
    });
  }

  function dopoColpo(){
    if (abbattuteSue() >= TENDE.length){
      fine = true;
      el.innerHTML = `<div class="missione"><div class="fine"><h3>🎉 Hai abbattuto tutte le tende del compagno!</h3></div><div id="codice"></div></div>`;
      return api.chiediRisultato(el.querySelector("#codice"), `Ora sul telefono del compagno compare un <b>codice risultato</b> di 4 cifre: dipende da quanti colpi ti sono serviti. Fattelo dire e scrivilo qui.`);
    }
    scheda = "ricevi";
    battaglia();
    el.querySelector("#scheda").insertAdjacentHTML("afterbegin", `<div class="msg">Ora tocca al compagno: quando ti dice una coordinata, scrivila qui sotto.</div>`);
  }

  // la mia carta: il compagno mi spara, il telefono mi dice cosa rispondere
  function schedaRicevi(){
    const box = el.querySelector("#scheda");
    const segni = [...tende.flatMap(t => t.celle.map(q => ({...q, testo: t.colpite.has(k(q)) ? "🔥" : "⛺"}))),
      ...[...ricevuti.keys()].filter(kk => !tende.some(t => t.colpite.has(kk))).map(kk => { const [c, r] = kk.split(",").map(Number); return {c, r, testo: "•", colore: "#1f6fb3"}; })];
    box.innerHTML = `<p class="domanda">Le tue tende: abbattute <b>${abbattuteMie()} di ${TENDE.length}</b>. Il compagno dice una coordinata? Scrivila:</p>
      <div class="tastiera-box"></div>
      <div id="dire" aria-live="polite"></div>
      <div class="reticolo-box">${cartaSvg(carta, {segni, evidenzia: tende.flatMap(t => t.celle.map(q => ({...q, colore: t.colpite.size === t.lun ? "#9a927f" : ARANCIO})))})}</div>`;
    tastiera(box.querySelector(".tastiera-box"), {colonne: carta.colonne, righe: carta.righe, onScelta: (q, nome) => {
      const tenda = tende.find(t => t.celle.some(x => stessa(x, q)));
      let frase;
      if (tenda){
        tenda.colpite.add(k(q));
        frase = tenda.colpite.size === tenda.lun ? `❌ <b>Abbattuta!</b> Era la tenda da ${tenda.lun}.` : "🔥 <b>Colpita!</b>";
      } else {
        const rimaste = tende.flatMap(t => t.celle.filter(x => !t.colpite.has(k(x))));
        const vicina = rimaste.reduce((a, b) => Math.hypot(a.c - q.c, a.r - q.r) <= Math.hypot(b.c - q.c, b.r - q.r) ? a : b);
        const d = direzioneVerso(q, vicina);
        const terreno = carta.tipo(q.c, q.r);
        frase = `💧 <b>Acqua!</b> La tenda più vicina è a <b>${d.nome}</b> (${d.sigla}).${TERRENO[terreno].passa && terreno !== "ponte" ? "" : ` (In ${nome} c'è ${terreno === "roccia" ? "una parete di roccia" : `il ${TERRENO[terreno].nome}`}: lì una tenda non poteva starci!)`}`;
      }
      const gia = ricevuti.has(k(q));
      ricevuti.set(k(q), frase);
      if (abbattuteMie() >= TENDE.length){
        fine = true;
        const colpi = ricevuti.size, stelle = colpi <= 20 ? 3 : colpi <= 30 ? 2 : 1;
        return api.fine({stelle, superato: true, messaggio: `Di' al compagno: «${nome}: abbattuta! Hai vinto!». Gli sono serviti <b>${colpi} colpi</b> per trovare tutte le tue tende.`});
      }
      schedaRicevi();
      box.querySelector("#dire").innerHTML = `<div class="msg bene">Il compagno ha sparato in <b>${nome}</b>${gia ? " (ci aveva già sparato)" : ""}. Rispondigli: ${frase}</div>
        <p class="centro"><button class="btn primario" id="tocca-a-me">🎯 Ora tocca a me</button></p>`;
      box.querySelector("#tocca-a-me").onclick = () => { scheda = "spara"; battaglia(); };
    }});
  }

  piazza();
}
