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
import {campoSvg, inMetriCampo, angoloGriglia, dist, cammina, visibili, davanti, azimutTra, OSTACOLI, LINEE, frecciaSvg, incrocioLinee, quotaIn, vicinoLinea} from "./campo.js";
import {salita as pendioTra, quota as quotaR} from "./rilievo.js";

const tre = g => String(Math.round(g) % 360).padStart(3, "0");
const COLORI = ["#c62828", "#1f6fb3", "#2e7d32", "#7b1fa2"];

// scala: es. 10000 → il goniometro dà la distanza in centimetri sulla carta, da trasformare in metri (sezione 10)
// segnaBandiera: in più lo strumento «🚩 Segna la bandiera» (sezione 9)
// fissi: segni sempre disegnati (per esempio le tappe); bandieraIcona: al posto di 🚩
// utm: {e0, n0} la carta ha il reticolato con le coordinate UTM (sezione 19)
// segnaPunti: [{icona, nome}] in più uno strumento per segnare ciascuno di questi punti (per esempio le tappe
//             date con le coordinate); il goniometro si aggancia anche a loro
export function cartaNavigatore(el, campo, {partenza = true, bandiera = true, rette = false, esploratore = true, scala = null, segnaBandiera = false, fissi = [], bandieraIcona = "🚩", utm = null, segnaPunti = []} = {}){
  let modo = "goniometro", gon = {a: null, b: null}, marcatore = null, lineeTracciate = [], puntoRetta = null, bandieraSegnata = null;
  const puntiSegnati = segnaPunti.map(() => null);
  const strumenti = [["goniometro", "📐 Goniometro"], ...(esploratore ? [["esploratore", "🧒 Segna l'esploratore"]] : []), ...(rette ? [["retta", "✏️ Traccia una retta"]] : []), ...(segnaBandiera ? [["bandiera", "🚩 Segna la bandiera"]] : []),
    ...segnaPunti.map((q, i) => [`punto${i}`, `${q.icona} Segna ${q.nome}`])];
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
    const punti = [...campo.punti, ...(partenza ? [campo.partenza] : []), ...(bandiera ? [campo.bandiera] : []), ...(marcatore ? [marcatore] : []), ...(bandieraSegnata ? [bandieraSegnata] : []), ...puntiSegnati.filter(Boolean)];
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
  segnaPunti.forEach((q, i) => (spiega[`punto${i}`] = `Tocca la carta dove sta ${q.nome} (${q.icona}): trovala con le sue coordinate sul reticolato.`));
  if (utm) spiega.esploratore = "Tocca la carta dove sta l'esploratore: trovalo con le coordinate del suo GPS sul reticolato.";
  if (utm) spiega.bandiera = "Tocca la carta dove sta la bandiera: trovala con le sue coordinate sul reticolato.";
  function disegna(){
    box.innerHTML = campoSvg(campo, {partenza, bandiera, scala, bandieraIcona, utm, rette: lineeTracciate, goniometro: modo === "goniometro" ? gon : null,
      segni: [...fissi, ...(marcatore ? [{...marcatore, testo: "🧒", grande: true}] : []), ...(bandieraSegnata ? [{...bandieraSegnata, testo: "🚩", grande: true}] : []),
        ...puntiSegnati.map((q, i) => q && {...q, testo: segnaPunti[i].icona, grande: true}).filter(Boolean), ...(puntoRetta ? [{...puntoRetta, testo: "📍"}] : [])]});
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
    else if (modo.startsWith("punto")) puntiSegnati[Number(modo.slice(5))] = p;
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
  // fissi(lista): cambia i segni fissi (per esempio i lupi segnati) e ridisegna
  return {marcatore: () => marcatore, rette: () => lineeTracciate, bandiera: () => bandieraSegnata, punti: () => puntiSegnati, fissi: lista => { fissi = lista; disegna(); }};
}

// passo: metri di un doppio passo (sezione 7), oppure null per scrivere i metri
// linea: {da, a} la linea dritta da seguire (metodo dei 90°): dopo il secondo tratto di lato
//        l'esploratore sa, a parole, se è tornato sulla linea
// bandieraSempre: la bandiera si vede da lontano (sezione 9); arrivo: false = arrivare alla bandiera non finisce il gioco
// La bussola indica il nord magnetico (campo.D): le letture dell'esploratore sono azimut magnetici.
// Opzioni delle sezioni 13–17:
//   altimetro   mostra la quota dove si trova l'esploratore
//   salita      con i doppi passi: in salita il passo si accorcia, in discesa si allunga un poco
//   nebbia      si vede solo entro tanti metri (niente punti alti lontani)
//   errore      gradi massimi di errore della bussola a ogni tratto (nebbia, terreno difficile)
//   raggio      quanto vicino bisogna arrivare alla bandiera (default 25 m); bandieraVista: da quanto lontano si vede
//   tappe       [{x, y, nome, icona}] da raggiungere una dopo l'altra (l'ultima è la bandiera)
//   bandieraIcona  per esempio 🏠 il rifugio
//   pendenzaMax  (sezione 14) percentuale: un tratto che passa su un pendio più ripido conta come un urto
//   maxMetri    tratto più lungo che si può scrivere (in metri), per esempio 100 nella missione speciale
//   oggettiExtra  funzione(pos) → altre cose da vedere nel paesaggio ({id, icona, nome, gradi, distanza}),
//               per esempio i lupi della missione speciale
//   gps         {e0, n0, fuso, errore} (sezione 19): il pulsante 📡 GPS dà le coordinate UTM di dove sei,
//               con qualche metro di errore come un GPS vero
// Sentieri e torrenti (campo.linee) fermano il cammino quando li incontri: li hai trovati!
export function marciaEsploratore(el, campo, {seme = "campo", passo = null, partenza = campo.partenza, inizio = 0, onArrivo, mostraPosizione = false, linea = null, bandieraSempre = false, arrivo = true,
    altimetro = false, salita = false, nebbia = null, errore = 0, raggio = 25, bandieraVista = 150, tappe = null, bandieraIcona = "🚩", onTratto = null, pendenzaMax = null, gps = null,
    maxMetri = null, oggettiExtra = null} = {}){
  const D = campo.D || 0, casoErrore = generatore(`${seme}-errore`);
  if (window.__TRIANGOLA_TEST) Object.assign(window.__TRIANGOLA_TEST, {campo, pos: {...partenza}, passo, tappe});   // solo per i test automatici
  let tappa = 0;
  if (tappe) campo.bandiera = tappe[0];
  const icona = () => tappe ? (tappe[tappa].icona || "🚩") : bandieraIcona;
  let pos = {...partenza}, dir = inizio, ghiera = 0, tratti = 0, urti = 0, metri = 0, finito = false;
  const percorso = [{...pos}];
  el.innerHTML = `<div class="marcia">
      <div class="quiz-testa"><span>Tratti: <b class="m-tratti">0</b> · urti: <b class="m-urti">0</b></span><span>Metri: <b class="m-metri">0</b></span></div>
      ${tappe ? `<p class="centro m-tappa"></p>` : ""}
      <div class="m-scena${nebbia ? " nebbia" : ""}"></div>
      ${altimetro ? `<p class="centro m-quota"></p>` : ""}
      ${gps ? `<p class="centro"><button class="btn m-gps-btn">📡 GPS: dove sono?</button></p><div class="m-gps" aria-live="polite"></div>` : ""}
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
    if (altimetro) $(".m-quota").innerHTML = `⛰️ Altimetro: <b>${Math.round(quotaIn(campo, pos))} m</b>`;
    if (tappe) $(".m-tappa").innerHTML = `Tappa <b>${tappa + 1} di ${tappe.length}</b>${tappe[tappa].nome ? `: ${tappe[tappa].icona || ""} ${tappe[tappa].nome}` : ""}`;
    scena = scenaConBussola($(".m-scena"), generatore(seme), {oggetti: [...visibili(campo, pos, {bandieraSempre, nebbia, bandieraVista, bandieraIcona: icona()}), ...(oggettiExtra ? oggettiExtra(pos) : [])], gradi: true, inizio: dir, ghiera, seme, declinazione: D,
      onGira: d => { $(".m-davanti").innerHTML = `👀 Davanti a te: ${davanti(campo, pos, d).testo}`; }});
  }
  mostraScena();
  if (gps){
    const casoGps = generatore(`${seme}-gps`), mil = v => Math.round(v).toLocaleString("it-IT").replace(/\./g, " ");
    let letture = 0;
    $(".m-gps-btn").onclick = () => {
      const e = (casoGps() * 2 - 1) * (gps.errore ?? 8), n = (casoGps() * 2 - 1) * (gps.errore ?? 8);
      letture++;
      $(".m-gps").innerHTML = `<div class="gps-coord"><div>📡 UTM fuso ${gps.fuso || "33T"} · WGS84 · precisione ± ${gps.errore ?? 8} m</div><div class="gps-grande">E ${mil(gps.e0 + pos.x + e)}<br>N ${mil(gps.n0 + pos.y + n)}</div><div class="hint">Lettura n. ${letture}: dettala al navigatore.</div></div>`;
    };
  }
  const t = tastierino($(".tastiera-box"), {cifre: 4, unita: passo ? " doppi passi" : " m", onInvio: n => {
    if (finito || !n) return;
    dir = scena.pano.direzione(); ghiera = scena.bussola.ghiera();
    let m = passo ? n * passo : n, nota = "";
    if (maxMetri && m > maxMetri){ $(".m-esito").innerHTML = `<div class="msg avviso">Al massimo ${maxMetri} m per tratto.</div>`; t.svuota(); return; }
    // in salita il doppio passo si accorcia (in discesa si allunga un poco)
    if (salita && passo && campo.rilievo){
      const v = {x: Math.sin((dir + campo.X) * Math.PI / 180), y: Math.cos((dir + campo.X) * Math.PI / 180)};
      const p = pendioTra(campo.rilievo, pos, {x: pos.x + v.x * m, y: pos.y + v.y * m});
      const k = p > 0 ? Math.max(.55, 1 - 1.6 * p) : Math.min(1.1, 1 - .4 * p);
      if (k < .95) nota = ` ⛰️ In salita il passo si accorcia: ${n} doppi passi sono stati solo ${Math.round(m * k)} m.`;
      else if (k > 1.03) nota = ` In discesa il passo si allunga un poco: ${Math.round(m * k)} m.`;
      m *= k;
    }
    // la bussola non è perfetta (nebbia, terreno difficile): qualche grado di errore
    const dirVera = errore ? dir + (casoErrore() * 2 - 1) * errore : dir;
    const ris = cammina(campo, pos, dirVera, m);
    // sentieri e torrenti: se li incontri, ti fermi lì
    const inc = incrocioLinee(campo, pos, ris.pos);
    if (inc){ ris.pos = inc.p; ris.fatti = inc.d; ris.urto = null; ris.linea = inc.linea; }
    tratti++; metri += ris.fatti;
    if (ris.urto) urti++;
    const da = {...pos};
    pos = ris.pos; percorso.push({...pos});
    if (window.__TRIANGOLA_TEST) window.__TRIANGOLA_TEST.pos = {...pos};   // solo per i test automatici
    $(".m-tratti").textContent = tratti; $(".m-urti").textContent = urti; $(".m-metri").textContent = Math.round(metri);
    const d = dist(pos, campo.bandiera);
    let msg = `🚶 Hai camminato verso ${tre(dir - D + 360)}° per ${Math.round(ris.fatti)} m${passo ? ` (${n} doppi passi)` : ""}.`;
    msg += nota;
    // pendenza massima: la più ripida, a pezzi di 20 m, lungo il tratto appena fatto
    if (pendenzaMax && campo.rilievo && ris.fatti > 5){
      let max = 0;
      const pezzi = Math.max(1, Math.round(ris.fatti / 20));
      for (let i = 0; i < pezzi; i++){
        const a = {x: da.x + (pos.x - da.x) * i / pezzi, y: da.y + (pos.y - da.y) * i / pezzi}, b = {x: da.x + (pos.x - da.x) * (i + 1) / pezzi, y: da.y + (pos.y - da.y) * (i + 1) / pezzi};
        max = Math.max(max, Math.abs(quotaR(campo.rilievo, b) - quotaR(campo.rilievo, a)) / Math.max(1, dist(a, b)) * 100);
      }
      if (max > pendenzaMax){ urti++; $(".m-urti").textContent = urti; msg += ` ⚠️ In un punto il pendio arrivava al <b>${Math.round(max)}%</b>, sopra il ${pendenzaMax}%: conta come un urto.`; }
      else msg += ` Pendenza massima del tratto: ${Math.round(max)}%.`;
    }
    if (ris.linea) msg = `${LINEE[ris.linea.tipo].icona} Dopo ${Math.round(ris.fatti)} m${passo ? ` (circa ${Math.round(ris.fatti / passo)} doppi passi)` : ""} sei arrivato <b>${LINEE[ris.linea.tipo].su}</b>! Ti sei fermato lì. Dillo al navigatore.`;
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
    riga.innerHTML = `<b>${tre(dir - D + 360)}°</b> · ${quanto}${ris.linea ? ` <span>${LINEE[ris.linea.tipo].icona} fermato ${LINEE[ris.linea.tipo].su}</span>` : ""}${ris.urto ? ` <span class="m-urto">🛑 fermato davanti ${ris.urto === "bordo" ? "al recinto" : `a ${OSTACOLI[ris.urto].nome}`}: ne avevi scritti ${n}</span>` : ""}`;
    $(".m-diario ol").appendChild(riga);
    $(".m-diario").hidden = false; $(".m-diario").open = true;
    if (mostraPosizione) msg += ` Ora sei nel quadretto ${String.fromCharCode(65 + Math.floor(pos.x / 100))}${Math.floor(pos.y / 100) + 1}.`;
    t.svuota();
    if (onTratto) onTratto({pos, ris, tratti, urti, metri});
    if (arrivo && d <= raggio && tappe && tappa + 1 < tappe.length){
      tappa++; campo.bandiera = tappe[tappa];
      $(".m-esito").innerHTML = `<div class="msg bene">✅ Tappa ${tappa} raggiunta! Ora la tappa ${tappa + 1}: chiedi al navigatore.</div>`;
      return mostraScena();
    }
    if (arrivo && d <= raggio){
      finito = true;
      $(".m-esito").innerHTML = `<div class="msg bene">${icona()} Sei arrivato${tappe ? " all'ultima tappa" : bandieraIcona === "🚩" ? " alla bandiera" : ""}!</div>`;
      t.blocca(true);
      return setTimeout(() => onArrivo({tratti, urti, metri, percorso}), 900);
    }
    $(".m-esito").innerHTML = `<div class="msg ${ris.urto ? "avviso" : ""}">${msg}${d < (bandieraSempre ? 0 : Math.min(bandieraVista, nebbia || Infinity)) ? ` Vedi ${icona()}!` : ""}</div>`;
    mostraScena();
  }});
  return {posizione: () => pos, percorso: () => percorso, tappa: () => tappa};
}
