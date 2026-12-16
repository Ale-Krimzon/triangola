// Sezione 3 · Missione «Cosa vedi a 120°?» (in coppia)
// Intorno all'esploratore ci sono 8 cose, a azimut qualsiasi (non solo le 8 direzioni).
// Il navigatore detta un azimut alla volta, con tre cifre. L'esploratore mette l'azimut
// sulla ghiera, si gira finché il rosso è nella casa e tocca quello che ha davanti.
// Alla fine il telefono dell'esploratore mostra il codice risultato.

import {generatore} from "../motore/caso.js";
import {scenaConBussola} from "../motore/bussola.js";
import {punto} from "../motore/direzioni.js";
import {oggettiSparsi} from "./3-rilievi.js";

const tre = g => String(g).padStart(3, "0");

export function scena(codice){
  const r = generatore(`3.m1-${codice}`);
  const oggetti = oggettiSparsi(r, 8);
  return {oggetti, sequenza: r.mescola(oggetti).slice(0, 5)};
}

function freccia(g){
  const p = punto(g, 70);
  return `<svg viewBox="-100 -100 200 200" class="rosa-svg piccola" role="img" aria-label="Azimut ${tre(g)}">
    <circle r="90" fill="#fffdf7" stroke="#26241f" stroke-width="1.2"/>
    <text x="0" y="-74" font-size="14" font-weight="700" text-anchor="middle" fill="#c62828">N</text>
    <path d="M0 -62 A62 62 0 ${g > 180 ? 1 : 0} 1 ${p.x * 62 / 70} ${p.y * 62 / 70}" fill="none" stroke="#c9581f" stroke-width="2" stroke-dasharray="4 4"/>
    <line x1="0" y1="0" x2="${p.x}" y2="${p.y}" stroke="#c9581f" stroke-width="5" stroke-linecap="round"/>
    <text x="0" y="30" font-size="26" font-weight="700" text-anchor="middle" fill="#26241f">${tre(g)}°</text>
    <circle r="4" fill="#26241f"/></svg>`;
}

export function avvia(el, api){
  const {oggetti, sequenza} = scena(api.codice);
  let n = 0, errori = 0;

  if (api.ruolo === "nav"){
    const disegna = () => {
      const g = sequenza[n].gradi;
      el.innerHTML = `<div class="missione nuova-lettera">
          <div class="quiz-testa"><span>Azimut ${n + 1} di ${sequenza.length}</span><span>Codice ${api.codice}</span></div>
          <p class="domanda">Detta all'esploratore questo azimut: <b>${tre(g)}°</b> («${tre(g).split("").join(" ")}»).</p>
          <p class="hint">Lui lo mette sulla ghiera, si gira e ti dice cosa vede. Tu non sai cosa c'è: controllerete alla fine con il codice risultato.</p>
          ${freccia(g)}
          <p class="centro"><button class="btn primario grande-btn" id="fatto">✅ Me l'ha detto: prossimo</button></p>
        </div>`;
      el.querySelector("#fatto").onclick = () => {
        n++;
        if (n < sequenza.length) disegna();
        else api.chiediRisultato(el, "Ultimo azimut dettato! Ora sul telefono dell'esploratore compare un <b>codice risultato</b> di 4 cifre. Fattelo dire e scrivilo qui.");
      };
    };
    return disegna();
  }

  el.innerHTML = `<div class="missione">
      <div class="quiz-testa"><span>Cosa vedi?</span><span>Codice ${api.codice} · trovati <b id="trovati">0</b> di ${sequenza.length}</span></div>
      <p class="domanda">Il navigatore ti detta un azimut alla volta. Mettilo sulla ghiera, girati finché il rosso è nella casa e <b>tocca</b> quello che hai davanti. Poi digli cos'è.</p>
      <div id="scena"></div>
      <div id="esito" aria-live="polite"></div>
    </div>`;
  const esito = el.querySelector("#esito");
  let bloccato = false, pano;
  ({pano} = scenaConBussola(el.querySelector("#scena"), generatore(`3.m1-${api.codice}-vista`), {oggetti, gradi: true, onTocca(o){
    if (bloccato) return;
    if (o.id === sequenza[n].id){
      bloccato = true; pano.evidenzia(o.id, "giusto");
      esito.innerHTML = `<div class="msg bene">✅ ${o.icona} Sì: è ${o.nome}, a ${tre(o.gradi)}°. Dillo al navigatore.</div>`;
      setTimeout(() => {
        n++; bloccato = false; pano.pulisci();
        el.querySelector("#trovati").textContent = n;
        if (n >= sequenza.length){
          const stelle = errori === 0 ? 3 : errori <= 2 ? 2 : 1;
          return api.fine({stelle, superato: true, messaggio: `Trovati tutti e ${sequenza.length}! ${errori ? `Hai toccato la cosa sbagliata ${errori} ${errori === 1 ? "volta" : "volte"}.` : "Nessun errore!"}`});
        }
        esito.innerHTML = `<div class="msg">Ascolta il prossimo azimut.</div>`;
      }, 1300);
    } else {
      errori++; pano.evidenzia(o.id, "sbagliato");
      esito.innerHTML = `<div class="msg avviso">❌ Non è questo. Controlla: l'azimut giusto è sull'indice? Il rosso è dentro la casa?</div>`;
      setTimeout(() => pano.evidenzia(o.id, null), 1100);
    }
  }}));
}
