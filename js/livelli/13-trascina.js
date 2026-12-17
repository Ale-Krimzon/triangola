// Sezione 13 · Allenamento «Trascina e abbina» (da soli)
// Quattro profili (montagne viste di lato) e quattro simboli con le curve di livello (viste dall'alto),
// mescolati in basso. Si trascina ogni simbolo accanto al suo profilo, poi «Controlla».
// Funziona anche senza trascinare: tocca un simbolo, poi tocca il posto dove metterlo.
// Ogni manche è una «domanda» di eseguiQuiz: è giusta se tutte e quattro le coppie sono giuste.

import {casuale} from "../motore/caso.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {MONTAGNE, sagomaSvg, simboloSvg, scalaComune} from "../motore/montagne.js";

const QUANTE = 4;   // coppie per manche

function manche(r){
  const chiavi = r.mescola(Object.keys(MONTAGNE)).slice(0, QUANTE);
  const scala = scalaComune(chiavi.map(k => MONTAGNE[k]));
  return {
    testo: "Trascina ogni <b>simbolo</b> accanto al suo <b>profilo</b>. I profili sono visti da sud: ovest a sinistra, est a destra.",
    disegna(corpo, rispondi){
      corpo.innerHTML = `<div class="abbina">
          ${chiavi.map((k, i) => `<div class="abbina-riga"><div class="abbina-profilo">${sagomaSvg(MONTAGNE[k], scala)}</div><div class="abbina-posto" data-giusta="${k}"></div></div>`).join("")}
          <div class="abbina-vassoio">${r.mescola([...chiavi]).map(k => `<div class="abbina-carta" data-k="${k}">${simboloSvg(MONTAGNE[k], {lettere: true})}</div>`).join("")}</div>
          <p class="centro"><button class="btn primario" id="controlla" disabled>Controlla</button></p>
        </div>`;
      const vassoio = corpo.querySelector(".abbina-vassoio"), controlla = corpo.querySelector("#controlla");
      let scelta = null, finito = false;

      const aggiorna = () => {
        corpo.querySelectorAll(".abbina-posto").forEach(p => p.classList.toggle("vuoto", !p.firstElementChild));
        controlla.disabled = [...corpo.querySelectorAll(".abbina-posto")].some(p => !p.firstElementChild);
      };
      const seleziona = c => {
        if (scelta) scelta.classList.remove("scelta");
        scelta = c === scelta ? null : c;
        if (scelta) scelta.classList.add("scelta");
      };
      // mette la carta in un posto (o nel vassoio); se il posto era occupato, quella carta torna nel vassoio
      const metti = (carta, dove) => {
        if (!dove || finito) return;
        if (dove.classList.contains("abbina-posto") && dove.firstElementChild && dove.firstElementChild !== carta) vassoio.append(dove.firstElementChild);
        dove.append(carta);
        seleziona(null);
        aggiorna();
      };
      const bersaglio = (x, y) => document.elementFromPoint(x, y)?.closest(".abbina-posto, .abbina-vassoio");

      corpo.querySelectorAll(".abbina-carta").forEach(carta => {
        let p0 = null;
        carta.addEventListener("pointerdown", e => {
          if (finito) return;
          p0 = {x: e.clientX, y: e.clientY, mosso: false};
          carta.setPointerCapture(e.pointerId);
        });
        carta.addEventListener("pointermove", e => {
          if (!p0) return;
          const dx = e.clientX - p0.x, dy = e.clientY - p0.y;
          if (!p0.mosso && Math.hypot(dx, dy) < 8) return;
          p0.mosso = true;
          carta.classList.add("in-volo");
          carta.style.transform = `translate(${dx}px, ${dy}px)`;
          corpo.querySelectorAll(".sopra").forEach(x => x.classList.remove("sopra"));
          carta.style.visibility = "hidden";                 // per vedere cosa c'è sotto il dito
          bersaglio(e.clientX, e.clientY)?.classList.add("sopra");
          carta.style.visibility = "";
        });
        const lascia = e => {
          if (!p0) return;
          const mosso = p0.mosso; p0 = null;
          carta.classList.remove("in-volo"); carta.style.transform = "";
          corpo.querySelectorAll(".sopra").forEach(x => x.classList.remove("sopra"));
          if (!mosso) return seleziona(carta);              // un tocco: la seleziono
          carta.style.visibility = "hidden";
          const dove = bersaglio(e.clientX, e.clientY);
          carta.style.visibility = "";
          metti(carta, dove);
        };
        carta.addEventListener("pointerup", lascia);
        carta.addEventListener("pointercancel", () => { p0 = null; carta.classList.remove("in-volo"); carta.style.transform = ""; });
      });
      // tocco su un posto vuoto o sul vassoio, con un simbolo selezionato
      corpo.querySelectorAll(".abbina-posto, .abbina-vassoio").forEach(d => d.addEventListener("click", e => {
        if (scelta && !e.target.closest(".abbina-carta")) metti(scelta, d);
      }));

      controlla.onclick = () => {
        finito = true; seleziona(null);
        let giuste = 0;
        corpo.querySelectorAll(".abbina-posto").forEach(p => {
          const ok = p.firstElementChild.dataset.k === p.dataset.giusta;
          giuste += ok;
          p.classList.add(ok ? "giusto" : "sbagliato");
          p.title = MONTAGNE[p.dataset.giusta].nome;
        });
        controlla.hidden = true;
        const nomi = chiavi.map(k => MONTAGNE[k].nome.toLowerCase()).join(", ");
        rispondi(giuste === QUANTE, `${giuste} coppie giuste su ${QUANTE}. Dall'alto in basso erano: ${nomi}.`);
      };
      aggiorna();
    },
  };
}

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: [manche(r), manche(r), manche(r)], minimo: 2});
}
