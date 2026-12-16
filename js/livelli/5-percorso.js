// Sezione 5 · Missione «Il percorso dettato» (in coppia)
// Il navigatore vede sulla carta dove si trova l'esploratore 🧒 e dove è nascosto il tesoro 💎.
// Lo guida dettando solo coordinate («vai in C4, poi D4…») o azimut e quadretti
// («da D4 vai 3 quadretti con azimut 090°»). Attenzione al fiume: si passa solo sui ponti.
// L'esploratore ha la stessa carta ma senza il tesoro: si muove di un quadretto alla volta.
// Quando ci arriva, il suo telefono mostra il codice risultato: le stelle dipendono
// da quanti passi in più ha fatto rispetto alla strada più corta.

import {generatore} from "../motore/caso.js";
import {creaCarta, cartaSvg, nomeCella, suTocco, percorso, PASSI, stessa} from "../motore/reticolo.js";

const TASTI = {ArrowUp: "N", ArrowRight: "E", ArrowDown: "S", ArrowLeft: "O"};

export function scena(codice){
  const r = generatore(`5.m2-${codice}`);
  const carta = creaCarta(r);
  const libere = [];
  for (let c = 0; c < carta.colonne; c++) for (let rr = 0; rr < carta.righe; rr++)
    if (carta.passabile(c, rr) && carta.tipo(c, rr) !== "ponte" && !carta.luogoIn(c, rr)) libere.push({c, r: rr});
  // la strada più corta deve attraversare un ponte ed essere lunga 7–12 passi
  for (let t = 0; t < 400; t++){
    const [a, b] = r.mescola(libere);
    const p = percorso(carta, a, b);
    if (p && p.length >= 8 && p.length <= 13 && p.some(q => carta.tipo(q.c, q.r) === "ponte")) return {carta, partenza: a, tesoro: b, minimo: p.length - 1};
  }
  const [a, b] = libere;
  return {carta, partenza: a, tesoro: b, minimo: percorso(carta, a, b).length - 1};
}

export function avvia(el, api){
  const {carta, partenza, tesoro, minimo} = scena(api.codice);

  if (api.ruolo === "nav"){
    el.innerHTML = `<div class="missione">
        <div class="quiz-testa"><span>Il percorso dettato</span><span>Codice ${api.codice}</span></div>
        <p class="domanda">Guida l'esploratore 🧒 dal quadretto <b>${nomeCella(partenza.c, partenza.r)}</b> al tesoro 💎, dettando <b>solo coordinate</b>.</p>
        <p class="hint">Per esempio «vai in C4, poi in D4» oppure «da D4 vai 3 quadretti con azimut 090°». Il fiume si passa solo sui ponti, e lago e rocce non si attraversano: scegli tu la strada. Non dire dov'è il tesoro e non far vedere la carta!</p>
        <div class="reticolo-box">${cartaSvg(carta, {segni: [{...partenza, testo: "🧒", grande: true}, {...tesoro, testo: "💎", grande: true}]})}</div>
        <div id="risultato"></div>
      </div>`;
    return api.chiediRisultato(el.querySelector("#risultato"), "Quando l'esploratore trova il tesoro, sul suo telefono compare un <b>codice risultato</b> di 4 cifre. Fattelo dire e scrivilo qui.");
  }

  // esploratore
  let pos = partenza, passi = 0, finito = false;
  el.innerHTML = `<div class="missione">
      <div class="quiz-testa"><span>Il percorso dettato</span><span>Passi: <b id="passi">0</b></span></div>
      <p class="domanda">Il navigatore ti detta la strada con le coordinate. Spostati di un quadretto alla volta: tocca un quadretto vicino (a nord, est, sud o ovest) oppure usa le frecce.</p>
      <div class="reticolo-box" id="carta"></div>
      <div class="frecce">
        <button class="btn freccia" data-d="N" aria-label="Un passo a nord">⬆️<small>N</small></button>
        <button class="btn freccia" data-d="O" aria-label="Un passo a ovest">⬅️<small>O</small></button>
        <button class="btn freccia" data-d="E" aria-label="Un passo a est">➡️<small>E</small></button>
        <button class="btn freccia" data-d="S" aria-label="Un passo a sud">⬇️<small>S</small></button>
      </div>
      <div id="esito" aria-live="polite"></div>
    </div>`;
  const disegna = () => { el.querySelector("#carta").innerHTML = cartaSvg(carta, {toccabile: true, segni: [{...pos, testo: "🧒", grande: true}]}); };
  const vai = n => {
    if (finito) return;
    const esito = el.querySelector("#esito");
    if (Math.abs(n.c - pos.c) + Math.abs(n.r - pos.r) !== 1) return esito.innerHTML = `<div class="msg avviso">Un quadretto alla volta: tocca uno di quelli attaccati al tuo (non in diagonale).</div>`;
    if (!carta.dentro(n.c, n.r)) return esito.innerHTML = `<div class="msg avviso">Lì finisce la carta.</div>`;
    if (!carta.passabile(n.c, n.r)) return esito.innerHTML = `<div class="msg avviso">Non si passa: in ${nomeCella(n.c, n.r)} c'è ${carta.tipo(n.c, n.r) === "roccia" ? "una parete di roccia" : "l'acqua"}.</div>`;
    pos = n; passi++;
    el.querySelector("#passi").textContent = passi;
    esito.innerHTML = `<div class="msg">Sei in <b>${nomeCella(pos.c, pos.r)}</b>.</div>`;
    disegna();
    if (stessa(pos, tesoro)){
      finito = true;
      el.querySelector("#carta").innerHTML = cartaSvg(carta, {segni: [{...pos, testo: "💎", grande: true}]});
      const extra = passi - minimo, stelle = extra <= 2 ? 3 : extra <= 6 ? 2 : 1;
      setTimeout(() => api.fine({stelle, superato: true, messaggio: `💎 Tesoro trovato in ${nomeCella(tesoro.c, tesoro.r)}! Hai fatto ${passi} passi: la strada più corta ne aveva ${minimo}.`}), 900);
    }
  };
  disegna();
  suTocco(el.querySelector("#carta"), vai);
  el.querySelectorAll("[data-d]").forEach(b => b.onclick = () => vai({c: pos.c + PASSI[b.dataset.d].c, r: pos.r + PASSI[b.dataset.d].r}));
  const tasto = e => {
    if (!document.body.contains(el)) return window.removeEventListener("keydown", tasto);
    if (TASTI[e.key]){ e.preventDefault(); const d = PASSI[TASTI[e.key]]; vai({c: pos.c + d.c, r: pos.r + d.r}); }
  };
  window.addEventListener("keydown", tasto);
}
