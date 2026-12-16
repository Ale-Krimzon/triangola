// Sezione 4 · Allenamento «Misura con la scala» (da soli)
//   conversione   «Su una carta 1:25.000, 1 cm sono…» → 250 m
//   misura        sulla carta, con il righello: «Quanto dista la chiesa dal rifugio?» → metri
//   al contrario  «750 m su una carta 1:25.000 quanti cm sono?» → 3 cm
// Le distanze sono sempre in linea d'aria.

import {casuale, generatore} from "../motore/caso.js";
import {creaTerritorio, cartaSvg, misuratore, distanza, cm, metriPerCm, LATO} from "../motore/carta.js";
import {tastierino} from "../motore/tasti.js";
import {eseguiQuiz} from "../motore/quiz.js";

const SCALE = [10000, 25000, 50000];
const nomeScala = s => `1:${s.toLocaleString("it-IT")}`;
const metri = m => m >= 1000 ? `${(m / 1000).toLocaleString("it-IT")} km` : `${m.toLocaleString("it-IT")} m`;
const maiuscolo = s => s.charAt(0).toUpperCase() + s.slice(1);

function scelta(corpo, rispondi, opzioni, giusta, spiega){
  corpo.innerHTML = `<div class="scelte">${opzioni.map((o, i) => `<button class="btn scelta" data-i="${i}">${o}</button>`).join("")}</div>`;
  corpo.querySelectorAll("[data-i]").forEach(b => b.onclick = () => {
    const ok = opzioni[b.dataset.i] === giusta;
    corpo.querySelectorAll("[data-i]").forEach(x => x.classList.toggle("giusta", opzioni[x.dataset.i] === giusta));
    if (!ok) b.classList.add("sbagliata");
    rispondi(ok, spiega);
  });
}

function conversione(r){
  const s = r.scegli(SCALE), n = r.scegli([1, 2, 3, 4, 5]);
  const giusta = metri(n * metriPerCm(s));
  const opzioni = r.mescola([giusta, metri(n * metriPerCm(s) / 10), metri(n * metriPerCm(s) * 10), metri(n * metriPerCm(s) * 100)]);
  return {
    testo: `Su una carta <b>${nomeScala(s)}</b>, ${n === 1 ? "<b>1 cm</b> corrisponde" : `<b>${n} cm</b> corrispondono`} a…`,
    disegna: (corpo, rispondi) => scelta(corpo, rispondi, opzioni, giusta, `In scala ${nomeScala(s)} 1 cm sulla carta è ${s.toLocaleString("it-IT")} cm sul terreno, cioè ${metri(metriPerCm(s))}: togli due zeri e hai i metri. ${n > 1 ? `${n} cm × ${metri(metriPerCm(s))} = ${giusta}.` : ""}`),
  };
}

function inversa(r){
  const s = r.scegli([10000, 25000]), cmGiusti = r.scegli([1.5, 2, 2.5, 3, 4, 5, 6]);
  const m = cmGiusti * metriPerCm(s);
  return {
    testo: `Su una carta <b>${nomeScala(s)}</b>, due punti sono a <b>${metri(m)}</b> di distanza. Quanti <b>centimetri</b> sono sulla carta?`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="tastiera-box"></div>`;
      tastierino(corpo.querySelector(".tastiera-box"), {cifre: 3, virgola: true, unita: " cm", onInvio: n => {
        const ok = Math.abs(n - cmGiusti) <= .1;
        rispondi(ok, `In scala ${nomeScala(s)} 1 cm è ${metri(metriPerCm(s))}: ${metri(m)} ÷ ${metriPerCm(s)} m = <b>${cm(cmGiusti)} cm</b>.`);
      }});
    },
  };
}

// misura sulla carta tra due luoghi; a 1:10.000 la carta mostra solo la zona intorno ai due luoghi
function misura(r, t, scala){
  const luoghi = t.luoghi.filter(l => l.id !== "lago" && l.id !== "cascina");   // la cascina è un edificio come gli altri: difficile da riconoscere
  let a, b, trovata = false;
  for (let k = 0; k < 200 && !trovata; k++){
    [a, b] = r.mescola(luoghi);
    const d = distanza(a, b);
    trovata = scala === 10000 ? d > 250 && d < 800 : d > 600 && d < 2000;
  }
  if (!trovata) scala = 25000;   // nessuna coppia vicina: si misura sulla carta intera
  const vera = distanza(a, b);
  const centro = scala === 25000 ? {x: LATO / 2, y: LATO / 2} : {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2};
  const nomeA = a.id === "vetta" ? "la vetta" : a.nome, nomeB = b.id === "vetta" ? "la vetta" : b.nome;
  return {
    testo: `Quanto dista <b>${nomeA}</b> da <b>${nomeB}</b>, in linea d'aria? Rispondi in metri.`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<p class="hint">Tocca i due simboli per misurare con il righello, poi usa la scala.</p>
        <div class="carta-box">${cartaSvg(t, {scala, centro})}</div>
        <p class="misura-letta" aria-live="polite">📏 Tocca il primo punto…</p>
        <div class="tastiera-box"></div>`;
      const letta = corpo.querySelector(".misura-letta");
      misuratore(corpo.querySelector("svg"), c => { letta.innerHTML = `📏 Sulla carta: <b>${cm(c)} cm</b>`; });
      tastierino(corpo.querySelector(".tastiera-box"), {cifre: 5, unita: " m", onInvio: n => {
        const err = Math.abs(n - vera), ok = err <= Math.max(60, vera * .1);
        const cmVeri = vera / metriPerCm(scala);
        rispondi(ok, `${maiuscolo(nomeA)} e ${nomeB} sono a circa <b>${Math.round(vera / 10) * 10} m</b>: sulla carta ${cm(cmVeri)} cm × ${metriPerCm(scala)} m.${ok ? "" : " Misura da centro a centro dei simboli e moltiplica i centimetri per i metri di 1 cm."}`);
      }});
    },
  };
}

export function domandeScala(r, {conversione: a = 2, misura: b = 4, inversa: c = 2} = {}){
  const t = creaTerritorio(generatore(String(r())));
  const q = [];
  for (let i = 0; i < a; i++) q.push(conversione(r));
  for (let i = 0; i < b; i++) q.push(misura(r, t, i % 2 ? 10000 : 25000));
  for (let i = 0; i < c; i++) q.push(inversa(r));
  return q;
}

export function avvia(el, api){
  eseguiQuiz(el, api, {domande: domandeScala(casuale()), minimo: 6});
}
