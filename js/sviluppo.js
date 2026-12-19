// Modalità sviluppatore: per provare il sito senza rigiocare tutto.
// Si apre toccando 7 volte "Versione del sito" nella pagina Info, poi si inserisce il PIN.
//
// Non è una protezione vera (il sito non ha server: chi legge il codice può aggirarla),
// serve solo a tenerla lontana dai ragazzi. Agisce solo sui progressi di questo dispositivo.
//
// Per cambiare PIN: apri la console del browser sul sito e scrivi
//   crypto.subtle.digest("SHA-256", new TextEncoder().encode("triangola-sviluppo:" + "NUOVOPIN"))
//     .then(b => console.log([...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("")))
// e copia il risultato qui sotto.
const PIN_HASH = "5d7984a9205332c66a82d6ba82781d83037c8f901d5beaaf80ff356a7319966c";
const CHIAVE = "triangola.sviluppo";

import {SEZIONI} from "./dati.js";
import * as PR from "./progressi.js";
import {CARTE} from "./carte.js";

async function hash(testo){
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(testo));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
const aperta = () => { try { return sessionStorage.getItem(CHIAVE) === "1"; } catch(e){ return false; } };

export function pannelloSviluppo(el, ridisegna){
  if (!aperta()){
    el.innerHTML = `<section class="scheda sviluppo"><h3>🛠️ Modalità sviluppatore</h3>
        <div class="row"><input id="pin" type="password" inputmode="numeric" autocomplete="off" placeholder="PIN"><button class="btn" id="pinOk">Entra</button></div>
        <div id="pinMsg"></div></section>`;
    const prova = async () => {
      if (!window.crypto || !crypto.subtle){ el.querySelector("#pinMsg").innerHTML = `<div class="msg avviso">Serve una connessione sicura (https).</div>`; return; }
      if (await hash("triangola-sviluppo:" + el.querySelector("#pin").value.trim()) === PIN_HASH){
        try { sessionStorage.setItem(CHIAVE, "1"); } catch(e){}
        pannelloSviluppo(el, ridisegna);
      } else el.querySelector("#pinMsg").innerHTML = `<div class="msg avviso">PIN sbagliato.</div>`;
    };
    el.querySelector("#pinOk").onclick = prova;
    el.querySelector("#pin").addEventListener("keydown", e => { if (e.key === "Enter") prova(); });
    el.querySelector("#pin").focus();
    return;
  }
  el.innerHTML = `<section class="scheda sviluppo"><h3>🛠️ Modalità sviluppatore</h3>
      <p class="hint">Agisce solo sui progressi di questo dispositivo.</p>
      <div class="row">
        <button class="btn" data-az="sblocca">🔓 Sblocca tutto</button>
        <button class="btn" data-az="tutto">✅ Segna tutto come fatto</button>
        <button class="btn pericolo" data-az="azzera">Azzera progressi</button>
        <button class="btn" data-az="esci">Esci</button>
      </div>
      <div id="svMsg"></div>
      <h4>🗺️ Carte: punti e disegni</h4>
      <p class="hint">Le pagine per preparare le carte di js/carte.js: 📍 Punti (metriPerPixel e punti) e ✏️ Disegno (la soluzione di «Dalla carta al disegno»).</p>
      ${CARTE.length ? CARTE.map(c => `<div class="row"><span>${c.nome}</span>
        <a class="btn piccolo" href="#/calibra/${c.id}">📍 Punti</a><a class="btn piccolo" href="#/calibra/${c.id}/disegno">✏️ Disegno</a></div>`).join("")
        : `<p class="hint">Nessuna carta in js/carte.js.</p>`}</section>`;
  const msg = t => el.querySelector("#svMsg").innerHTML = `<div class="msg">${t}</div>`;
  el.querySelectorAll("[data-az]").forEach(b => b.onclick = () => {
    const az = b.dataset.az;
    if (az === "sblocca"){
      // tutte le prove finali (sezioni completate) + i livelli della sezione speciale: si apre tutto
      for (const s of SEZIONI) for (const l of s.livelli) if (l.tipo === "prova" || s.bloccata) PR.segnaLivello(l.id, true, 3);
      msg("Tutte le sezioni e tutti i livelli sono sbloccati.");
    } else if (az === "tutto"){
      for (const s of SEZIONI) for (const l of s.livelli) PR.segnaLivello(l.id, true, 3);
      msg("Tutti i livelli sono segnati come fatti, con 3 stelline.");
    } else if (az === "azzera"){ PR.azzera(); msg("Progressi azzerati."); }
    else if (az === "esci"){ try { sessionStorage.removeItem(CHIAVE); } catch(e){} el.innerHTML = ""; return; }
    if (ridisegna) ridisegna();
  });
}
