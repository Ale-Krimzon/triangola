// =====================================================================================
// IL FASCICOLO della missione speciale: l'introduzione «da missione militare», che spiega anche le regole
// =====================================================================================
import { VEDI, SENTI, PRESA } from './lupi.js';

export const TURNI = 10; // quanti turni resistere prima del messaggio radio
export const MAX_TRATTO = 100; // metri al massimo per tratto

// Il testo del fascicolo, a schede. codice = il codice operazione (quello della partita)
export const fascicolo = (codice) => [
  { titolo: '1. SITUAZIONE', testo: `Ore 17:40. La vostra squadra è rimasta isolata in un settore di 1 km × 1 km di bosco e radure. La radio funziona solo tra voi due. Nel settore si muove un <b>branco di lupi</b>: non attraversano laghi e rocce, ma fiutano chi è vicino e cacciano insieme.` },
  { titolo: '2. OBIETTIVO', testo: `<b>Fase 1</b>: resistere <b>${TURNI} turni</b> senza farvi raggiungere.<br><b>Fase 2</b>: al turno ${TURNI} arriverà un <b>messaggio radio</b> con la posizione del rifugio. Decifratelo sulla carta e raggiungetelo.` },
  { titolo: '3. RUOLI', testo: `<b>🧭 Esploratore</b>: è sul terreno. Ha la bussola, vede i lupi vicini (entro ${VEDI} m) e sente ululare quelli lontani (fino a ${SENTI} m). <b>Riferisce tutto</b>: azimut e distanza.<br><b>🗺️ Navigatore</b>: è al comando, con la carta. <b>Non vede i lupi</b>: li segna sulla carta da quello che gli viene riferito, e decide la rotta.` },
  { titolo: '4. REGOLE DI INGAGGIO', testo: `Ogni tratto è al massimo ${MAX_TRATTO} m. Un lupo a meno di ${PRESA} m: <b>missione fallita</b>. Un segno di lupo sulla carta invecchia: nel frattempo il lupo si è mosso. Laghi e rocce fermano i lupi: usateli.` },
  { titolo: '5. COMUNICAZIONI', testo: `Stesso codice operazione sui due apparecchi: <b>${codice}</b>. Parlatevi chiaro: prima l'azimut, poi i metri.<br><i>Buona fortuna. Passo e chiudo.</i>` },
];

// Scrive il testo un carattere alla volta (macchina da scrivere); un tocco lo completa subito.
// I tag HTML (<b>…) si scrivono interi, non a pezzi.
export function macchinaDaScrivere(el, html, veloce = 12) {
  const pezzi = html.match(/<[^>]+>|&[a-z]+;|[^<&]/g) || [];
  let i = 0, fermo = false;
  const finisci = () => { fermo = true; el.innerHTML = html; };
  el.addEventListener('click', finisci, { once: true });
  const passo = () => {
    if (fermo) return;
    i++;
    el.innerHTML = pezzi.slice(0, i).join('');
    if (i < pezzi.length) setTimeout(passo, veloce);
  };
  passo();
}

// La schermata del fascicolo: una scheda alla volta, poi onFine()
export function mostraFascicolo(el, codice, onFine, { daRileggere = false } = {}) {
  const schede = fascicolo(codice);
  let k = 0;
  const mostra = () => {
    const s = schede[k];
    el.innerHTML = `${daRileggere ? '' : '<h2 class="gioco-titolo">🐺 Operazione «Sopravvivi!»</h2>'}<div class="sp-fascicolo">
        <p class="sp-timbro">📁 FASCICOLO RISERVATO · OPERAZIONE «SOPRAVVIVI» · codice ${codice}</p>
        <h3>${s.titolo}</h3><p class="sp-testo"></p>
        <p class="centro">${k ? '<button class="btn" id="spPrima">◀</button> ' : ''}<button class="btn primario" id="spDopo">${k < schede.length - 1 ? 'Avanti ▶' : daRileggere ? 'Torna alla missione' : 'Ricevuto: scegli il ruolo'}</button></p>
        <p class="hint centro">${k + 1} di ${schede.length} · tocca il testo per leggerlo subito</p></div>`;
    macchinaDaScrivere(el.querySelector('.sp-testo'), s.testo);
    el.querySelector('#spDopo').onclick = () => { if (k < schede.length - 1) { k++; mostra(); } else onFine(); };
    if (k) el.querySelector('#spPrima').onclick = () => { k--; mostra(); };
  };
  mostra();
}
