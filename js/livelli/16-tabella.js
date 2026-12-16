// Sezione 16 · Missione «Prepara e percorri la tabella di marcia» e prova «Uscita a più tappe» (in coppia)
// Il navigatore prima compila la tabella di marcia (azimut, distanza, dislivello, tempo di ogni tappa)
// e la controlla; poi guida l'esploratore di tappa in tappa. L'esploratore ha l'altimetro e le tappe
// si raggiungono una dopo l'altra. Il telefono dell'esploratore sa com'è andata.

import {generatore} from "../motore/caso.js";
import {dist, cammina, azimutTra, urtoIn} from "../motore/campo.js";
import {quota} from "../motore/rilievo.js";
import {cartaNavigatore} from "../motore/missione.js";
import {missioneCampo, scenaCampo} from "./campo-missione.js";
import {tempo} from "./16-tempi.js";

const tre = g => String(((Math.round(g) % 360) + 360) % 360).padStart(3, "0");
const MARCHE = ["⛺", "🪵", "🏕️", "🍃"];

// Le tappe: punti di riferimento o radure libere, con tratti dritti senza ostacoli
function prepara(n){
  return (campo, r) => {
    let da = campo.partenza;
    const tappe = [];
    for (let i = 0; i < n; i++){
      let scelta = null;
      for (let k = 0; k < 60 && !scelta; k++){
        const a = r() * Math.PI * 2, d = 220 + r() * 200, q = {x: da.x + Math.cos(a) * d, y: da.y + Math.sin(a) * d};
        if (q.x < 80 || q.y < 80 || q.x > 920 || q.y > 920 || urtoIn(campo, q, 25)) continue;
        if (cammina(campo, da, azimutTra(campo, da, q), dist(da, q)).urto) continue;
        if ([campo.partenza, ...tappe].some(t => dist(t, q) < 180)) continue;
        scelta = {...q, icona: i === n - 1 ? "🚩" : MARCHE[i], nome: i === n - 1 ? "la bandiera" : `la tappa ${i + 1}`};
      }
      if (!scelta) return false;
      tappe.push(scelta); da = scelta;
    }
    campo.tappe = tappe; campo.bandiera = tappe.at(-1);
    return true;
  };
}

export function tabella(el, api, {prefisso, n, ruotata, prova = null, titolo}){
  const opz = {prefisso, ruotata, densita: .1, passi: true, rilievo: true, prepara: prepara(n), prova, titolo,
    esploratore: {altimetro: true, salita: true}, arrivo: "Tutte le tappe raggiunte",
    istruzioniEsp: `Il navigatore ti guida di tappa in tappa (${n} tappe). Conta i doppi passi e tieni d'occhio l'altimetro: dopo ogni tappa diglielo.`};
  if (api.ruolo !== "nav") return missioneCampo(el, api, opz);

  const {campo} = scenaCampo(api.codice, opz);
  const giro = [campo.partenza, ...campo.tappe], ril = campo.rilievo;
  const vero = giro.slice(1).map((b, i) => {
    const a = giro[i], d = dist(a, b), dz = quota(ril, b) - quota(ril, a);
    return {az: azimutTra(campo, a, b), d, dz, t: tempo(d / 1000, Math.max(0, dz), Math.max(0, -dz))};
  });
  el.innerHTML = `<div class="missione">
      <div class="quiz-testa"><span>${titolo}</span><span>Codice ${api.codice}</span></div>
      <p class="domanda"><b>1. Prepara la tabella di marcia.</b> Per ogni tappa misura sulla carta azimut e distanza, leggi il dislivello sulle curve di livello (+ se sali, − se scendi) e calcola il tempo: 15 min per km, 15 min ogni 100 m di salita, 5 min ogni 100 m di discesa.</p>
      ${campo.X ? `<p class="hint">⚠️ Freccia del nord ruotata: azimut = angolo sulla griglia − X.</p>` : ""}
      <div class="nav-carta"></div>
      <div class="tabella-marcia"><table>
        <thead><tr><th>Tappa</th><th>Azimut</th><th>Metri</th><th>Dislivello</th><th>Minuti</th></tr></thead>
        <tbody>${vero.map((_, i) => `<tr data-i="${i}"><td>${i ? campo.tappe[i - 1].icona : "🔵"} → ${campo.tappe[i].icona}</td>
          <td><input inputmode="numeric" data-c="az" aria-label="Azimut tappa ${i + 1}"></td><td><input inputmode="numeric" data-c="d" aria-label="Metri tappa ${i + 1}"></td>
          <td><input inputmode="text" data-c="dz" aria-label="Dislivello tappa ${i + 1}" placeholder="+/−"></td><td><input inputmode="numeric" data-c="t" aria-label="Minuti tappa ${i + 1}"></td></tr>`).join("")}</tbody>
      </table></div>
      <p class="centro"><button class="btn primario" id="controlla">Controlla la tabella</button></p>
      <div id="giudizio" aria-live="polite"></div>
      <div id="risultato"></div>
    </div>`;
  cartaNavigatore(el.querySelector(".nav-carta"), campo, {partenza: true, bandiera: false, fissi: campo.tappe.map(t => ({...t, testo: t.icona, grande: true}))});
  el.querySelector("#controlla").onclick = () => {
    let giuste = 0, tot = 0;
    el.querySelectorAll("tbody tr").forEach(tr => {
      const v = vero[Number(tr.dataset.i)];
      tr.querySelectorAll("input").forEach(inp => {
        const x = Number(String(inp.value).replace(",", ".").replace("−", "-")), c = inp.dataset.c;
        const ok = inp.value !== "" && (c === "az" ? Math.abs(((x - v.az) % 360 + 540) % 360 - 180) <= 5 : c === "d" ? Math.abs(x - v.d) <= Math.max(30, v.d * .1) : c === "dz" ? Math.abs(x - v.dz) <= 10 : Math.abs(x - v.t) <= Math.max(3, v.t * .15));
        tot++; if (ok) giuste++;
        inp.classList.toggle("giusta", ok); inp.classList.toggle("sbagliata", !ok);
        inp.title = c === "az" ? `${tre(v.az)}°` : c === "d" ? `${Math.round(v.d / 10) * 10} m` : c === "dz" ? `${v.dz > 0 ? "+" : ""}${Math.round(v.dz)} m` : `${v.t} min`;
      });
    });
    el.querySelector("#giudizio").innerHTML = `<div class="msg ${giuste >= tot * .8 ? "bene" : "avviso"}">Caselle giuste: <b>${giuste} su ${tot}</b>. ${giuste === tot ? "Tabella perfetta!" : "Tocca una casella rossa: compare il valore giusto."}</div>
      <p class="domanda"><b>2. Ora guida l'esploratore</b> di tappa in tappa con la tua tabella. Tempo previsto in tutto: <b>${vero.reduce((s, v) => s + v.t, 0)} minuti</b> di cammino.</p>`;
    el.querySelectorAll("input.sbagliata").forEach(inp => inp.onclick = () => { inp.placeholder = inp.title; inp.value = ""; });
    api.chiediRisultato(el.querySelector("#risultato"), "Quando l'esploratore arriva all'ultima tappa, sul suo telefono compare un <b>codice risultato</b> di 4 cifre. Fattelo dire e scrivilo qui.");
  };
}

export const avvia = (el, api) => tabella(el, api, {prefisso: "16.m1", n: 3, ruotata: false, titolo: "Tabella di marcia"});
