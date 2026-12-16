// Esegue una serie di domande una dopo l'altra, con il punteggio alla fine.
// Usato dagli allenamenti e dalle prove fatte da soli.
//
//   eseguiQuiz(el, api, {domande, minimo})
//   domande: [{testo, disegna(corpo, rispondi)}]
//     testo     la domanda (HTML)
//     disegna   disegna la domanda dentro «corpo»; quando chi gioca ha risposto chiama
//               rispondi(giusta, spiegazione). Dopo la risposta il corpo non si tocca più.
//   minimo: risposte giuste per superare il livello.
// Stelle: tutte giuste 3, una in più del minimo 2, il minimo 1.

export function eseguiQuiz(el, api, {domande, minimo}){
  const n = domande.length;
  let i = 0, giuste = 0;

  function mostra(){
    const q = domande[i];
    el.innerHTML = `<div class="quiz">
        <div class="quiz-testa"><span>Domanda ${i + 1} di ${n}</span><span>${"●".repeat(i)}${"○".repeat(n - i)}</span></div>
        <p class="domanda">${q.testo}</p>
        <div class="q-corpo"></div>
        <div class="q-esito" aria-live="polite"></div>
      </div>`;
    const corpo = el.querySelector(".q-corpo"), esito = el.querySelector(".q-esito");
    let fatto = false;
    q.disegna(corpo, (ok, spiega = "") => {
      if (fatto) return;
      fatto = true;
      if (ok) giuste++;
      corpo.classList.add("bloccato");
      esito.innerHTML = `<div class="msg ${ok ? "bene" : "avviso"}">${ok ? "✅ Giusto! " : "❌ Non proprio. "}${spiega}</div>
        <p class="centro"><button class="btn primario grande-btn" id="avanti">${i + 1 < n ? "Avanti →" : "Vedi il risultato"}</button></p>`;
      const avanti = esito.querySelector("#avanti");
      avanti.onclick = () => { i++; i < n ? mostra() : fine(); };
      avanti.focus({preventScroll: true});
      esito.scrollIntoView({block: "nearest", behavior: "smooth"});
    });
  }

  function fine(){
    const stelle = giuste === n ? 3 : giuste >= minimo + 1 ? 2 : giuste >= minimo ? 1 : 0;
    api.fine({stelle, superato: giuste >= minimo, messaggio: `Hai risposto giusto a ${giuste} domande su ${n}.${giuste < minimo ? ` Ne servono almeno ${minimo}.` : ""}`});
  }

  mostra();
}

// Una domanda a scelta: {testo, figura?, opzioni: [{t, ok?}], spiega}. Le opzioni vengono mescolate con r.
export function domandaScelta(r, {testo, figura = "", opzioni, spiega}){
  const ordine = r.mescola(opzioni);
  return {
    testo,
    disegna(corpo, rispondi){
      corpo.innerHTML = `${figura ? `<div class="figura-quiz">${figura}</div>` : ""}<div class="scelte colonna">${ordine.map((o, i) => `<button class="btn scelta" data-i="${i}">${o.t}</button>`).join("")}</div>`;
      corpo.querySelectorAll("[data-i]").forEach(b => b.onclick = () => {
        const o = ordine[Number(b.dataset.i)];
        corpo.querySelectorAll("[data-i]").forEach(x => x.classList.toggle("giusta", !!ordine[Number(x.dataset.i)].ok));
        b.classList.add(o.ok ? "giusta" : "sbagliata");
        rispondi(!!o.ok, spiega);
      });
    },
  };
}
