// Sezione 2 · Missione «Il messaggio segreto» (in coppia)
// Intorno all'esploratore ci sono 8 cose, una per direzione. Le iniziali dei loro nomi
// formano una parola segreta, se le prendi nell'ordine giusto.
// Il navigatore conosce solo l'ordine delle direzioni («NE, poi S, poi O…») e lo detta.
// L'esploratore, con la bussola e senza nastro, si gira e tocca la cosa che vede in
// quella direzione. Alla fine compare la parola e il codice risultato.

import {generatore} from "../motore/caso.js";
import {DIREZIONI, punto} from "../motore/direzioni.js";
import {scenaConBussola} from "../motore/bussola.js";

const COSE = {
  A: {icona: "🌳", nome: "albero"}, B: {icona: "⛵", nome: "barca"}, C: {icona: "🏰", nome: "castello"},
  D: {icona: "🐉", nome: "drago"}, F: {icona: "🔥", nome: "fuoco"}, G: {icona: "🐈", nome: "gatto"},
  I: {icona: "🏝️", nome: "isola"}, L: {icona: "🐺", nome: "lupo"}, M: {icona: "🐄", nome: "mucca"},
  N: {icona: "☁️", nome: "nuvola"}, O: {icona: "🐻", nome: "orso"}, P: {icona: "🌲", nome: "pino"},
  R: {icona: "🐸", nome: "rana"}, S: {icona: "🐿️", nome: "scoiattolo"}, T: {icona: "⛺", nome: "tenda"},
  U: {icona: "🐦", nome: "uccellino"}, V: {icona: "🦊", nome: "volpe"}, Z: {icona: "🎒", nome: "zaino"},
};
// parole con al massimo 8 lettere diverse (una per direzione)
const PAROLE = ["LUPO", "FUOCO", "BOSCO", "CAMPO", "SCOUT", "BRANCO", "ZAINO", "CORDA", "ROTTA", "NODO", "MAPPA", "PISTA", "BUSSOLA", "TANA", "AZIMUT"];

export function scena(codice){
  const r = generatore(`2.m1-${codice}`);
  const parola = r.scegli(PAROLE);
  const lettere = [...new Set(parola)];
  const altre = r.mescola(Object.keys(COSE).filter(k => !lettere.includes(k))).slice(0, 8 - lettere.length);
  const dirs = r.mescola(DIREZIONI);
  const oggetti = [...lettere, ...altre].map((k, i) => ({id: i, lettera: k, ...COSE[k], gradi: dirs[i].gradi}));
  const sequenza = [...parola].map(k => oggetti.find(o => o.lettera === k));
  return {parola, oggetti, sequenza};
}

function rosaDirezione(g){
  let s = `<svg viewBox="-120 -120 240 240" class="rosa-svg piccola" role="img" aria-label="Direzione da dire">`;
  s += `<circle r="104" fill="#fffdf7" stroke="#26241f" stroke-width="1.2"/>`;
  for (const d of DIREZIONI){
    const t = punto(d.gradi, 86), on = d.gradi === g;
    if (on){ const p = punto(d.gradi, 62); s += `<line x1="0" y1="0" x2="${p.x}" y2="${p.y}" stroke="#c9581f" stroke-width="6" stroke-linecap="round"/>`; }
    s += `<text x="${t.x}" y="${t.y + 5}" font-size="${on ? 20 : 13}" font-weight="700" text-anchor="middle" fill="${on ? "#c9581f" : d.gradi ? "#9a927f" : "#c62828"}">${d.sigla}</text>`;
  }
  return s + `<circle r="5" fill="#26241f"/></svg>`;
}

