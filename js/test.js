// Test d'ingresso (pre-valutazione): da dove conviene partire?
// Domande su tutto il percorso (sezioni 1–18, non l'Approfondimento), in ordine di difficoltà.
// Non si dice mai quale risposta è giusta: così il test si può rifare per vedere i progressi.
// Ogni domanda ha sempre «Non lo so». I numeri cambiano a ogni test.
//
//   paginaTest(el)        il test, poi il risultato
//   ultimoTest()          l'ultimo risultato salvato (o null)
//   proponiTest()         true se conviene proporre il test (primo avvio, non rimandato)
//   rimandaTest()         «Più tardi»: non proporlo più da solo

import { SEZIONI, sezione } from './dati.js';
import { casuale } from './motore/caso.js';

const CHIAVE = 'triangola.test', RIMANDATO = 'triangola.test.rimandato';
const tre = (g) => String(((Math.round(g) % 360) + 360) % 360).padStart(3, '0');
const num = (v) => v.toLocaleString('it-IT');

function leggi() {
  try { return JSON.parse(localStorage.getItem(CHIAVE)) || []; } catch (e) { return []; }
}
export const ultimoTest = () => leggi().at(-1) || null;
export function proponiTest() {
  try { return !leggi().length && localStorage.getItem(RIMANDATO) !== '1'; } catch (e) { return false; }
}
export function rimandaTest() {
  try { localStorage.setItem(RIMANDATO, '1'); } catch (e) {}
}

