// Sezione 5 · Allenamento «Cammina e di' dove sei» (da soli)
// Il segnalino si muove di un quadretto alla volta (N, E, S, O). Dopo ogni passo
// bisogna dire in che quadretto si è arrivati, prima di poter fare il passo dopo.
// Due tappe da raggiungere, date solo con le coordinate. Acqua e roccia non si attraversano.

import {casuale} from "../motore/caso.js";
import {creaCarta, cartaSvg, nomeCella, tastiera, percorso, PASSI, TERRENO, stessa} from "../motore/reticolo.js";

const NOMI = {N: "nord", E: "est", S: "sud", O: "ovest"};
const TASTI = {ArrowUp: "N", ArrowRight: "E", ArrowDown: "S", ArrowLeft: "O"};

export function avvia(el, api){
  const r = casuale();
  const carta = creaCarta(r);
  // partenza e due tappe: celle percorribili, abbastanza lontane
  const libere = [];
  for (let c = 0; c < carta.colonne; c++) for (let rr = 0; rr < carta.righe; rr++) if (carta.passabile(c, rr) && carta.tipo(c, rr) !== "ponte") libere.push({c, r: rr});
  let pos, tappe;
  for (let t = 0; t < 100; t++){
    const [a, b, c] = r.mescola(libere);
    const p1 = percorso(carta, a, b), p2 = percorso(carta, b, c);
    if (p1 && p2 && p1.length >= 5 && p1.length <= 8 && p2.length >= 4 && p2.length <= 7){ pos = a; tappe = [b, c]; break; }
  }
  if (!pos){ const [a, b, c] = libere; pos = a; tappe = [b, c]; }
  let tappa = 0, errori = 0, passi = 0, attesa = false;

  el.innerHTML = `<div class="missione cammina">
      <div class="quiz-testa"><span id="tappa"></span><span>Errori: <b id="errori">0</b></span></div>
      <p class="domanda" id="compito"></p>
      <div class="reticolo-box" id="carta"></div>
      <div id="controlli"></div>
      <div id="esito" aria-live="polite"></div>
    </div>`;
  const $ = s => el.querySelector(s);

  const disegna = () => {
    const meta = tappe[tappa];
    $("#tappa").textContent = `Tappa ${tappa + 1} di ${tappe.length}`;
    $("#compito").innerHTML = `Raggiungi il quadretto <b>${nomeCella(meta.c, meta.r)}</b>.`;
    $("#carta").innerHTML = cartaSvg(carta, {segni: [{...pos, testo: "🧒", grande: true}]});
  };

  const frecce = () => {
    attesa = false;
    $("#controlli").innerHTML = `<div class="frecce">
        <button class="btn freccia" data-d="N" aria-label="Un passo a nord">⬆️<small>N</small></button>
        <button class="btn freccia" data-d="O" aria-label="Un passo a ovest">⬅️<small>O</small></button>
        <button class="btn freccia" data-d="E" aria-label="Un passo a est">➡️<small>E</small></button>
        <button class="btn freccia" data-d="S" aria-label="Un passo a sud">⬇️<small>S</small></button>
      </div>`;
    $("#controlli").querySelectorAll("[data-d]").forEach(b => b.onclick = () => passo(b.dataset.d));
  };

  const passo = d => {
    if (attesa) return;
    const n = {c: pos.c + PASSI[d].c, r: pos.r + PASSI[d].r};
    if (!carta.dentro(n.c, n.r)){ $("#esito").innerHTML = `<div class="msg avviso">Lì finisce la carta.</div>`; return; }
    if (!carta.passabile(n.c, n.r)){ $("#esito").innerHTML = `<div class="msg avviso">Non si passa: a ${NOMI[d]} c'è ${carta.tipo(n.c, n.r) === "roccia" ? "una parete di roccia" : `il ${TERRENO[carta.tipo(n.c, n.r)].nome}`}. Cerca un'altra strada${carta.tipo(n.c, n.r) === "fiume" ? " (o un ponte)" : ""}.</div>`; return; }
    pos = n; passi++;
    disegna();
    // prima di andare avanti: dove sei?
    attesa = true;
    $("#esito").innerHTML = `<div class="msg">Un passo a ${NOMI[d]}. <b>In che quadretto sei adesso?</b></div>`;
    tastiera($("#controlli"), {colonne: carta.colonne, righe: carta.righe, onScelta: (q, nome) => {
      if (stessa(q, pos)){
        $("#esito").innerHTML = `<div class="msg bene">✅ Sì, sei in ${nome}.</div>`;
      } else {
        errori++; $("#errori").textContent = errori;
        $("#esito").innerHTML = `<div class="msg avviso">❌ Hai detto ${nome}, ma sei in <b>${nomeCella(pos.c, pos.r)}</b>.</div>`;
      }
      if (stessa(pos, tappe[tappa])){
        tappa++;
        if (tappa >= tappe.length){
          const stelle = errori === 0 ? 3 : errori <= 2 ? 2 : 1;
          return api.fine({stelle, superato: errori <= 4, messaggio: `Sei arrivato in ${passi} passi${errori ? ` sbagliando ${errori} ${errori === 1 ? "coordinata" : "coordinate"}` : ", senza sbagliare nessuna coordinata"}.${errori > 4 ? " Per superare il livello puoi sbagliarne al massimo 4." : ""}`});
        }
        $("#esito").innerHTML += `<div class="msg bene">🚩 Tappa raggiunta! Ora vai alla prossima.</div>`;
        disegna();
      }
      frecce();
    }});
  };

  const tasto = e => {
    if (!document.body.contains(el)) return window.removeEventListener("keydown", tasto);
    if (TASTI[e.key]){ e.preventDefault(); passo(TASTI[e.key]); }
  };
  window.addEventListener("keydown", tasto);

  disegna();
  frecce();
}