export function avvia(el, api){
  const {parola, oggetti, sequenza} = scena(api.codice);
  let n = 0, errori = 0;

  if (api.ruolo === "nav"){
    const disegna = () => {
      const o = sequenza[n], d = DIREZIONI.find(x => x.gradi === o.gradi);
      const ripetuta = n > 0 && sequenza[n - 1].gradi === o.gradi;
      el.innerHTML = `<div class="missione nuova-lettera">
          <div class="quiz-testa"><span>Lettera ${n + 1} di ${sequenza.length}</span><span>Codice ${api.codice}</span></div>
          <div class="parola">${sequenza.map((_, i) => `<span class="casella${i < n ? " piena" : i === n ? " attuale" : ""}">${i < n ? "✓" : i + 1}</span>`).join("")}</div>
          ${ripetuta ? `<div class="msg avviso">🔁 Attenzione: questa volta la direzione è <b>la stessa di prima</b>. Dillo all'esploratore!</div>` : ""}
          <p class="domanda">Detta all'esploratore questa direzione: <b>${d.nome.toUpperCase()}</b> (${d.sigla}).</p>
          <p class="hint">Lui si gira con la bussola e tocca quello che vede. Tu non sai cosa c'è: il messaggio segreto lo scoprite insieme alla fine!</p>
          ${rosaDirezione(o.gradi)}
          <p class="centro"><button class="btn primario grande-btn" id="fatto">✅ L'ha trovato: prossima</button></p>
        </div>`;
      el.querySelector("#fatto").onclick = () => {
        n++;
        if (n < sequenza.length) disegna();
        else api.chiediRisultato(el, "Ultima direzione dettata! Ora sul telefono dell'esploratore compare il messaggio segreto e un <b>codice risultato</b> di 4 cifre. Fattelo dire e scrivilo qui.");
      };
    };
    return disegna();
  }

  // esploratore
  el.innerHTML = `<div class="missione">
      <div class="quiz-testa"><span>Il messaggio segreto</span><span>Codice ${api.codice}</span></div>
      <p class="domanda">Il navigatore ti detta una direzione alla volta. Girati con la bussola e <b>tocca</b> quello che vedi in quella direzione.</p>
      <p class="hint">Gira la ghiera finché la lettera detta è sull'indice, poi girati finché la punta rossa è nella casa: davanti a te c'è la cosa giusta.</p>
      <div class="parola" id="parola"></div>
      <div id="scena"></div>
      <div id="esito" aria-live="polite"></div>
    </div>`;
  const esito = el.querySelector("#esito");
  const scriviParola = () => {
    el.querySelector("#parola").innerHTML = sequenza.map((o, i) => `<span class="casella${i < n ? " piena" : ""}">${i < n ? o.lettera : ""}</span>`).join("");
  };
  scriviParola();
  let bloccato = false, pano;
  ({pano} = scenaConBussola(el.querySelector("#scena"), generatore(`2.m1-${api.codice}-vista`), {oggetti, onTocca(o){
    if (bloccato) return;
    if (o.id === sequenza[n].id){
      bloccato = true; pano.evidenzia(o.id, "giusto");
      esito.innerHTML = `<div class="msg bene">✅ ${o.icona} ${o.nome.charAt(0).toUpperCase() + o.nome.slice(1)}: la lettera è <b>${o.lettera}</b>. Dillo al navigatore.</div>`;
      setTimeout(() => {
        n++; bloccato = false; pano.pulisci(); scriviParola();
        if (n >= sequenza.length){
          const stelle = errori === 0 ? 3 : errori <= 2 ? 2 : 1;
          return api.fine({stelle, superato: true, messaggio: `Il messaggio segreto era: <b>${parola}</b>! ${errori ? `Hai toccato la cosa sbagliata ${errori} ${errori === 1 ? "volta" : "volte"}.` : "Nessun errore!"}`});
        }
        esito.innerHTML = `<div class="msg">Ascolta la prossima direzione.</div>`;
      }, 1300);
    } else {
      errori++; pano.evidenzia(o.id, "sbagliato");
      esito.innerHTML = `<div class="msg avviso">❌ Non è questo. Controlla la bussola: il rosso è dentro la casa? Oppure chiedi di nuovo la direzione.</div>`;
      setTimeout(() => pano.evidenzia(o.id, null), 1100);
    }
  }}));
}