// Le domande: {sez, testo, opzioni: [{t, ok}]}. Le opzioni sbagliate sono plausibili.
export function domande(r) {
  const D = [];
  const q = (sez, testo, giusta, sbagliate) => D.push({ sez, testo, opzioni: [{ t: giusta, ok: true }, ...sbagliate.map((t) => ({ t }))] });
  const DIR = [['nord', 0], ['nord-est', 45], ['est', 90], ['sud-est', 135], ['sud', 180], ['sud-ovest', 225], ['ovest', 270], ['nord-ovest', 315]];

  // 1 · Nord, sud, est, ovest
  q(1, 'Al tramonto guardi il sole. Verso quale punto cardinale stai guardando, più o meno?', 'Ovest', ['Est', 'Nord', 'Sud']);
  { const [a, b] = r.scegli([['nord', 'est'], ['sud', 'ovest'], ['sud', 'est'], ['nord', 'ovest']]);
    const M = (x) => x.charAt(0).toUpperCase() + x.slice(1), giusta = `${a}-${b}`;
    const altre = ['nord-est', 'sud-ovest', 'sud-est', 'nord-ovest'].filter((x) => x !== giusta);
    q(1, `Come si chiama la direzione che sta a metà tra ${a} e ${b}?`, M(giusta), altre.map(M)); }

  // 2 · La bussola
  q(2, 'Quale parte della bussola indica il nord?', 'La punta rossa dell\'ago', ['La freccia di direzione sulla basetta', 'L\'indice sulla ghiera', 'Il righello']);
  q(2, 'Per andare in una direzione con la bussola, dove deve stare la punta rossa dell\'ago?', 'Dentro la freccia di orientamento (la «casa»)', ['Sulla freccia di direzione', 'Sull\'indice', 'Sulla lettera S della ghiera']);

  // 3 · L'azimut
  { const [nome, g] = r.scegli(DIR.slice(1));
    q(3, `Che azimut ha la direzione ${nome}?`, `${tre(g)}°`, r.mescola(DIR.filter((d) => d[1] !== g)).slice(0, 3).map((d) => `${tre(d[1])}°`)); }
  { const [nome, g] = r.scegli(DIR.slice(1));
    const altre = r.mescola(DIR.filter((d) => d[1] !== g)).slice(0, 3).map((d) => d[0]);
    q(3, `Un compagno ti dice: «vai a ${tre(g)}°». Più o meno, verso dove vai?`, nome.charAt(0).toUpperCase() + nome.slice(1), altre.map((x) => x.charAt(0).toUpperCase() + x.slice(1))); }

  // 4 · La carta
  { const scala = r.scegli([10000, 25000, 50000]), cm = r.scegli([2, 3, 4, 6]), m = cm * scala / 100;
    const f = (x) => (x >= 1000 ? `${num(x / 1000)} km` : `${num(x)} m`);
    q(4, `Su una carta in scala 1:${num(scala)}, ${cm} cm corrispondono sul terreno a…`, f(m), [f(m / 10), f(m * 10), f(cm * 100)].filter((x) => x !== f(m))); }
  q(4, 'Che cos\'è la legenda di una carta?', 'Lo specchietto che spiega cosa vuole dire ogni simbolo', ['Il titolo della carta', 'La freccia del nord', 'Il nome di chi l\'ha disegnata']);

  // 5 · Il reticolo
  { const L = 'ABCDEFGH', c = 1 + r.intero(4), rr = 1 + r.intero(5), dc = 1 + r.intero(3), dr = 1 + r.intero(2);
    const giusta = `${L[c + dc]}${rr + 1 + dr}`;
    const altre = [`${L[c - 1 + dc]}${rr + 1 + dr}`, `${L[c + dc]}${rr + 1 - dr}`, `${L[c]}${rr + 1 + dr + dc}`].filter((x, i, a) => x !== giusta && a.indexOf(x) === i);
    q(5, `Sul reticolo le lettere vanno da ovest a est e i numeri dal basso verso l'alto. Sei in ${L[c]}${rr + 1}: fai ${dc} ${dc === 1 ? 'quadretto' : 'quadretti'} verso est e ${dr} verso nord. Dove arrivi?`, giusta, altre); }
  q(5, 'Su una carta a reticolo, il quadretto B3 è…', 'Nella seconda colonna da ovest e nella terza riga dal basso', ['Nella seconda riga dall\'alto e nella terza colonna', 'Nella terza colonna da est e nella seconda riga', 'Nel centro della carta']);

  // 6 · Orientare la carta
  { const X = 10 + 5 * r.intero(8), a = 60 + 5 * r.intero(40);
    q(6, `Su una carta la freccia del nord è ruotata: è a ${tre(X)}° sul goniometro. Sulla griglia misuri ${tre(a)}°. Che azimut detti?`, `${tre(a - X)}°`, [`${tre(a + X)}°`, `${tre(a)}°`, `${tre(a - X + 180)}°`]); }
  q(6, 'Per orientare la carta con la bussola metti le linee della bussola parallele ai meridiani della carta. E poi?', 'Giri tutta la carta, con la bussola sopra, finché il rosso entra nella casa', ['Giri la ghiera finché il rosso entra nella casa', 'Ti giri tu, lasciando ferma la carta', 'Non serve altro: è già orientata']);

  // 7 · Marciare all'azimut
  { const p = r.scegli([1.2, 1.5, 1.6]), n = r.scegli([100, 150, 200]), m = Math.round(n * p);
    q(7, `Il tuo doppio passo è di ${num(p)} m. Quanti doppi passi fai per ${m} m?`, String(n), [String(Math.round(m * p)), String(m), String(Math.round(n / 2))]); }
  q(7, 'Sei arrivato in un posto e vuoi tornare indietro per la stessa strada, senza fare conti. Come usi la bussola?', 'Lasci la ghiera com\'è e ti giri finché il bianco dell\'ago è nella casa', ['Giri la ghiera di 90° e segui il rosso', 'Segui la freccia di direzione al contrario, senza guardare l\'ago', 'Metti la ghiera a 000°']);

  // 8 · Triangolazione
  { const a = 20 + r.intero(140);
    q(8, `Dal punto dove sei vedi una torre con azimut ${tre(a)}°. Per trovarti sulla carta, da quella torre tracci una retta con quale azimut?`, `${tre(a + 180)}°`, [`${tre(a)}°`, `${tre(a + 90)}°`, `${tre(a + 270)}°`]); }
  q(8, 'Con tre rilievi le rette formano un triangolo d\'errore molto grande. Che cosa fai?', 'Rifai i rilievi: probabilmente una misura è sbagliata', ['Ti metti al centro del triangolo e parti', 'Scegli l\'angolo del triangolo più vicino alla meta', 'Tracci una quarta retta a caso']);

  // 9 · Intersezione in avanti
  q(9, 'Hai rilevato l\'azimut di una bandiera lontana. Per il secondo rilievo, dove ti sposti?', 'Di lato, così le due rette si incrociano quasi ad angolo retto', ['Verso la bandiera, sulla stessa linea', 'Indietro, sulla stessa linea', 'Basta fare due passi da qualsiasi parte']);
  q(9, 'Sai dove sei e vedi una bandiera che sulla carta non c\'è. Sulla carta la retta…', 'Parte da te, con l\'azimut della bandiera', ['Parte dalla bandiera, con il reciproco', 'Parte dal campanile più vicino', 'Non si può tracciare']);

  // 10 · Missione completa
  { const scala = r.scegli([5000, 10000, 20000]), cm = r.scegli([2.5, 3.5, 4.5]), m = cm * scala / 100;
    q(10, `Su una carta 1:${num(scala)} misuri ${num(cm)} cm. Quanti metri sono sul terreno?`, `${num(m)} m`, [`${num(m / 10)} m`, `${num(m * 10)} m`, `${num(cm * 100)} m`].filter((x) => x !== `${num(m)} m`)); }
  q(10, 'Il navigatore non sa dove si trova l\'esploratore. Che cosa gli conviene fare per prima cosa?', 'Farsi dire gli azimut di due o tre punti alti e triangolare', ['Dettargli subito l\'azimut della bandiera', 'Dirgli di camminare dritto finché trova qualcosa', 'Indovinare dove può essere']);

  // 11 · I tre nord
  { const Dg = 2 + r.intero(6), a = 40 + r.intero(250);
    q(11, `La declinazione è di ${Dg}° est. Sulla carta (nord vero) misuri ${tre(a)}°. Che azimut metti sulla bussola?`, `${tre(a - Dg)}°`, [`${tre(a + Dg)}°`, `${tre(a)}°`, `${tre(a - 2 * Dg)}°`]); }
  q(11, 'Che cos\'è la declinazione magnetica?', 'L\'angolo tra il nord geografico e il nord magnetico', ['Quanto l\'ago si inclina verso terra', 'L\'errore di una bussola rotta', 'L\'angolo tra il sentiero e il nord']);

  // 12 · Tecniche con bussola e carta
  q(12, 'Al bivio appoggi la bussola con il bordo lungo il sentiero sulla carta, metti le linee parallele ai meridiani e giri la carta finché il rosso è nella casa. Adesso che cosa ti indica la strada?', 'La freccia di direzione della bussola', ['La punta rossa dell\'ago', 'Il lato alto della carta', 'La parte bianca dell\'ago']);
  { const a = 10 + 5 * r.intero(30), b = (a + 60 + 5 * r.intero(6)) % 180, c = (b + 50) % 180;
    q(12, `Sei su un sentiero dritto e misuri l'azimut della strada: ${tre(a + 180)}°. Sulla carta (nord in alto, niente declinazione) ci sono tre sentieri dritti. Quale può essere il tuo?`, `Quello che va a ${tre(a)}° (e dall'altra parte a ${tre(a + 180)}°)`, [`Quello che va a ${tre(b)}° (e dall'altra parte a ${tre(b + 180)}°)`, `Quello che va a ${tre(c)}° (e dall'altra parte a ${tre(c + 180)}°)`]); }

  // 13 · Altimetria
  q(13, 'Sulla carta le curve di livello sono molto vicine tra loro. Che cosa vuol dire?', 'Che il terreno è molto ripido', ['Che il terreno è pianeggiante', 'Che c\'è un fiume', 'Che c\'è un sentiero']);
  { const eq = r.scegli([10, 20, 25]), n = 3 + r.intero(4);
    q(13, `L'equidistanza è di ${eq} m. Salendo da un punto all'altro attraversi ${n} curve di livello. Di quanto sei salito, più o meno?`, `${eq * n} m`, [`${n} m`, `${eq} m`, `${eq * n * 10} m`]); }

  q(13, 'Sulla carta le curve di livello formano tante V con la punta rivolta verso monte (verso le quote più alte). Che forma del terreno è?', 'Una valle', ['Una cresta', 'Una cima', 'Un colle']);
  q(13, 'Che cos\'è il profilo altimetrico di un percorso?', 'Il percorso visto di lato: in orizzontale la strada, in verticale la quota', ['La linea del percorso disegnata sulla carta', 'La montagna vista dall\'alto', 'L\'elenco dei rifugi lungo il percorso']);

  // 14 · Pendenze e distanza reale
  { const d = r.scegli([100, 200, 400]), pc = r.scegli([10, 15, 20, 25]), dz = d * pc / 100;
    const altre = [`${pc / 2}%`, `${pc * 2}%`, `${pc * 4}%`, `${dz + 5}%`].filter((x, i, a) => x !== `${pc}%` && a.indexOf(x) === i).slice(0, 3);
    q(14, `Sulla carta un tratto è lungo ${d} m e sale di ${dz} m. Qual è la sua pendenza?`, `${pc}%`, altre); }
  q(14, 'Sulla carta un sentiero misura 400 m, ma sale e scende parecchio. Camminandolo, la strada vera è…', 'Più lunga di 400 m', ['Esattamente 400 m', 'Più corta di 400 m', 'Dipende dalla scala della carta']);

  q(14, 'Un pendio ha una pendenza del 100%. Di quanti gradi è inclinato?', '45°', ['90°', '100°', '10°']);

  // 15 · Sapere sempre dove sei
  { const dp = r.scegli([50, 60, 70]), p = 1.5, min = r.scegli([10, 15, 20]), m = dp * p * min;
    q(15, `In un minuto fai ${dp} doppi passi da 1,5 m. Dopo ${min} minuti di cammino in piano, senza soste, quanta strada hai fatto?`, `circa ${num(m)} m`, [`circa ${num(dp * min)} m`, `circa ${num(m / 10)} m`, `circa ${num(m * 2)} m`]); }

  { const m = r.scegli([600, 800, 1200, 1500]), sc = r.scegli([10000, 20000, 25000]), cm = m * 100 / sc;
    const f = (v) => `${v.toLocaleString('it-IT', { maximumFractionDigits: 1 })} cm`;
    const altre = [f(cm * 10), f(cm / 10), f(cm * 2), f(cm / 2)].filter((x, i, a) => x !== f(cm) && a.indexOf(x) === i).slice(0, 3);
    q(15, `Lungo il sentiero hai fatto ${num(m)} m. La carta è in scala 1:${num(sc)}. Quanto misura quel tratto sulla carta, con il righello lungo il sentiero?`, f(cm), altre); }

  // 16 · Tecniche da esperti
  q(16, 'Che cos\'è il punto d\'attacco?', 'Un punto grande e facile da trovare vicino alla meta, da cui fai l\'ultimo tratto all\'azimut', ['Il punto da cui parti all\'inizio dell\'uscita', 'Il punto più alto del percorso', 'Il punto dove ci si ferma a mangiare']);

  // 17 · Preparare un'uscita
  q(17, 'In una tabella di marcia, per ogni tappa si scrivono…', 'Azimut, distanza, dislivello e tempo previsto', ['Solo il nome della tappa', 'Solo l\'ora di partenza', 'Il numero di persone']);

  { const km = r.scegli([1, 2, 3]), su = r.scegli([100, 200, 300]), t = 15 * km + 15 * su / 100;
    const altre = [15 * km, t + 15, 15 * km + 5 * su / 100, t * 2].filter((x, i, a) => x !== t && a.indexOf(x) === i).slice(0, 3);
    q(17, `Una tappa è lunga ${km} km e sale di ${su} m. Con la regola del gioco (15 minuti ogni km, più 15 minuti ogni 100 m di salita), quanto tempo prevedi?`, `${t} minuti`, altre.map((x) => `${x} minuti`)); }

  // 18 · Ritrovare il sentiero
  q(18, 'Ti accorgi di esserti perso. Qual è la prima cosa da fare?', 'Fermarsi, stare calmi e pensare a dove si è passati', ['Camminare più veloce per ritrovare la strada', 'Scendere lungo il primo torrente', 'Dividersi per cercare in più direzioni']);
  q(18, 'Devi raggiungere un bivio lungo un sentiero che corre davanti a te. Perché miri apposta un po\' a destra del bivio?', 'Così, arrivato sul sentiero, sai che il bivio è a sinistra', ['Perché a destra la strada è più corta', 'Per non vedere il bivio troppo presto', 'Non serve: si mira sempre dritto']);

  return D;
}

