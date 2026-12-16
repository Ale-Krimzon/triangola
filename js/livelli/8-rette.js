// Sezione 8 · «Traccia le rette» (allenamento) e «Dove sono? Errore sotto i 35 m» (prova finale), da soli.
// Da un punto sconosciuto sono stati rilevati gli azimut di tre punti di riferimento.
// Sulla carta: da ogni punto si traccia la retta con il RECIPROCO (+ X se la griglia è ruotata).
// Le rette si incrociano formando un piccolo triangolo d'errore: tu sei lì in mezzo.

import {casuale} from "../motore/caso.js";
import {creaCampo, azimutTra, dist, campoSvg} from "../motore/campo.js";
import {cartaNavigatore} from "../motore/missione.js";

const tre = g => String((Math.round(g) % 360 + 360) % 360).padStart(3, "0");

export function rette(el, api, {ruotata, soglie, titolo}){
  const r = casuale();
  const campo = creaCampo(r, {ruotata, densita: .1, minimo: 2});
  const qui = campo.partenza;
  const misure = campo.punti.filter(p => p.alto).map(p => ({p, az: Math.round(azimutTra(campo, qui, p) + (r() * 2 - 1))}));
  el.innerHTML = `<div class="missione">
      <div class="quiz-testa"><span>${titolo}</span><span>${ruotata ? `X da leggere sulla carta` : "nord in alto"}</span></div>
      <p class="domanda">Non sai dove sei. Con la bussola hai rilevato:</p>
      <ul class="misure">${misure.map(m => `<li>${m.p.icona} ${m.p.nome}: <b>${tre(m.az)}°</b></li>`).join("")}</ul>
      <p class="hint">Per ogni punto: calcola il reciproco${ruotata ? ", aggiungi X" : ""} e traccia la retta da quel punto (✏️ Traccia una retta). Poi segna con 🧒 dove si incrociano le rette e premi «Sono qui».</p>
      <div class="nav-carta"></div>
      <p class="centro"><button class="btn primario grande-btn" id="qui">📍 Sono qui</button></p>
      <div id="esito" aria-live="polite"></div>
    </div>`;
  const carta = cartaNavigatore(el.querySelector(".nav-carta"), campo, {partenza: false, bandiera: false, rette: true});
  el.querySelector("#qui").onclick = () => {
    const m = carta.marcatore();
    if (!m){ el.querySelector("#esito").innerHTML = `<div class="msg avviso">Prima segna con «🧒 Segna l'esploratore» dove si incrociano le rette.</div>`; return; }
    const e = dist(m, qui);
    const stelle = e <= soglie[0] ? 3 : e <= soglie[1] ? 2 : e <= soglie[2] ? 1 : 0;
    const giuste = misure.map((x, i) => ({p: x.p, angolo: (x.az + 180 + campo.X) % 360, colore: ["#2e7d32", "#2e7d32", "#2e7d32"][i]}));
    el.querySelector(".nav-carta").innerHTML = `<div class="campo-box">${campoSvg(campo, {partenza: false, bandiera: false, rette: giuste, segni: [{...qui, testo: "⭐", grande: true}, {...m, testo: "🧒"}]})}</div>`;
    el.querySelector("#qui").remove();
    el.querySelector("#esito").innerHTML = `<div class="msg ${stelle ? "bene" : "avviso"}">Eri nella stella ⭐: il tuo segno è a <b>${Math.round(e)} m</b>. In verde le rette giuste: ${misure.map(x => `${x.p.icona} ${tre(x.az)} → reciproco ${tre(x.az + 180)}${campo.X ? ` + X = ${tre(x.az + 180 + campo.X)}` : ""}`).join(" · ")}.</div>
      <p class="centro"><button class="btn primario grande-btn" id="fine">Vedi il risultato</button></p>`;
    el.querySelector("#fine").onclick = () => api.fine({stelle, superato: stelle > 0, messaggio: `Il tuo segno era a ${Math.round(e)} m dal punto giusto.${stelle ? "" : ` Per superare il livello devi stare entro ${soglie[2]} m.`}`});
  };
}

export const avvia = (el, api) => rette(el, api, {ruotata: false, soglie: [20, 40, 70], titolo: "Traccia le rette"});
