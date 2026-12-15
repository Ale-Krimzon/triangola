// Sezione 2 · Allenamento «Le parti della bussola» (da soli)
// Tre tipi di domanda:
//   tocca     «Tocca la ghiera girevole» sul disegno
//   nome      «Come si chiama la parte colorata?»
//   serve     «A cosa serve l'indice?»

import {casuale} from "../motore/caso.js";
import {bussolaSvg, PARTI, parte} from "../motore/bussola.js";
import {eseguiQuiz} from "../motore/quiz.js";

const GIALLO = "#ffb300", VERDE = "#43a047", ROSSO = "#e53935";
// ago un po' girato, così non copre la casa (che si deve poter vedere e toccare)
const AGO = 55;
const minuscolo = s => s.charAt(0).toLowerCase() + s.slice(1);
const maiuscolo = s => s.charAt(0).toUpperCase() + s.slice(1);
const articolo = id => ({freccia: "la", indice: "l'", ghiera: "la", ago: "l'", casa: "la", meridiane: "le", righello: "il", basetta: "la"})[id];
const conArticolo = id => { const a = articolo(id), n = minuscolo(parte(id).nome); return a.endsWith("'") ? a + n : `${a} ${n}`; };

function opzioni(r, giusta, quante = 4){
  return r.mescola([giusta, ...r.mescola(PARTI.filter(p => p.id !== giusta.id)).slice(0, quante - 1)]);
}

function tocca(id){
  return {
    testo: `Tocca <b>${conArticolo(id)}</b> sul disegno.`,
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="bussola-grande">${bussolaSvg({ago: AGO, parti: true})}</div>`;
      corpo.querySelectorAll("[data-parte]").forEach(p => p.addEventListener("click", e => {
        e.stopPropagation();
        const scelta = p.dataset.parte, ok = scelta === id;
        corpo.innerHTML = `<div class="bussola-grande">${bussolaSvg({ago: AGO, colori: ok ? {[id]: VERDE} : {[id]: VERDE, [scelta]: ROSSO}})}</div>`;
        const spiega = `${maiuscolo(conArticolo(id))}: ${parte(id).serve}.`;
        rispondi(ok, ok ? spiega : `Hai toccato ${conArticolo(scelta)}. Quella giusta è in verde. ${spiega}`);
      }));
    },
  };
}

function nome(r, id){
  const giusta = parte(id);
  return {
    testo: `Come si chiama la parte <b>colorata</b>?`,
    disegna(corpo, rispondi){
      const ops = opzioni(r, giusta);
      corpo.innerHTML = `<div class="bussola-grande">${bussolaSvg({ago: AGO, colori: {[id]: GIALLO}})}</div>
        <div class="scelte">${ops.map(o => `<button class="btn scelta" data-id="${o.id}">${o.nome}</button>`).join("")}</div>`;
      corpo.querySelectorAll("[data-id]").forEach(b => b.onclick = () => {
        corpo.querySelectorAll("[data-id]").forEach(x => x.classList.toggle("giusta", x.dataset.id === id));
        if (b.dataset.id !== id) b.classList.add("sbagliata");
        rispondi(b.dataset.id === id, `È ${conArticolo(id)}: ${giusta.serve}.`);
      });
    },
  };
}

function serve(r, id){
  const giusta = parte(id);
  return {
    testo: `A cosa serve ${conArticolo(id)}?`,
    disegna(corpo, rispondi){
      const ops = opzioni(r, giusta, 3);
      corpo.innerHTML = `<div class="scelte colonna">${ops.map(o => `<button class="btn scelta" data-id="${o.id}">${o.serve.charAt(0).toUpperCase() + o.serve.slice(1)}</button>`).join("")}</div>`;
      corpo.querySelectorAll("[data-id]").forEach(b => b.onclick = () => {
        corpo.querySelectorAll("[data-id]").forEach(x => x.classList.toggle("giusta", x.dataset.id === id));
        if (b.dataset.id !== id) b.classList.add("sbagliata");
        rispondi(b.dataset.id === id, `${giusta.nome}: ${giusta.serve}.`);
      });
    },
  };
}

// Domande pronte, usate anche dalla prova finale
export function domandeParti(r, {tocca: nt = 3, nome: nn = 3, serve: ns = 2} = {}){
  const ids = r.mescola(PARTI.map(p => p.id));
  const q = [];
  let k = 0;
  for (let i = 0; i < nt; i++) q.push(tocca(ids[k++ % ids.length]));
  for (let i = 0; i < nn; i++) q.push(nome(r, ids[k++ % ids.length]));
  for (let i = 0; i < ns; i++) q.push(serve(r, ids[k++ % ids.length]));
  return q;
}

export function avvia(el, api){
  eseguiQuiz(el, api, {domande: domandeParti(casuale()), minimo: 6});
}