const NON_SO = 'Non lo so';

export function paginaTest(el) {
  const r = casuale();
  const D = domande(r).map((d) => ({ ...d, opzioni: r.mescola(d.opzioni) }));
  const risposte = [];
  let i = 0;

  const perSezione = () => {
    const s = {};
    risposte.forEach((ok, k) => { const n = D[k].sez; s[n] = s[n] || { giuste: 0, tot: 0 }; s[n].tot++; if (ok) s[n].giuste++; });
    return s;
  };

  function mostra() {
    const d = D[i];
    el.innerHTML = `<div class="quiz test-ingresso">
        <div class="quiz-testa"><span>Domanda ${i + 1} di ${D.length}</span><span>sezione ${d.sez}</span></div>
        <div class="test-barra"><span style="width:${Math.round((i / D.length) * 100)}%"></span></div>
        <p class="domanda">${d.testo}</p>
        <div class="scelte colonna">${d.opzioni.map((o, k) => `<button class="btn scelta" data-k="${k}">${o.t}</button>`).join('')}
          <button class="btn scelta non-so" data-k="x">🤷 ${NON_SO}</button></div>
        <p class="centro"><button class="btn piccolo" id="basta">Basta così, dimmi il risultato</button></p>
      </div>`;
    el.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => rispondi(b.dataset.k === 'x' ? false : !!d.opzioni[Number(b.dataset.k)].ok)));
    el.querySelector('#basta').onclick = () => fine();
  }

  function rispondi(ok) {
    risposte.push(ok);
    const fatta = D[i].sez;
    i++;
    if (i >= D.length) return fine();
    // finita una sezione: se le ultime due (dalla 3 in poi) sono andate a vuoto, propongo di fermarsi
    if (D[i].sez !== fatta && fatta >= 3) {
      const s = perSezione();
      if (!s[fatta].giuste && s[fatta - 1] && !s[fatta - 1].giuste) return proponiStop();
    }
    mostra();
  }

  function proponiStop() {
    el.innerHTML = `<div class="quiz test-ingresso">
        <p class="domanda">Le prossime domande riguardano cose che probabilmente non hai ancora visto. Vuoi fermarti qui?</p>
        <div class="row centro-row"><button class="btn primario" id="stop">Sì, dimmi il risultato</button><button class="btn" id="avanti">No, vado avanti</button></div>
      </div>`;
    el.querySelector('#stop').onclick = () => fine();
    el.querySelector('#avanti').onclick = () => mostra();
  }

  function fine() {
    const s = perSezione();
    const ultima = SEZIONI.filter((x) => !x.bloccata).at(-1).n;
    const stato = (n) => (!s[n] ? 'nonvisto' : s[n].giuste === s[n].tot ? 'sai' : s[n].giuste ? 'ripassa' : 'scopri');
    let partenza = 1;
    while (partenza <= ultima && stato(partenza) === 'sai') partenza++;
    const risultato = { quando: new Date().toISOString().slice(0, 10), partenza, sezioni: s };
    const prima = ultimoTest();
    try { const tutti = leggi(); tutti.push(risultato); localStorage.setItem(CHIAVE, JSON.stringify(tutti.slice(-10))); } catch (e) {}

    const giocabile = (n) => sezione(n) && sezione(n).livelli.some((l) => l.gioco);
    const livello = partenza <= 2 ? 'Si parte dalle basi: perfetto per i lupetti e per chi comincia.' : partenza <= 12 ? 'Hai già delle basi: il tuo posto è nel percorso del reparto.' : 'Sai già molto: sei pronto per le sezioni del reparto avanzato e del clan.';
    const ripassa = Object.keys(s).map(Number).filter((n) => stato(n) === 'ripassa' && n !== partenza);
    const icona = { sai: '✅', ripassa: '🟡', scopri: '⬜', nonvisto: '·' };
    const nome = (n) => `${n} · ${sezione(n).titolo}`;
    let consiglio;
    if (partenza > ultima) consiglio = `<p>Hai risposto bene a tutto! Prova le <b>prove finali</b> per conquistare i distintivi, e l'<a href="#/sezione/19">Approfondimento</a> quando si sblocca.</p>`;
    else if (!giocabile(partenza)) consiglio = `<p>Ti consiglio di partire dalla sezione <b>${nome(partenza)}</b>, che è ancora in preparazione. Intanto prova le <b>prove finali</b> delle sezioni che sai già, per conquistare i distintivi.</p>`;
    else consiglio = `<p>Ti consiglio di partire dalla sezione <a class="btn primario" href="#/sezione/${partenza}">${nome(partenza)} →</a></p><p class="hint">Comincia dalla teoria.${partenza > 1 ? ' Le sezioni prima di questa le sai già: puoi fare direttamente le loro prove finali per prendere i distintivi.' : ''}</p>`;

    el.innerHTML = `<div class="scheda test-risultato">
        <h3>Il tuo risultato</h3>
        <p><b>${livello}</b></p>
        ${consiglio}
        ${ripassa.length ? `<p>Rivedi bene anche: ${ripassa.map((n) => `<a href="#/teoria/${n}">${nome(n)}</a>`).join(', ')}.</p>` : ''}
        ${prima ? `<p class="hint">L'ultima volta (${prima.quando}) ti consigliavamo di partire dalla sezione ${prima.partenza}; ora dalla ${partenza}.${partenza > prima.partenza ? ' Hai fatto progressi! 🎉' : ''}</p>` : ''}
        <ul class="test-sezioni">${SEZIONI.filter((x) => !x.bloccata).map((x) => `<li class="${stato(x.n)}"><span>${icona[stato(x.n)]}</span> ${nome(x.n)}</li>`).join('')}</ul>
        <p class="hint">✅ la sai già · 🟡 da ripassare · ⬜ da scoprire · · non ci sei arrivato.<br>Non ti diciamo quali risposte erano giuste: così puoi rifare il test più avanti e vedere quanto sei migliorato.</p>
        <div class="row centro-row"><button class="btn" id="rifai">🔁 Rifai il test</button><a class="btn" href="#/">Torna al percorso</a></div>
      </div>`;
    el.querySelector('#rifai').onclick = () => paginaTest(el);
  }

  el.innerHTML = `<div class="scheda test-ingresso">
      <h3>🧪 Da dove parto?</h3>
      <p>Un piccolo test su tutto il percorso, dalle basi alle tecniche da esperti. Alla fine ti diciamo da quale sezione conviene partire e cosa ripassare.</p>
      <ul>
        <li>Se non sai una risposta, scegli <b>«${NON_SO}»</b>: tirare a indovinare falserebbe il consiglio.</li>
        <li>Non ti diciamo quali risposte sono giuste: così puoi rifarlo più avanti e vedere i progressi.</li>
        <li>Puoi fermarti quando vuoi. Ci vogliono circa 10 minuti.</li>
      </ul>
      <div class="row centro-row"><button class="btn primario grande-btn" id="via">Inizia il test</button><button class="btn" id="salta">Salta il test</button></div>
      <p class="hint centro">Puoi farlo quando vuoi dal pulsante «🧪 Da dove parto?» nella pagina iniziale.</p>
    </div>`;
  el.querySelector('#via').onclick = () => mostra();
  el.querySelector('#salta').onclick = () => { rimandaTest(); location.hash = '#/'; };
}
