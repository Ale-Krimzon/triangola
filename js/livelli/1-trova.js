// Sezione 1 · Missione «La torre è a est: trovala» (in coppia)
// Intorno all'esploratore ci sono 8 oggetti: 4 tipi, ognuno due volte.
// Il navigatore vede tutto dall'alto e quale oggetto far trovare; deve dire la direzione,
// perché il nome da solo non basta. L'esploratore si gira e tocca l'oggetto.

import {generatore} from "../motore/caso.js";
import {DIREZIONI} from "../motore/direzioni.js";
import {creaPanorama} from "../motore/panorama.js";
import {rosaSvg} from "../motore/rosa.js";

const TIPI = [
  {icona: "⛺", nome: "tenda"}, {icona: "🌳", nome: "albero"},
  {icona: "🏠", nome: "casa"}, {icona: "🏰", nome: "castello"},
];

const FRASE = {tenda: "la <b>tenda</b> illuminata", albero: "l'<b>albero</b> illuminato", casa: "la <b>casa</b> illuminata", castello: "il <b>castello</b> illuminato"};

export function scena(codice){
  const r = generatore(`1.m1-${codice}`);
  const dirs = r.mescola(DIREZIONI);
  const oggetti = dirs.map((d, k) => ({id: k, ...TIPI[k % 4], gradi: d.gradi}));
  const compiti = r.mescola(TIPI.map((t, k) => r.scegli(oggetti.filter(o => o.nome === t.nome))));
  return {oggetti, compiti, inizio: r.intero(360)};
}

export function avvia(el, api){
  const {oggetti, compiti, inizio} = scena(api.codice);
  let n = 0, errori = 0;

  if (api.ruolo === "nav"){
    const disegna = () => {
      const c = compiti[n];
      el.innerHTML = `<div class="missione">
          <div class="quiz-testa"><span>Compito ${n + 1} di ${compiti.length}</span><span>Codice ${api.codice}</span></div>
          <p class="domanda">Fai trovare al tuo compagno ${FRASE[c.nome]}. Digli <b>in che direzione</b> si trova, per esempio «a nord-est».</p>
          <p class="hint">Attenzione: ce ne sono due uguali! Il nome da solo non basta.</p>
          ${rosaSvg({oggetti, evidenzia: c.id})}
          <p class="centro"><button class="btn primario grande-btn" id="trovato">✅ L'ha trovato: prossimo</button></p>
        </div>`;
      el.querySelector("#trovato").onclick = () => {
        n++;
        if (n < compiti.length) disegna();
        else api.chiediRisultato(el, "Ultimo compito fatto! Ora sul telefono dell'esploratore compare un <b>codice risultato</b> di 4 cifre: dipende da quanti errori ha fatto. Fattelo dire e scrivilo qui.");
      };
    };
    return disegna();
  }

  // esploratore
  el.innerHTML = `<div class="missione">
      <div class="quiz-testa"><span id="conta">Compito 1 di ${compiti.length}</span><span>Codice ${api.codice}</span></div>
      <p class="domanda">Ascolta il navigatore, <b>girati</b> e <b>tocca</b> l'oggetto che ti dice.</p>
      <div id="pano"></div>
      <div id="esito" aria-live="polite"></div>
    </div>`;
  const esito = el.querySelector("#esito");
  let bloccato = false;
  const p = creaPanorama(el.querySelector("#pano"), {oggetti, seme: `1.m1-${api.codice}`, inizio, onTocca(o){
    if (bloccato) return;
    if (o.id === compiti[n].id){
      p.evidenzia(o.id, "giusto"); bloccato = true;
      esito.innerHTML = `<div class="msg bene">✅ Giusto! Dillo al navigatore.</div>`;
      setTimeout(() => {
        n++; bloccato = false; p.pulisci();
        if (n >= compiti.length){
          const stelle = errori === 0 ? 3 : errori <= 2 ? 2 : 1;
          return api.fine({stelle, superato: true, messaggio: errori ? `Hai sbagliato ${errori} ${errori === 1 ? "volta" : "volte"}.` : "Nessun errore!"});
        }
        el.querySelector("#conta").textContent = `Compito ${n + 1} di ${compiti.length}`;
        esito.innerHTML = `<div class="msg">Ascolta il prossimo compito.</div>`;
      }, 1400);
    } else {
      errori++; p.evidenzia(o.id, "sbagliato");
      esito.innerHTML = `<div class="msg avviso">❌ Non è questo. Chiedi di nuovo al navigatore in che direzione guardare.</div>`;
      setTimeout(() => p.evidenzia(o.id, null), 1200);
    }
  }});
}
