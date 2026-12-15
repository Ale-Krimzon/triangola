// Pagina di gioco: #/gioca/<id livello>
// Carica il modulo del livello (js/livelli/<gioco>.js) e gli passa:
//   el      il contenitore in cui disegnare
//   api     {ruolo, codice, titolo,
//            fine({stelle, superato, messaggio}),
//            chiediRisultato(dove)}
// Per i livelli in coppia chiede prima il ruolo e il codice partita a 3 cifre.
//
// Risultato nei livelli in coppia: solo uno dei due telefoni sa com'è andata
// (per esempio l'esploratore conta gli errori). Quel telefono chiama fine(): oltre
// alle stelle mostra un «codice risultato» di 4 cifre. L'altro telefono chiama
// chiediRisultato(): il giocatore scrive il codice che gli dice il compagno e ottiene
// le stesse stelle. Così nessuno dei due può segnarsi il livello da solo.

import {SEZIONI} from "./dati.js";
import * as PR from "./progressi.js";
import {hash, nuovoCodice, codiceValido} from "./motore/caso.js";

// 8 risultati possibili (0–3 stelle, superato sì/no): ognuno ha un codice diverso,
// che dipende anche dal livello e dal codice partita.
const RISULTATI = [];
for (let n = 0; n <= 3; n++) for (const sup of [false, true]) RISULTATI.push({stelle: n, superato: sup});
export function codiceRisultato(id, codice, stelle, superato){
  const k = RISULTATI.findIndex(r => r.stelle === stelle && r.superato === superato);
  return String(1000 + (hash(`risultato|${id}|${codice}`) + k * 1117) % 9000);
}
export function leggiRisultato(id, codice, valore){
  return RISULTATI.find(r => codiceRisultato(id, codice, r.stelle, r.superato) === String(valore).trim()) || null;
}

const trovaLivello = id => { for (const s of SEZIONI){ const l = s.livelli.find(x => x.id === id); if (l) return {s, l}; } return null; };
const stelle = n => "⭐".repeat(n) + `<span class="stella-spenta">${"⭐".repeat(3 - n)}</span>`;

