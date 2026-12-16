// Sezione 14 · «Dove sono sul sentiero?» — missioni in coppia in cui l'esploratore è fermo su un
// sentiero e il navigatore deve trovare il punto esatto:
//   14.m1 «Una retta e un sentiero»: basta un azimut verso un punto noto, il sentiero fa da seconda retta.
//   14.m2 «Quota e curve di livello»: l'altimetro dice la quota, il sentiero sale: c'è un solo punto.
//   14.p  «Dove sono sul sentiero?»: carta ruotata e declinazione; si supera sotto i 35 m.
// Il telefono del navigatore sa com'è andata e mostra il codice risultato.

import {generatore} from "../motore/caso.js";
import {creaCampo, dist, campoSvg, azimutTra, vicinoLinea, quotaIn} from "../motore/campo.js";
import {cartaNavigatore} from "../motore/missione.js";
import {scenaConBussola} from "../motore/bussola.js";
import {visibili} from "../motore/campo.js";
import {lineaAttraverso, liberaSotto, lunghezza, puntoLungo, libero, sentieroInSalita} from "../motore/scene.js";

const angoloTra = (a, b) => { const d = Math.abs(((a - b) % 180 + 180) % 180); return Math.min(d, 180 - d); };

// La scena: campo, sentiero e posizione dell'esploratore
export function scenaDove(codice, {prefisso, tipo, ruotata = false, declinazione = false}){
  const r = generatore(`${prefisso}-${codice}`);
  for (let t = 0; t < 400; t++){
    const campo = creaCampo(r, {ruotata, declinazione, densita: .08, rilievo: tipo === "quota"});
    let l;
    if (tipo === "quota"){ l = sentieroInSalita(r, campo.rilievo); if (!l) continue; }
    else l = {tipo: "sentiero", punti: lineaAttraverso(r, {verticale: r() < .5})};
    campo.linee = [l]; liberaSotto(campo, l);
    const L = lunghezza(l), pos = puntoLungo(l, L * (.2 + r() * .65));
    if (!libero(campo, pos, 10)) continue;
    const dir = vicinoLinea(l, pos).dir;
    if (tipo === "retta"){
      // almeno un punto alto che si vede con un buon angolo rispetto al sentiero
      const buoni = campo.punti.filter(p => p.alto && dist(p, pos) > 150 && angoloTra(dir, azimutTra({X: 0}, pos, p)) > 40);
      if (!buoni.length) continue;
    }
    return {campo, pos, inizio: r.intero(36) * 10};
  }
  throw new Error("Scena non generata");
}

export function doveSono(el, api, {prefisso, tipo, ruotata = false, declinazione = false, prova = null, titolo, istruzioniNav, istruzioniEsp}){
  const {campo, pos, inizio} = scenaDove(api.codice, {prefisso, tipo, ruotata, declinazione});

  if (api.ruolo === "nav"){
    const nota = [campo.X ? "⚠️ Freccia del nord ruotata: angolo sulla griglia = azimut + X." : "", campo.D ? `🧭 Declinazione ${Math.abs(campo.D)}° ${campo.D > 0 ? "est: aggiungila" : "ovest: toglila"} a quello che legge l'esploratore.` : ""].filter(Boolean).join(" ");
    el.innerHTML = `<div class="missione">
        <div class="quiz-testa"><span>${titolo}</span><span>Codice ${api.codice}</span></div>
        <p class="domanda">${istruzioniNav}</p>
        ${nota ? `<p class="hint">${nota}</p>` : ""}
        <div class="nav-carta"></div>
        <p class="centro"><button class="btn primario grande-btn" id="ecco">🧒 L'esploratore è qui</button></p>
        <div id="esito" aria-live="polite"></div>
      </div>`;
    const carta = cartaNavigatore(el.querySelector(".nav-carta"), campo, {partenza: false, bandiera: false, rette: tipo !== "quota"});
    el.querySelector("#ecco").onclick = () => {
      const m = carta.marcatore();
      if (!m){ el.querySelector("#esito").innerHTML = `<div class="msg avviso">Prima segna con «🧒 Segna l'esploratore» dove pensi che sia.</div>`; return; }
      const e = dist(m, pos);
      let stelle = e <= 25 ? 3 : e <= 50 ? 2 : e <= 80 ? 1 : 0, superato = stelle > 0, extra = "";
      if (prova){ superato = e <= prova.errore; if (!superato){ stelle = 0; extra = ` Per la prova serve un errore sotto i ${prova.errore} m.`; } }
      el.querySelector(".nav-carta").innerHTML = `<div class="campo-box">${campoSvg(campo, {partenza: false, bandiera: false, rette: carta.rette(), segni: [{...m, testo: "📍", grande: true}, {...pos, testo: "⭐", grande: true}]})}</div>`;
      el.querySelector("#ecco").remove();
      el.querySelector("#esito").innerHTML = `<div class="msg ${superato ? "bene" : "avviso"}">L'esploratore era nella stella ⭐: il tuo segno 📍 è a <b>${Math.round(e)} m</b>.</div>
        <p class="centro"><button class="btn primario grande-btn" id="fine">Vedi il risultato</button></p>`;
      el.querySelector("#fine").onclick = () => api.fine({stelle, superato, messaggio: `Posizione trovata a ${Math.round(e)} m.${extra}`});
    };
    return;
  }

  el.innerHTML = `<div class="missione">
      <div class="quiz-testa"><span>${titolo}</span><span>Codice ${api.codice}</span></div>
      <p class="domanda">${istruzioniEsp}</p>
      <div class="d-scena"></div>
      ${tipo === "quota" ? `<p class="centro m-quota">⛰️ Altimetro: <b>${Math.round(quotaIn(campo, pos))} m</b></p>` : ""}
      <div id="risultato"></div>
    </div>`;
  scenaConBussola(el.querySelector(".d-scena"), generatore(`${prefisso}-${api.codice}-vista`), {oggetti: visibili(campo, pos, {conBandiera: false}), gradi: true, inizio, declinazione: campo.D, seme: `${api.codice}-d`});
  api.chiediRisultato(el.querySelector("#risultato"), "Quando il navigatore ha trovato dove sei, sul suo telefono compare un <b>codice risultato</b> di 4 cifre. Fattelo dire e scrivilo qui.");
}

export const avvia = (el, api) => doveSono(el, api, {prefisso: "14.m1", tipo: "retta", titolo: "Una retta e un sentiero",
  istruzioniNav: "L'esploratore è <b>sul sentiero</b>, ma non sai dove. Fatti dire l'azimut di <b>un</b> punto alto, traccia la retta con il reciproco (✏️): dove incrocia il sentiero, lì c'è l'esploratore. Segnalo con 🧒.",
  istruzioniEsp: "Sei fermo su un sentiero. Scegli un punto alto che vedi bene (meglio se di lato rispetto al sentiero), mettilo nella casa con la ghiera e leggi l'<b>azimut</b>: dillo al navigatore."});
