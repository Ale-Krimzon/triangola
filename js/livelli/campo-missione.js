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
//     prova       {tratti, urti, minuti}: limiti per superare la prova finale
//     declinazione true: la bussola indica il nord magnetico, a D gradi dal nord della carta (sezione 11)
//     scala       true: la carta ha una scala scritta (1:5 000, 1:10 000 o 1:20 000) e il goniometro misura
//                 in centimetri (sezione 10)
//     lontana     distanza minima tra partenza e bandiera, in quadretti (default 8)
//     rilievo     true o {ripida}: colline e curve di livello (sezioni 13–17)
//     prepara     (campo, r) → true/false: ritocchi della scena (sentieri, torrenti, tappe…); false = rifai
//     esploratore {altimetro, salita, nebbia, errore, raggio, bandieraVista, bandieraIcona}: opzioni della marcia
//     arrivo      la frase finale, es. «Rifugio raggiunto» (default «Bandiera raggiunta»)
//     utm         true: la carta ha il reticolato con le coordinate UTM (sezione 19); scena.utm = {e0, n0, fuso}
//     gps         true (con utm): l'esploratore ha il pulsante 📡 GPS con le sue coordinate
//     cartaNav    opzioni in più per la carta del navigatore (per esempio {bandiera: false, segnaBandiera: true})

import {generatore} from "../motore/caso.js";
import {creaCampo, strada, trattiMinimi, dist, CELLA, N, angoloGriglia, vettore, urtoIn, cammina, azimutTra} from "../motore/campo.js";
import {cartaNavigatore, marciaEsploratore} from "../motore/missione.js";

export function scenaCampo(codice, {prefisso, ruotata = true, densita = .22, nascosta = false, aggira = false, tratti = null, declinazione = false, scala = false, lontana = 8, rilievo = false, prepara = null}){
  const r = generatore(`${prefisso}-${codice}`);
  for (let t = 0; t < 200; t++){
    const campo = creaCampo(r, {ruotata, densita, minimo: aggira ? 6 : lontana, declinazione, rilievo});
    if (prepara && !prepara(campo, r)) continue;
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
      // il metodo dei 90° deve funzionare almeno da una parte (destra o sinistra), senza altri ostacoli in mezzo
      if (!latoLibero(campo, dritto.pos, [[c, rr], [c2, r2]], 1) && !latoLibero(campo, dritto.pos, [[c, rr], [c2, r2]], -1)) continue;
    }
    let minimo = 0, ok = true;
    const giro = campo.tappe ? [campo.partenza, ...campo.tappe] : [campo.partenza, campo.bandiera];
    for (let i = 0; i + 1 < giro.length && ok; i++){ const d = strada(campo, giro[i], giro[i + 1]); if (!isFinite(d)) ok = false; minimo += d; }
    if (!ok) continue;
    if (tratti){
      const k = trattiMinimi(campo, campo.partenza, campo.bandiera);
      if (k < tratti[0] || k > tratti[1]) continue;
    }
    // le coordinate UTM dell'angolo in basso a sinistra (da un generatore a parte, per non cambiare i campi delle altre missioni):
    // dalle parti della Marsica, fuso 33T
    const ru = generatore(`${prefisso}-${codice}-utm`);
    const utm = {e0: (355 + ru.intero(30)) * 1000 + ru.intero(10) * 100, n0: (4640 + ru.intero(25)) * 1000 + ru.intero(10) * 100, fuso: "33T"};
    return {campo, minimo, utm, passo: Math.round((1.4 + r.intero(7) * .05) * 100) / 100, inizio: r.intero(36) * 10, scala: scala ? r.scegli([5000, 10000, 20000]) : null};
  }
  throw new Error("Missione non generata");
}

// Dal punto dove si sbatte contro il lago, girando di 90° dalla parte «lato» (1 destra, −1 sinistra):
// esiste un numero di passi di lato con cui si supera il lago e si torna sulla linea senza urti?
function latoLibero(campo, colpo, celle, lato){
  const az = azimutTra(campo, campo.partenza, campo.bandiera), v = vettore(az + campo.X);
  // quanto avanti bisogna andare per superare il lago, più un po' di margine
  let oltre = 0;
  for (const [x, y] of celle) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]])
    oltre = Math.max(oltre, (x * CELLA + dx * CELLA - colpo.x) * v.x + (y * CELLA + dy * CELLA - colpo.y) * v.y);
  oltre += 30;
  for (let L = 20; L <= 300; L += 10){
    const s1 = cammina(campo, colpo, az + 90 * lato, L); if (s1.urto) return false;
    const s2 = cammina(campo, s1.pos, az, oltre); if (s2.urto) continue;
    const s3 = cammina(campo, s2.pos, az - 90 * lato, L); if (s3.urto) continue;
    const s4 = cammina(campo, s3.pos, azimutTra(campo, s3.pos, campo.bandiera), dist(s3.pos, campo.bandiera)); if (s4.urto) continue;
    return true;
  }
  return false;
}

