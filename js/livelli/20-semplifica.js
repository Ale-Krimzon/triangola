// Sezione 20 · Allenamento «Dalla carta al disegno» (da soli)
// La difficoltà vera del navigatore: guardare una carta piena di segni e vederci il disegno semplice dei nostri
// livelli. Sulla carta vera c'è un reticolo; con i pennelli (bosco, lago, fiume, strada, sentiero, rocce, case) si
// dipingono i quadretti. Contano i quadretti che la cosa copre tutta (vanno dipinti) e quelli vuoti (vanno lasciati
// vuoti); quelli coperti solo in parte possono restare vuoti. Le linee vincono sulle aree. Si supera con l'80%.
// Le soluzioni le prepara chi aggiunge la carta, dipingendole nella pagina #/calibra/<id>.
import { casuale } from '../motore/caso.js';
import { pittore, confronta, perche, vuoto } from '../motore/dipingi.js';
import { cartaPronta } from './20-comune.js';

const adatta = (c) => c.disegni && c.disegni.length;
const MINIMO = 80;

export async function avvia(el, api) {
  const c = await cartaPronta(el, adatta, { cosa: 'questo allenamento' });
  if (!c) return;
  const d = casuale().scegli(c.disegni);
  const mie = vuoto(d);
  el.innerHTML = `<div class="scheda"><p class="domanda">Trasforma la carta vera in un <b>disegno semplice</b>, come quelli del gioco. Dipingi i quadretti con i pennelli.</p>
      <ul class="hint">
        <li>Se una cosa copre <b>tutto</b> il quadretto (per esempio il bosco), dipingilo.</li>
        <li>Se ne copre solo una parte, puoi lasciarlo vuoto: non conta. Ma se lo dipingi, deve essere la cosa giusta.</li>
        <li>Dove passa una <b>strada, un sentiero o un fiume</b>, dipingi la linea, anche se è nel bosco: le linee vincono.</li>
        <li>Le cose piccole (un albero, un capanno, un fosso, le curve di livello) non si disegnano.</li>
      </ul></div>
    <div class="dp-box"></div>
    <p class="centro"><button class="btn primario" id="controlla">✅ Controlla il disegno</button></p>
    <div class="dp-esito" aria-live="polite"></div>`;
  const p = pittore(el.querySelector('.dp-box'), c, d, { celle: mie });
  el.querySelector('#controlla').onclick = () => {
    const e = confronta(d.soluzione, mie);
    p.mostra(e);
    p.blocca();
    el.querySelector('#controlla').remove();
    const errori = e.celle.filter((x) => x.esito === false);
    // i consigli: un esempio per ogni tipo di errore
    const visti = new Set(), consigli = [];
    for (const x of errori) {
      const t = perche(x), tipo = t.split(':')[0].split(',')[0];
      if (visti.has(tipo) || consigli.length >= 4) continue;
      visti.add(tipo);
      consigli.push(`<li>Riga ${x.j + 1}, colonna ${x.i + 1}: ${t}.</li>`);
    }
    const superato = e.percento >= MINIMO;
    const stelle = e.percento >= 95 ? 3 : e.percento >= 88 ? 2 : superato ? 1 : 0;
    el.querySelector('.dp-esito').innerHTML = `<div class="msg ${superato ? 'bene' : 'avviso'}"><b>${e.percento}% giusto</b>: ${e.giusti} quadretti su ${e.contati} (quelli coperti solo in parte e lasciati vuoti non contano). Sulla carta: ✓ giusto, ❌ sbagliato, con accanto quello che andava messo.
      ${consigli.length ? `<ul>${consigli.join('')}</ul>` : ''}</div>
      <p class="hint">Guarda bene la carta con ✓ e ❌ (puoi ingrandire), poi vai avanti.</p>
      <p class="centro"><button class="btn primario" id="avanti">Avanti →</button></p>`;
    el.querySelector('#avanti').onclick = () => api.fine({ stelle, superato, messaggio: `Disegno giusto al ${e.percento}%.${superato ? '' : ` Serve almeno l'${MINIMO}%.`}` });
  };
}
