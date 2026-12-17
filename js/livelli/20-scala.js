// Sezione 20 · Allenamento «La scala vera» (da soli)
// Due punti della carta vera: si misura la distanza sulla carta con il righello (due tocchi, in centimetri sulla
// carta stampata) e la si trasforma in metri sul terreno con la scala.
import { casuale } from '../motore/caso.js';
import { eseguiQuiz } from '../motore/quiz.js';
import { tastierino } from '../motore/tasti.js';
import { vistaCarta, distanzaM, centimetri } from '../motore/cartareale.js';
import { cartaPronta, num } from './20-comune.js';

const adatta = (c) => c.punti && c.punti.length >= 2 && c.scala;
const cm1 = (v) => v.toLocaleString('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function domanda(r, c) {
  const [a, b] = r.mescola([...c.punti]).slice(0, 2);
  const d = distanzaM(c, a, b);
  return {
    testo: `Quanti metri ci sono <b>in linea d'aria</b> tra <b>${a.nome}</b> (A) e <b>${b.nome}</b> (B)? La carta è in scala <b>1:${num(c.scala)}</b>.`,
    disegna(corpo, rispondi) {
      corpo.innerHTML = `<p class="hint centro">📏 Righello: tocca due punti sulla carta e leggi i centimetri (sulla carta stampata). Poi trasforma con la scala.</p>
        <div class="carta-box"></div><p class="misura-letta centro">📏 Tocca il primo punto.</p><div class="tastiera-box"></div>`;
      const lettura = corpo.querySelector('.misura-letta');
      let p1 = null;
      const base = [{ ...a, testo: 'A' }, { ...b, testo: 'B' }];
      const v = vistaCarta(corpo.querySelector('.carta-box'), c, {
        segni: base,
        onTocco: (p) => {
          if (!p1) {
            p1 = p;
            v.disegna([...base, { ...p, testo: '·' }]);
            lettura.innerHTML = '📏 Ora tocca il secondo punto.';
          } else {
            const cm = centimetri(c, distanzaM(c, p1, p));
            v.disegna([...base, { linea: [p1, p] }, { ...p1, testo: '·' }, { ...p, testo: '·' }]);
            lettura.innerHTML = `📏 Sulla carta stampata: <b>${cm1(cm)} cm</b>. (Tocca di nuovo per un'altra misura.)`;
            p1 = null;
          }
        },
      });
      tastierino(corpo.querySelector('.tastiera-box'), {
        cifre: 5,
        unita: ' m',
        onInvio: (n) =>
          rispondi(Math.abs(n - d) <= Math.max(50, d * 0.1),
            `Sulla carta sono circa ${cm1(centimetri(c, d))} cm; con la scala 1:${num(c.scala)} 1 cm = ${num(c.scala / 100)} m, quindi circa <b>${num(Math.round(d / 10) * 10)} m</b>.`),
      });
    },
  };
}

export async function avvia(el, api) {
  const c = await cartaPronta(el, adatta, { cosa: 'questo allenamento' });
  if (!c) return;
  const r = casuale();
  eseguiQuiz(el, api, { domande: [...Array(4)].map(() => domanda(r, c)), minimo: 3 });
}