export function missioneCampo(el, api, opz){
  const {passi = false, nascosta = false, prova = null, istruzioniNav = "", istruzioniEsp = "", titolo = ""} = opz;
  const {campo, minimo, passo, inizio, scala, utm: U} = scenaCampo(api.codice, opz);
  const utm = opz.utm ? U : null;
  const D = campo.D;
  const avvisoNord = campo.X
    ? `⚠️ Su questa carta la freccia del nord non punta verso il lato alto: guardala! Angolo sulla griglia = azimut + X; azimut = angolo sulla griglia − X.`
    : `Su questa carta il nord è in alto: l'angolo sulla griglia è già l'azimut.`;
  const avvisoD = D ? ` 🧭 Declinazione <b>${Math.abs(D)}° ${D > 0 ? "est" : "ovest"}</b>: la bussola segna il nord magnetico. Azimut per la bussola = azimut della carta ${D > 0 ? `− ${D}` : `+ ${-D}`}; e al contrario, quello che legge l'esploratore ${D > 0 ? `+ ${D}` : `− ${-D}`}.` : "";
  const avvisoScala = scala ? ` 📏 Scala <b>1:${scala.toLocaleString("it-IT")}</b>: 1 cm sulla carta = ${scala / 100} m sul terreno. Il goniometro misura in centimetri.` : "";

  if (api.ruolo === "nav"){
    el.innerHTML = `<div class="missione">
        <div class="quiz-testa"><span>${titolo}</span><span>Codice ${api.codice}</span></div>
        <p class="domanda">${typeof istruzioniNav === "function" ? istruzioniNav(campo, utm) : istruzioniNav}</p>
        <p class="hint">${avvisoNord}${avvisoD}${avvisoScala}</p>
        <div class="nav-carta"></div>
        <div id="risultato"></div>
      </div>`;
    const esp = opz.esploratore || {};
    cartaNavigatore(el.querySelector(".nav-carta"), campo, {partenza: !nascosta, rette: nascosta, scala, utm, bandiera: !campo.tappe, bandieraIcona: esp.bandieraIcona || "🚩",
      fissi: (campo.tappe || []).map((t, i) => ({...t, testo: `${t.icona || "🚩"}`, grande: true})), ...(opz.cartaNav || {})});
    return api.chiediRisultato(el.querySelector("#risultato"), `Quando l'esploratore arriva ${campo.tappe ? "all'ultima tappa" : (opz.esploratore || {}).bandieraIcona ? "alla meta" : "alla bandiera"}, sul suo telefono compare un <b>codice risultato</b> di 4 cifre. Fattelo dire e scrivilo qui.`);
  }

  el.innerHTML = `<div class="missione">
      <div class="quiz-testa"><span>${titolo}</span><span>Codice ${api.codice}</span></div>
      <p class="domanda">${typeof istruzioniEsp === "function" ? istruzioniEsp(campo, utm) : istruzioniEsp}</p>
      <p class="hint">Per camminare: metti l'azimut sulla ghiera, girati finché il rosso è nella casa, poi scrivi ${passi ? "i doppi passi" : "i metri"} e premi OK.</p>
      ${prova && prova.minuti ? `<p class="centro tempo-box">⏱️ Tempo: <b class="tempo">0:00</b> su ${prova.minuti}:00</p>` : ""}
      <div class="esp-marcia"></div>
    </div>`;
  const inizioOra = Date.now();
  const minuti = () => (Date.now() - inizioOra) / 60000;
  const fmt = m => `${Math.floor(m)}:${String(Math.floor(m * 60) % 60).padStart(2, "0")}`;
  if (prova && prova.minuti){
    const orologio = setInterval(() => {
      const t = el.querySelector(".tempo");
      if (!t){ clearInterval(orologio); return; }
      t.textContent = fmt(minuti());
      t.classList.toggle("oltre", minuti() > prova.minuti);
    }, 1000);
  }
  marciaEsploratore(el.querySelector(".esp-marcia"), campo, {...(opz.esploratore || {}), gps: utm && opz.gps ? {...utm, errore: 8} : null, tappe: campo.tappe || null, seme: `${api.codice}-vista`, passo: passi ? passo : null, inizio, linea: opz.aggira ? {da: campo.partenza, a: campo.bandiera} : null, onArrivo: ({tratti, urti, metri}) => {
    const rapporto = metri / minimo;
    let stelle = rapporto <= 1.3 && urti <= 1 ? 3 : rapporto <= 1.8 && urti <= 3 ? 2 : 1;
    let superato = true, extra = "";
    if (prova){
      const m = minuti();
      superato = tratti <= (prova.tratti ?? Infinity) && urti <= (prova.urti ?? Infinity) && (!prova.minuti || m <= prova.minuti);
      if (prova.minuti) extra += ` Tempo: <b>${fmt(m)}</b>.`;
      if (!superato){ stelle = 0; extra += ` Per la prova servono ${[prova.tratti != null ? `al massimo ${prova.tratti} tratti` : "", prova.urti != null ? `al massimo ${prova.urti} ${prova.urti === 1 ? "urto" : "urti"}` : "", prova.minuti ? `al massimo ${prova.minuti} minuti` : ""].filter(Boolean).join(", ")}.`; }
    }
    api.fine({stelle, superato, messaggio: `${opz.arrivo || "Bandiera raggiunta"} in <b>${tratti} ${tratti === 1 ? "tratto" : "tratti"}</b>, con ${urti} ${urti === 1 ? "urto" : "urti"} e ${Math.round(metri)} m di cammino (la strada più corta era di circa ${Math.round(minimo / 10) * 10} m).${extra}`});
  }});
}
