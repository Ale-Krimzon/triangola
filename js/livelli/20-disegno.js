// Sezione 20 · Allenamento «Dal disegno alla carta» (da soli)
// Un disegno come quelli del gioco mostra alcuni punti di una carta vera; uno è la stella ⭐. Si tocca sulla
// carta vera dove sta la stella.
import { casuale } from '../motore/caso.js';
import { eseguiQuiz } from '../motore/quiz.js';
import { vistaCarta, distanzaM } from '../motore/cartareale.js';
import { cartaPronta, disegnoPunti, num } from './20-comune.js';

const adatta = (c) => c.punti && c.punti.length >= 4;

function domanda(r, c) {
  const scelti = r.mescola([...c.punti]).slice(0, Math.min(5, c.punti.length));
  const stella = scelti[0];
  const tolleranza = Math.max(150, Math.max(c.larghezza, c.altezza) * c.metriPerPixel * 0.04);
  return {
    testo: 'Il disegno mostra alcuni punti della carta vera, con il nord in alto. Dov\'è la stella ⭐? <b>Toccala sulla carta vera.</b>',
    disegna(corpo, rispondi) {
      corpo.innerHTML = `<div class="figura-quiz">${disegnoPunti(c, scelti, { stella })}</div><div class="carta-box"></div>`;
      let fatto = false;
      const v = vistaCarta(corpo.querySelector('.carta-box'), c, {
        onTocco: (p) => {
          if (fatto) return;
          fatto = true;
          const e = distanzaM(c, p, stella);
          v.disegna([{ ...p, testo: '📍' }, { ...stella, testo: '⭐', colore: '#2e7d32' }]);
          rispondi(e <= tolleranza, `La stella era <b>${stella.nome}</b>. Il tuo segno 📍 è a ${num(e)} m.`);
        },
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
