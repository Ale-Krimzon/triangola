// Sezione 12 · Missione «Che sentiero sto facendo?» (in coppia)
// L'esploratore è su un sentiero dritto ma non sa quale. Misura con la bussola l'azimut del sentiero
// (davanti o dietro, è uguale) e lo dice. Il navigatore ha la carta con quattro sentieri numerati:
// trasforma l'azimut in angolo sulla griglia (+ D, + X) e trova il sentiero che ha quella direzione.
// Tre volte. Il telefono del navigatore sa com'è andata e mostra il codice risultato.

import {generatore} from "../motore/caso.js";
import {norm} from "../motore/direzioni.js";
import {scenaConBussola} from "../motore/bussola.js";
import {creaRete, reteSvg, puntoCarta, tre} from "../motore/sentieri.js";

const N = 3;
const OPZ = [{ruotata: false, declinazione: false}, {ruotata: false, declinazione: true}, {ruotata: true, declinazione: true}];

function giro(codice, k){
  const r = generatore(`12.m2-${codice}-${k}`);
  const rete = creaRete(r, OPZ[k]);
  const s = rete.sentieri[r.intero(4)];
  return {rete, s, az: norm(s.angolo - rete.X), inizio: r.intero(36) * 10};
}

export function avvia(el, api){
  let k = 0, giusti = 0;
  if (api.ruolo === "nav"){
    const mostra = () => {
      const {rete, s} = giro(api.codice, k);
      let gon = {a: null, b: null}, fatto = false;
      el.innerHTML = `<div class="missione">
          <div class="quiz-testa"><span>Che sentiero sto facendo?</span><span>${k + 1} di ${N} · codice ${api.codice}</span></div>
          <p class="domanda">L'esploratore è su uno di questi sentieri e ti dice l'azimut della sua strada. Trasformalo in angolo sulla griglia${rete.D ? " (declinazione: est si aggiunge, ovest si toglie)" : ""}${rete.X ? " e aggiungi X" : ""}, misura i sentieri con il goniometro (tocca due punti) e scegli quello giusto.</p>
          <p class="hint">Un sentiero ha due versi: un azimut e il suo reciproco (± 180°) sono lo stesso sentiero.</p>
          <div class="bivio-box"></div>
          <div class="scelte">${rete.sentieri.map(t => `<button class="btn scelta" data-s="${t.id}">Sentiero ${t.nome}</button>`).join("")}</div>
          <div class="b-esito" aria-live="polite"></div>
        </div>`;
      const box = el.querySelector(".bivio-box");
      const disegna = (ev = null) => { box.innerHTML = reteSvg(rete, {goniometro: gon, evidenzia: ev}); };
      box.onclick = e => { if (fatto) return; const p = puntoCarta(box.querySelector("svg"), e); if (!gon.a || gon.b) gon = {a: p, b: null}; else gon.b = p; disegna(); };
      disegna();
      el.querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
        if (fatto) return;
        fatto = true;
        const ok = Number(b.dataset.s) === s.id;
        if (ok) giusti++;
        b.classList.add(ok ? "giusta" : "sbagliata");
        gon = {a: null, b: null}; disegna(s.id);
        const ultimo = k + 1 >= N;
        el.querySelector(".b-esito").innerHTML = `<div class="msg ${ok ? "bene" : "avviso"}">${ok ? "✅ Giusto!" : "❌ No."} Era il sentiero <b>${s.nome}</b> (in verde): sulla griglia va a ${tre(s.angolo)}° o ${tre(s.angolo + 180)}°.</div>
          <p class="centro"><button class="btn primario grande-btn" id="avanti">${ultimo ? "Vedi il risultato" : "Prossimo sentiero ▶"}</button></p>`;
        el.querySelector("#avanti").onclick = () => {
          if (!ultimo){ k++; return mostra(); }
          const stelle = giusti === 3 ? 3 : giusti === 2 ? 2 : 0;
          api.fine({stelle, superato: giusti >= 2, messaggio: `Hai riconosciuto ${giusti} sentieri su ${N}.${giusti < 2 ? " Ne servono almeno 2." : ""}`});
        };
      });
    };
    return mostra();
  }

  const mostra = () => {
    const {rete, az, inizio} = giro(api.codice, k);
    el.innerHTML = `<div class="missione">
        <div class="quiz-testa"><span>Che sentiero sto facendo?</span><span>${k + 1} di ${N}</span></div>
        <p class="domanda">Sei su un sentiero dritto, ma non sai quale. Girati lungo il sentiero, metti la ghiera con il rosso nella casa e leggi l'<b>azimut</b> della tua strada: dillo al navigatore.</p>
        <div class="b-scena"></div>
        <p class="centro">${k + 1 < N ? `<button class="btn primario" id="prossimo">Prossimo sentiero ▶</button>` : ""}</p>
        <div id="risultato"></div>
      </div>`;
    scenaConBussola(el.querySelector(".b-scena"), generatore(`12.m2-${api.codice}-${k}-vista`), {gradi: true, inizio, declinazione: rete.D, seme: `${api.codice}-s${k}`,
      oggetti: [{id: "avanti", gradi: az, sentiero: true}, {id: "indietro", gradi: norm(az + 180), sentiero: true}]});
    const pross = el.querySelector("#prossimo");
    if (pross) pross.onclick = () => { k++; mostra(); };
    else api.chiediRisultato(el.querySelector("#risultato"), "Dopo l'ultimo sentiero, sul telefono del navigatore compare un <b>codice risultato</b> di 4 cifre. Fattelo dire e scrivilo qui.");
  };
  mostra();
}