export async function paginaGioco(main, id, mio, attuale){
  const t = trovaLivello(id);
  if (!t || !t.l.gioco){ location.hash = "#/"; return; }
  const {s, l} = t;
  const testa = `<p><a href="#/sezione/${s.n}" class="indietro">← ${s.n} · ${s.titolo}</a></p><h2 class="gioco-titolo">${l.titolo}</h2>`;

  const avvia = async (ruolo, codice) => {
    main.innerHTML = testa + `<div id="area-gioco" class="area-gioco"><p class="hint">Caricamento…</p></div>`;
    let modulo;
    try { modulo = await import(`./livelli/${l.gioco}.js`); }
    catch(e){ if (mio === attuale()) main.querySelector("#area-gioco").innerHTML = `<div class="msg avviso">Non riesco a caricare il gioco.</div>`; return; }
    if (mio !== attuale()) return;
    const area = main.querySelector("#area-gioco");

    const mostraFine = (n, superato, messaggio, codiceFine) => {
      if (superato) PR.segnaLivello(l.id, true, n);
      area.innerHTML = `<div class="fine">
          <div class="fine-stelle">${stelle(n)}</div>
          <h3>${superato ? (l.tipo === "prova" ? "🏅 Distintivo conquistato!" : "Livello superato!") : "Quasi! Riprova"}</h3>
          ${messaggio ? `<p>${messaggio}</p>` : ""}
          ${codiceFine ? `<div class="codice-risultato"><span>Codice risultato</span><b>${codiceFine}</b><span class="hint">Dillo al tuo compagno: lo scrive sul suo telefono e avrà le stesse stelle.</span></div>` : ""}
          <div class="row centro-row"><button class="btn primario" id="ancora">🔁 Gioca ancora</button><a class="btn" href="#/sezione/${s.n}">Torna alla sezione</a></div>
        </div>`;
      area.querySelector("#ancora").onclick = () => l.coppia ? scegli() : avvia();
    };

    modulo.avvia(area, {
      ruolo, codice, titolo: l.titolo,
      // chi sa com'è andata: stelle + (in coppia) codice da dire al compagno
      fine({stelle: n = 0, superato = false, messaggio = ""}){
        mostraFine(n, superato, messaggio, l.coppia ? codiceRisultato(l.id, codice, n, superato) : null);
      },
      // chi non lo sa: scrive il codice del compagno. dove = elemento in cui mettere la richiesta
      chiediRisultato(dove = area, testo = "Quando il tuo compagno ha finito, sul suo telefono compare un <b>codice risultato</b> di 4 cifre. Fattelo dire e scrivilo qui."){
        dove.innerHTML = `<div class="chiedi-risultato">
            <p>${testo}</p>
            <div class="codice-riga">
              <input id="cod-ris" inputmode="numeric" maxlength="4" placeholder="0000" class="codice" aria-label="Codice risultato">
              <button class="btn primario" id="conferma-ris">Conferma</button>
            </div>
            <div id="errore-ris" aria-live="polite"></div>
          </div>`;
        const input = dove.querySelector("#cod-ris");
        const conferma = () => {
          const r = leggiRisultato(l.id, codice, input.value);
          if (!r){ dove.querySelector("#errore-ris").innerHTML = `<div class="msg avviso">Questo codice non va. Controllalo con il tuo compagno: dovete avere anche lo stesso codice partita (${codice}).</div>`; return; }
          mostraFine(r.stelle, r.superato, "Risultato confermato con il codice del tuo compagno.");
        };
        dove.querySelector("#conferma-ris").onclick = conferma;
        input.onkeydown = e => { if (e.key === "Enter") conferma(); };
      },
    });
  };

  // livelli in coppia: ruolo + codice
  const scegli = () => {
    main.innerHTML = testa + `<div class="scheda coppia">
        <p>Si gioca in due, ognuno sul suo telefono. Scegli chi sei e usate lo <b>stesso codice</b>.</p>
        <div class="ruoli">
          <button class="ruolo" data-r="nav"><span class="grande">🗺️</span><b>Navigatore</b><span>Vedi tutto dall'alto e dai le indicazioni</span></button>
          <button class="ruolo" data-r="esp"><span class="grande">🧭</span><b>Esploratore</b><span>Sei sul terreno e ti guardi intorno</span></button>
        </div>
        <div class="codice-riga">
          <label for="codice">Codice partita</label>
          <input id="codice" inputmode="numeric" maxlength="3" placeholder="427" class="codice">
          <button class="btn" id="nuovo">🎲 Nuovo</button>
        </div>
        <p class="hint">Uno dei due tocca «Nuovo» e dice il codice all'altro.</p>
        <div id="errore"></div>
        <p class="centro"><button class="btn primario grande-btn" id="inizia">Inizia</button></p>
      </div>`;
    let ruolo = null;
    main.querySelectorAll(".ruolo").forEach(b => b.onclick = () => { ruolo = b.dataset.r; main.querySelectorAll(".ruolo").forEach(x => x.classList.toggle("scelto", x === b)); });
    main.querySelector("#nuovo").onclick = () => { main.querySelector("#codice").value = nuovoCodice(); };
    main.querySelector("#inizia").onclick = () => {
      const c = main.querySelector("#codice").value.trim();
      const err = !ruolo ? "Scegli se sei navigatore o esploratore." : !codiceValido(c) ? "Il codice è di 3 cifre, per esempio 427." : "";
      if (err){ main.querySelector("#errore").innerHTML = `<div class="msg avviso">${err}</div>`; return; }
      avvia(ruolo, c);
    };
  };

  if (l.coppia) scegli(); else avvia();
}
