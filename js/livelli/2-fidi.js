// Sezione 2 · Allenamento «Ti fidi della bussola?» (da soli)
// Situazioni illustrate: chi gioca decide se la lettura della bussola è affidabile.

import {casuale} from "../motore/caso.js";
import {eseguiQuiz} from "../motore/quiz.js";

export const SITUAZIONI = [
  {scena: "🧍 🧭 🌳🌳", testo: "Sei in mezzo a un prato. Tieni la bussola piatta sul palmo, all'altezza del petto, e aspetti che l'ago si fermi.",
    fido: true, perche: "È il modo giusto: piatta, ferma e lontana dal ferro."},
  {scena: "🪵 🧭 🌲🌲", testo: "Sei seduto su un tronco nel bosco, lontano da zaini e telefoni, con la bussola ben piatta.",
    fido: true, perche: "Il legno non disturba l'ago: puoi fidarti."},
  {scena: "🚗 … 🚶 🧭", testo: "Prima di leggere la bussola ti allontani di una decina di passi dalla macchina.",
    fido: true, perche: "A una decina di passi il ferro dell'auto non disturba più l'ago."},
  {scena: "🎒 … 🧍 🧭", testo: "Posi lo zaino, con dentro pentolino e chiavi, e ti sposti di qualche passo prima di leggere.",
    fido: true, perche: "Lontano dagli oggetti di metallo l'ago è libero di indicare il nord."},
  {scena: "🚗 🧭", testo: "Appoggi la bussola sul cofano della macchina, così la leggi meglio.",
    fido: false, perche: "L'auto è di ferro: attira l'ago e lo fa sbagliare. Allontanati di una decina di passi."},
  {scena: "📱 🧭 ✋", testo: "Tieni la bussola nella stessa mano del telefono.",
    fido: false, perche: "Il telefono ha dentro calamite e circuiti che spostano l'ago: tienilo in tasca, lontano."},
  {scena: "🧭 ↗️ 😬", testo: "La bussola è inclinata e l'ago resta incastrato contro il vetro.",
    fido: false, perche: "Se la bussola è storta l'ago non gira libero: tienila sempre piatta."},
  {scena: "🚧 🧭", testo: "Sei appoggiato a un cancello di ferro mentre leggi la bussola.",
    fido: false, perche: "Il ferro del cancello attira l'ago: spostati di qualche passo."},
  {scena: "⚡ 🗼 🧭", testo: "Sei proprio sotto i fili dell'alta tensione.",
    fido: false, perche: "I fili della corrente disturbano l'ago: allontanati prima di leggere."},
  {scena: "🔪 🧭", testo: "Il coltellino aperto è appoggiato proprio sopra la bussola.",
    fido: false, perche: "La lama d'acciaio attira l'ago: mettila via mentre leggi."},
  {scena: "🧲 🧭 🌙", testo: "Hai lasciato la bussola tutta la notte attaccata a una calamita da frigo.",
    fido: false, perche: "Una calamita forte può rovinare l'ago o addirittura girarlo al contrario. Controlla con il sole prima di fidarti."},
];

function domanda(sit){
  return {
    testo: "Ti fidi di quello che dice la bussola?",
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="scena-fidi" aria-hidden="true">${sit.scena}</div>
        <p>${sit.testo}</p>
        <div class="scelte"><button class="btn scelta" data-f="1">👍 Mi fido</button><button class="btn scelta" data-f="0">👎 Non mi fido</button></div>`;
      corpo.querySelectorAll("[data-f]").forEach(b => b.onclick = () => {
        const scelta = b.dataset.f === "1", ok = scelta === sit.fido;
        corpo.querySelectorAll("[data-f]").forEach(x => x.classList.toggle("giusta", (x.dataset.f === "1") === sit.fido));
        if (!ok) b.classList.add("sbagliata");
        rispondi(ok, sit.perche);
      });
    },
  };
}

// almeno 3 situazioni «mi fido» in un giro da 8, così non conviene rispondere sempre «no»
export function domandeFidi(r, n = 8){
  const si = r.mescola(SITUAZIONI.filter(s => s.fido)), no = r.mescola(SITUAZIONI.filter(s => !s.fido));
  const nSi = Math.min(si.length, Math.max(1, Math.round(n * 3 / 8)));
  return r.mescola([...si.slice(0, nSi), ...no.slice(0, n - nSi)]).map(domanda);
}

export function avvia(el, api){
  eseguiQuiz(el, api, {domande: domandeFidi(casuale()), minimo: 6});
}
