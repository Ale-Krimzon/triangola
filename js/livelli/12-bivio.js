// Sezione 12 · Missione «Al bivio» e prova «Una catena di bivi» (in coppia)
// Il navigatore ha la carta del bivio e sa dove si deve andare: misura l'angolo del primo tratto
// del sentiero giusto, lo corregge (X e declinazione) e detta l'azimut. L'esploratore è al bivio:
// mette l'azimut sulla ghiera, si gira finché il rosso è nella casa e tocca il sentiero che ha davanti.
// Il telefono dell'esploratore sa com'è andata e mostra il codice risultato.

import {generatore} from "../motore/caso.js";
import {scenaConBussola} from "../motore/bussola.js";
import {creaBivio, bivioSvg, puntoCarta, tre} from "../motore/sentieri.js";

const bivio = (codice, prefisso, k, opz) => {
  const r = generatore(`${prefisso}-${codice}-${k}`);
  return {b: creaBivio(r, opz(k)), inizio: r.intero(36) * 10};
};

export function bivi(el, api, {prefisso, n, opz, prova = false, titolo}){
  let k = 0;
  if (api.ruolo === "nav"){
    const mostra = () => {
      const {b} = bivio(api.codice, prefisso, k, opz), s = b.sentieri[b.meta];
      let gon = null;
      el.innerHTML = `<div class="missione">
          <div class="quiz-testa"><span>${titolo}</span><span>Bivio ${k + 1} di ${n} · codice ${api.codice}</span></div>
          <p class="domanda">L'esploratore deve andare a <b>${s.meta.icona} ${s.meta.nome}</b>. Tocca la carta lungo il primo tratto di quel sentiero per misurarne l'angolo, correggilo e detta l'<b>azimut per la bussola</b>.</p>
          <p class="hint">${b.X ? "⚠️ Freccia del nord ruotata: togli X. " : "Nord in alto. "}${b.D ? `🧭 Declinazione ${Math.abs(b.D)}° ${b.D > 0 ? "est: togli" : "ovest: aggiungi"} ${Math.abs(b.D)}.` : "Niente declinazione."}</p>
          <div class="bivio-box"></div>
          <p class="centro">${k + 1 < n ? `<button class="btn primario" id="prossimo">Bivio successivo ▶</button>` : ""}</p>
          <div id="risultato"></div>
        </div>`;
      const box = el.querySelector(".bivio-box");
      const disegna = () => { box.innerHTML = bivioSvg(b, {goniometro: gon}); };
      box.onclick = e => { const p = puntoCarta(box.querySelector("svg"), e); if (Math.hypot(p.x, p.y) > 8){ gon = p; disegna(); } };
      disegna();
      const pross = el.querySelector("#prossimo");
      if (pross) pross.onclick = () => { k++; mostra(); };
      else api.chiediRisultato(el.querySelector("#risultato"), "Dopo l'ultimo bivio, sul telefono dell'esploratore compare un <b>codice risultato</b> di 4 cifre. Fattelo dire e scrivilo qui.");
    };
    return mostra();
  }

  let errori = 0;
  const mostra = () => {
    const {b, inizio} = bivio(api.codice, prefisso, k, opz), s = b.sentieri[b.meta];
    el.innerHTML = `<div class="missione">
        <div class="quiz-testa"><span>${titolo}</span><span>Bivio ${k + 1} di ${n} · errori: ${errori}</span></div>
        <p class="domanda">Sei a un bivio. Fatti dire l'azimut dal navigatore, mettilo sulla ghiera, girati finché il rosso è nella casa e <b>tocca il sentiero</b> che hai davanti.</p>
        <div class="b-scena"></div>
        <div class="b-esito" aria-live="polite"></div>
      </div>`;
    let fatto = false;
    const ogg = b.sentieri.map(t => ({id: t.id, gradi: t.az, sentiero: true}));
    const scena = scenaConBussola(el.querySelector(".b-scena"), generatore(`${prefisso}-${api.codice}-${k}-vista`), {oggetti: ogg, gradi: true, inizio, declinazione: b.D, seme: `${api.codice}-${k}`,
      onTocca: o => {
        if (fatto) return;
        fatto = true;
        const giusto = o.id === s.id;
        if (!giusto) errori++;
        scena.pano.evidenzia(o.id, giusto ? "giusto" : "sbagliato");
        const ultimo = k + 1 >= n;
        el.querySelector(".b-esito").innerHTML = `<div class="msg ${giusto ? "bene" : "avviso"}">${giusto ? "✅ Sentiero giusto!" : `❌ Non è questo. ${b.D ? "Il navigatore ha corretto la declinazione? " : ""}Ditevi l'azimut e controllate insieme.`}</div>
          <p class="centro"><button class="btn primario grande-btn" id="avanti">${ultimo ? "Vedi il risultato" : "Bivio successivo ▶"}</button></p>`;
        el.querySelector("#avanti").onclick = () => {
          if (!ultimo){ k++; return mostra(); }
          const stelle = errori === 0 ? 3 : errori === 1 ? 2 : errori === 2 ? 1 : 0;
          const superato = prova ? errori <= 1 : stelle > 0;
          api.fine({stelle: superato ? stelle : 0, superato, messaggio: `${n - errori} bivi giusti su ${n}.${prova && !superato ? " Per la prova puoi sbagliare al massimo un bivio." : ""}`});
        };
      }});
  };
  mostra();
}

// 12.m1: tre bivi, dal più semplice (nord in alto, niente declinazione) a quello con X e D
export const avvia = (el, api) => bivi(el, api, {prefisso: "12.m1", n: 3, titolo: "Al bivio",
  opz: k => [{ruotata: false, declinazione: false}, {ruotata: false, declinazione: true}, {ruotata: true, declinazione: true}][k]});
