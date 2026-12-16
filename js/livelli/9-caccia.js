// Sezione 9 · Missione «Caccia alla bandiera» e prova «La bandiera con due soli azimut» (in coppia).
// Intersezione in avanti: l'esploratore VEDE la bandiera, il navigatore non sa dov'è.
//   1. L'esploratore rileva l'azimut della bandiera dalla partenza e lo dice.
//   2. Il navigatore traccia la retta dalla partenza (angolo sulla griglia = azimut + X).
//   3. Il navigatore manda l'esploratore di lato (azimut e metri), segna 🧒 dove l'ha mandato,
//      e l'esploratore rileva di nuovo la bandiera: seconda retta, da quel punto.
//   4. Dove le rette si incrociano c'è la bandiera: il navigatore la segna 🚩 e controlla.
// Il telefono del navigatore sa com'è andata e mostra il codice risultato.

import {generatore} from "../motore/caso.js";
import {creaCampo, dist, campoSvg, urtoIn} from "../motore/campo.js";
import {cartaNavigatore, marciaEsploratore} from "../motore/missione.js";

export function scenaCaccia(codice, {prefisso, ruotata}){
  const r = generatore(`${prefisso}-${codice}`);
  for (let t = 0; t < 300; t++){
    const campo = creaCampo(r, {ruotata, densita: .1, minimo: 6});
    const d = dist(campo.partenza, campo.bandiera);
    if (d < 450 || d > 800 || urtoIn(campo, campo.bandiera, 30)) continue;
    return {campo, inizio: r.intero(36) * 10};
  }
  throw new Error("Missione non generata");
}

// prova: {rette, errore} → superata solo con al massimo «rette» rette e un errore sotto «errore» metri
export function caccia(el, api, {prefisso, ruotata = false, prova = null, titolo}){
  const {campo, inizio} = scenaCaccia(api.codice, {prefisso, ruotata});

  if (api.ruolo === "nav"){
    el.innerHTML = `<div class="missione">
        <div class="quiz-testa"><span>${titolo}</span><span>Codice ${api.codice}</span></div>
        <p class="domanda">L'esploratore vede la bandiera, tu no. Fatti dire il suo <b>azimut</b> dalla partenza 🔵 e traccia la retta (✏️). Poi mandalo di lato, segna 🧒 dove l'hai mandato, fatti dire il nuovo azimut e traccia la seconda retta da lì. Dove si incrociano, segna 🚩.</p>
        <p class="hint">${campo.X ? "⚠️ La freccia del nord è ruotata: angolo sulla griglia = azimut + X." : "Il nord è in alto: l'angolo sulla griglia è l'azimut."} Spostalo di lato rispetto alla bandiera (circa 90°), così le rette si incrociano bene.${prova ? ` <b>Prova:</b> al massimo ${prova.rette} rette, errore sotto ${prova.errore} m.` : ""}</p>
        <div class="nav-carta"></div>
        <p class="centro"><button class="btn primario grande-btn" id="ecco">🚩 La bandiera è qui</button></p>
        <div id="esito" aria-live="polite"></div>
      </div>`;
    const carta = cartaNavigatore(el.querySelector(".nav-carta"), campo, {bandiera: false, rette: true, segnaBandiera: true});
    el.querySelector("#ecco").onclick = () => {
      const b = carta.bandiera(), n = carta.rette().length;
      if (!b){ el.querySelector("#esito").innerHTML = `<div class="msg avviso">Prima segna con «🚩 Segna la bandiera» dove si incrociano le rette.</div>`; return; }
      const e = dist(b, campo.bandiera);
      let stelle = e <= 15 ? 3 : e <= 30 ? 2 : e <= 50 ? 1 : 0, superato = stelle > 0, extra = "";
      if (prova){
        superato = n <= prova.rette && e <= prova.errore;
        if (!superato){ stelle = 0; extra = ` Per la prova servono al massimo ${prova.rette} rette e un errore sotto i ${prova.errore} m (rette usate: ${n}).`; }
      }
      el.querySelector(".nav-carta").innerHTML = `<div class="campo-box">${campoSvg(campo, {rette: carta.rette(), segni: [{...b, testo: "📍", grande: true}]})}</div>`;
      el.querySelector("#ecco").remove();
      el.querySelector("#esito").innerHTML = `<div class="msg ${superato ? "bene" : "avviso"}">La bandiera vera è 🚩, il tuo segno 📍 è a <b>${Math.round(e)} m</b>.</div>
        <p class="centro"><button class="btn primario grande-btn" id="fine">Vedi il risultato</button></p>`;
      el.querySelector("#fine").onclick = () => api.fine({stelle, superato, messaggio: `Bandiera trovata a ${Math.round(e)} m, con ${n} ${n === 1 ? "retta" : "rette"}.${extra}`});
    };
    return;
  }

  el.innerHTML = `<div class="missione">
      <div class="quiz-testa"><span>${titolo}</span><span>Codice ${api.codice}</span></div>
      <p class="domanda">Tu vedi la bandiera 🚩 da lontano, il navigatore no. Girati verso la bandiera, metti la ghiera con il rosso nella casa e leggi l'<b>azimut</b>: dillo al navigatore. Poi spostati di lato come ti dice e rileva di nuovo la bandiera.</p>
      <p class="hint">Non andare alla bandiera: devi solo dire dove la vedi! Per camminare: azimut sulla ghiera, rosso nella casa, scrivi i metri e premi OK.</p>
      <div class="esp-marcia"></div>
      <div id="risultato"></div>
    </div>`;
  marciaEsploratore(el.querySelector(".esp-marcia"), campo, {seme: `${api.codice}-vista`, inizio, bandieraSempre: true, arrivo: false});
  api.chiediRisultato(el.querySelector("#risultato"), "Quando il navigatore ha segnato la bandiera, sul suo telefono compare un <b>codice risultato</b> di 4 cifre. Fattelo dire e scrivilo qui.");
}

export const avvia = (el, api) => caccia(el, api, {prefisso: "9.m1", ruotata: false, titolo: "Caccia alla bandiera"});
