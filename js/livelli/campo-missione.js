// Missioni sul campo, in coppia (sezioni 6, 7 e 8).
// Il navigatore ha la carta con la bandiera 🚩 e gli strumenti (goniometro, segna l'esploratore,
// rette). L'esploratore è nel paesaggio, con la bussola: si gira, scrive quanto camminare e va.
// Arrivato alla bandiera, il suo telefono mostra il codice risultato.
//
//   missioneCampo(el, api, opzioni)
//     prefisso    per generare il campo dal codice partita
//     ruotata     la griglia della carta è ruotata rispetto al nord (sezione 6 in poi)
//     densita     quanti ostacoli
//     passi       true: l'esploratore cammina contando i doppi passi (sezione 7)
//     nascosta    true: il navigatore NON sa da dove parte l'esploratore (sezione 8)
//     aggira      true: un ostacolo proprio sulla linea dritta tra partenza e bandiera (sezione 7)
//     tratti      [min, max]: si tengono solo i campi in cui servono almeno min e al massimo max tratti dritti
//     prova       {tratti, urti}: limiti per superare la prova finale

import {generatore} from "../motore/caso.js";
import {creaCampo, strada, trattiMinimi, dist, CELLA, N, angoloGriglia, vettore, urtoIn, cammina, azimutTra} from "../motore/campo.js";
import {cartaNavigatore, marciaEsploratore} from "../motore/missione.js";

export function scenaCampo(codice, {prefisso, ruotata = true, densita = .22, nascosta = false, aggira = false, tratti = null}){
  const r = generatore(`${prefisso}-${codice}`);
  for (let t = 0; t < 200; t++){
    const campo = creaCampo(r, {ruotata, densita, minimo: aggira ? 6 : 8});
    if (aggira){
      // un lago di due celle proprio a metà della linea dritta, e niente altro in mezzo
      const m = {x: (campo.partenza.x + campo.bandiera.x) / 2, y: (campo.partenza.y + campo.bandiera.y) / 2};
      const c = Math.floor(m.x / CELLA), rr = Math.floor(m.y / CELLA);
      const g = angoloGriglia(campo.partenza, campo.bandiera), v = vettore(g + 90);
      const c2 = Math.floor((m.x + v.x * CELLA) / CELLA), r2 = Math.floor((m.y + v.y * CELLA) / CELLA);
      if (dist(campo.partenza, campo.bandiera) < 400 || [c, c2].some(x => x < 1 || x > N - 2) || [rr, r2].some(x => x < 1 || x > N - 2)) continue;
      const libere = [[c, rr], [c2, r2]].every(([x, y]) => !campo.griglia[x][y] || campo.griglia[x][y].tipo !== "punto");
      if (!libere) continue;
      for (const [x, y] of [[c, rr], [c2, r2]]) campo.griglia[x][y] = {tipo: "lago", macchia: 999};
      // partenza e bandiera fuori dal lago, e andando dritti si sbatte proprio nel lago
      if (urtoIn(campo, campo.partenza) || urtoIn(campo, campo.bandiera)) continue;
      const dritto = cammina(campo, campo.partenza, azimutTra(campo, campo.partenza, campo.bandiera), dist(campo.partenza, campo.bandiera));
      if (dritto.urto !== "lago") continue;
    }
    const minimo = strada(campo, campo.partenza, campo.bandiera);
    if (!isFinite(minimo)) continue;
    if (tratti){
      const k = trattiMinimi(campo, campo.partenza, campo.bandiera);
      if (k < tratti[0] || k > tratti[1]) continue;
    }
    return {campo, minimo, passo: Math.round((1.4 + r.intero(7) * .05) * 100) / 100, inizio: r.intero(36) * 10};
  }
  throw new Error("Missione non generata");
}

export function missioneCampo(el, api, opz){
  const {passi = false, nascosta = false, prova = null, istruzioniNav = "", istruzioniEsp = "", titolo = ""} = opz;
  const {campo, minimo, passo, inizio} = scenaCampo(api.codice, opz);

  if (api.ruolo === "nav"){
    el.innerHTML = `<div class="missione">
        <div class="quiz-testa"><span>${titolo}</span><span>Codice ${api.codice}</span></div>
        <p class="domanda">${istruzioniNav}</p>
        ${campo.X ? `<p class="hint">⚠️ Su questa carta la freccia del nord non punta verso il lato alto: guardala! Angolo sulla griglia = azimut + X; azimut = angolo sulla griglia − X.</p>` : `<p class="hint">Su questa carta il nord è in alto: l'angolo sulla griglia è già l'azimut.</p>`}
        <div class="nav-carta"></div>
        <div id="risultato"></div>
      </div>`;
    cartaNavigatore(el.querySelector(".nav-carta"), campo, {partenza: !nascosta, rette: nascosta});
    return api.chiediRisultato(el.querySelector("#risultato"), "Quando l'esploratore arriva alla bandiera, sul suo telefono compare un <b>codice risultato</b> di 4 cifre. Fattelo dire e scrivilo qui.");
  }

  el.innerHTML = `<div class="missione">
      <div class="quiz-testa"><span>${titolo}</span><span>Codice ${api.codice}</span></div>
      <p class="domanda">${istruzioniEsp}</p>
      <p class="hint">Per camminare: metti l'azimut sulla ghiera, girati finché il rosso è nella casa, poi scrivi ${passi ? "i doppi passi" : "i metri"} e premi OK.</p>
      <div class="esp-marcia"></div>
    </div>`;
  marciaEsploratore(el.querySelector(".esp-marcia"), campo, {seme: `${api.codice}-vista`, passo: passi ? passo : null, inizio, onArrivo: ({tratti, urti, metri}) => {
    const rapporto = metri / minimo;
    let stelle = rapporto <= 1.3 && urti <= 1 ? 3 : rapporto <= 1.8 && urti <= 3 ? 2 : 1;
    let superato = true, extra = "";
    if (prova){
      superato = tratti <= prova.tratti && urti <= prova.urti;
      if (!superato){ stelle = 0; extra = ` Per la prova servono al massimo ${prova.tratti} tratti e ${prova.urti} ${prova.urti === 1 ? "urto" : "urti"}.`; }
    }
    api.fine({stelle, superato, messaggio: `Bandiera raggiunta in <b>${tratti} ${tratti === 1 ? "tratto" : "tratti"}</b>, con ${urti} ${urti === 1 ? "urto" : "urti"} e ${Math.round(metri)} m di cammino (la strada più corta era di circa ${Math.round(minimo / 10) * 10} m).${extra}`});
  }});
}
