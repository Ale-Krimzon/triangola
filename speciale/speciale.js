// =====================================================================================
// MISSIONE SPECIALE «Sopravvivi!»
// =====================================================================================
// È una pagina a parte (speciale/index.html), fuori dal percorso delle sezioni.
// Si gioca in coppia: un telefono fa il NAVIGATORE (ha la carta), l'altro l'ESPLORATORE
// (vede il paesaggio e cammina con la bussola). I telefoni NON si parlano: tutto a voce.
//
// Le regole (spiegate anche nel fascicolo, briefing.js):
//   - nel campo c'è un branco di lupi (lupi.js). Esistono SOLO sul telefono dell'esploratore, che li
//     muove un turno per ogni tratto; lui li vede se sono vicini e li sente ululare se sono più lontani,
//     e lo riferisce al navigatore. Il navigatore li segna sulla carta con «🐺 Segna lupo»;
//   - ogni tratto è al massimo MAX_TRATTO metri; un lupo a meno di PRESA metri = missione fallita;
//   - dopo TURNI turni arriva il messaggio radio (messaggio.js): un indovinello topografico che dice
//     dove è il rifugio. Il navigatore lo risolve sulla carta e guida l'esploratore fin lì.
//
// I file:
//   speciale.js   questo: la pagina, i due ruoli, i turni
//   lupi.js       i lupi: dove nascono, come si muovono (la strategia), cosa si vede e si sente
//   messaggio.js  il messaggio radio con l'indovinello del rifugio
//   briefing.js   il fascicolo iniziale (e le costanti TURNI e MAX_TRATTO)
// =====================================================================================

import { generatore, nuovoCodice } from '../js/motore/caso.js';
import { creaCampo, vettore } from '../js/motore/campo.js';
import { cartaNavigatore, marciaEsploratore } from '../js/motore/missione.js';
import { creaLupi, muoviLupi, preso, avvistamenti, nelPaesaggio, PRESA } from './lupi.js';
import { messaggioRadio } from './messaggio.js';
import { mostraFascicolo, TURNI, MAX_TRATTO } from './briefing.js';

const QUANTI_LUPI = 2; // TODO: farlo scegliere all'inizio (1, 2 o 3) come difficoltà

const el = document.querySelector('#speciale');

// -------------------------------------------------------------------------------------
// 1. SCHERMATA INIZIALE: codice operazione → fascicolo → ruolo
// -------------------------------------------------------------------------------------
const TESTA = '<p><a href="../index.html" class="indietro">← Percorso</a></p><h2 class="gioco-titolo">🐺 Operazione «Sopravvivi!»</h2>';

function inizio() {
  el.innerHTML = `${TESTA}<div class="scheda coppia">
      <p>Missione speciale in coppia, ognuno sul suo telefono. Usate lo <b>stesso codice operazione</b>.</p>
      <div class="codice-riga">
        <label for="codice">Codice operazione</label>
        <input id="codice" inputmode="numeric" maxlength="3" value="${nuovoCodice()}" class="codice">
        <button class="btn" id="nuovo">🎲 Nuovo</button>
      </div>
      <p class="hint">Uno dei due tocca «Nuovo» e dice il codice all'altro.</p>
      <div id="avviso"></div>
      <p class="centro"><button class="btn primario grande-btn" id="apri">📁 Apri il fascicolo</button></p>
      <p class="centro"><button class="btn piccolo" id="salta">Salta il fascicolo</button></p>
    </div>`;
  el.querySelector('#nuovo').onclick = () => { el.querySelector('#codice').value = nuovoCodice(); };
  const codice = () => {
    const c = el.querySelector('#codice').value.trim();
    if (/^\d{3}$/.test(c)) return c;
    el.querySelector('#avviso').innerHTML = '<div class="msg avviso">Il codice deve essere di 3 cifre.</div>';
    return null;
  };
  el.querySelector('#apri').onclick = () => { const c = codice(); if (c) mostraFascicolo(el, c, () => sceltaRuolo(c)); };
  el.querySelector('#salta').onclick = () => { const c = codice(); if (c) sceltaRuolo(c); };
}

function sceltaRuolo(codice) {
  el.innerHTML = `${TESTA}<div class="scheda coppia">
      <p>Operazione <b>${codice}</b>: chi sei?</p>
      <div class="ruoli">
        <button class="ruolo" data-r="nav"><span class="grande">🗺️</span><b>Navigatore</b><span>Al comando, con la carta: non vedi i lupi</span></button>
        <button class="ruolo" data-r="esp"><span class="grande">🧭</span><b>Esploratore</b><span>Sul terreno: vedi e senti i lupi, e riferisci</span></button>
      </div>
    </div>`;
  el.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => (b.dataset.r === 'nav' ? navigatore(codice) : esploratore(codice))));
}

// Il campo: uguale sui due telefoni, perché nasce dal codice. Nord in alto, 15% di ostacoli.
// La bandiera del campo non serve: il traguardo è il rifugio, che si sa solo dal messaggio radio.
// Finché non arriva, la «bandiera» sta lontanissimo (fuori dal campo): non si vede e non si raggiunge.
function campoDellaPartita(codice) {
  const campo = creaCampo(generatore(`speciale-${codice}`), { ruotata: false, densita: 0.15 });
  campo.bandiera = { x: -5000, y: -5000 };
  return campo;
}

const tre = (g) => String(Math.round(((g % 360) + 360) % 360)).padStart(3, '0');

// -------------------------------------------------------------------------------------
// 2. NAVIGATORE: la carta, il turno, i lupi segnati
// -------------------------------------------------------------------------------------
function navigatore(codice) {
  const campo = campoDellaPartita(codice);
  let turno = 0;
  const lupiSegnati = []; // {x, y, turno}
  el.innerHTML = `${TESTA}<div class="sp-barra"><span><b class="sp-turno">Turno 0</b> · resistete ${TURNI} turni</span>
      <button class="btn piccolo" id="piu">➕ Tratto fatto</button> <button class="btn piccolo" id="fasc">📁</button></div>
    <div class="sp-carta"></div>
    <section class="scheda sp-segna"><h3>🐺 Segna lupo</h3>
      <p class="hint">L'esploratore ti dice azimut e distanza del lupo. Il lupo si segna partendo da dove hai messo 🧒: tienilo aggiornato!</p>
      <div class="row"><label>Azimut <input id="lAz" inputmode="numeric" size="4" placeholder="235">°</label><label>Distanza <input id="lM" inputmode="numeric" size="4" placeholder="80"> m</label>
        <button class="btn" id="segnaLupo">🐺 Segna</button></div>
      <p class="sp-msg"></p>
      <p><button class="btn piccolo" id="togliLupi">🧹 Togli i segni dei lupi</button></p>
      <p class="hint">🐺 = visto in questo turno · 🐾 = visto prima: nel frattempo si è mosso.</p></section>`;
  const carta = cartaNavigatore(el.querySelector('.sp-carta'), campo, { bandiera: false, segnaPunti: [{ icona: '🏠', nome: 'il rifugio' }] });
  const ridisegna = () => carta.fissi(lupiSegnati.map((l) => ({ x: l.x, y: l.y, testo: l.turno === turno ? '🐺' : '🐾', grande: l.turno === turno })));
  const msg = (t) => (el.querySelector('.sp-msg').innerHTML = t);
  el.querySelector('#piu').onclick = () => {
    turno++;
    el.querySelector('.sp-turno').textContent = `Turno ${turno}`;
    if (turno === TURNI) msg('📻 Turno ' + TURNI + ': all\'esploratore sta arrivando il messaggio radio con il rifugio!');
    ridisegna();
  };
  el.querySelector('#segnaLupo').onclick = () => {
    const esp = carta.marcatore(), az = Number(el.querySelector('#lAz').value), m = Number(el.querySelector('#lM').value);
    if (!esp) return msg('Prima segna dove è l\'esploratore con «🧒 Segna l\'esploratore».');
    if (!(az >= 0 && az < 360) || !(m > 0)) return msg('Scrivi azimut (0–359) e distanza in metri.');
    const v = vettore(az + campo.X);
    lupiSegnati.push({ x: esp.x + v.x * m, y: esp.y + v.y * m, turno });
    el.querySelector('#lAz').value = el.querySelector('#lM').value = '';
    msg(`Segnato: lupo a ${tre(az)}°, ${m} m dall'esploratore.`);
    ridisegna();
  };
  el.querySelector('#togliLupi').onclick = () => { lupiSegnati.length = 0; ridisegna(); msg(''); };
  el.querySelector('#fasc').onclick = () => fascicoloSopra(codice);
}

// -------------------------------------------------------------------------------------
// 3. ESPLORATORE: il paesaggio, i lupi, i turni
// -------------------------------------------------------------------------------------
function esploratore(codice) {
  const campo = campoDellaPartita(codice);
  // generatori separati: così i lupi non cambiano il campo, e il campo non cambia i lupi
  const lupi = creaLupi(campo, generatore(`speciale-${codice}-lupi`), QUANTI_LUPI);
  const caso = generatore(`speciale-${codice}-turni`);
  let prima = { ...campo.partenza }, finita = false, rifugio = null;
  el.innerHTML = `${TESTA}<div class="sp-barra"><span><b class="sp-turno">Turno 0 di ${TURNI}</b></span> <button class="btn piccolo" id="fasc">📁</button></div>
    <section class="scheda sp-intorno" aria-live="polite"></section>
    <div class="sp-radio"></div>
    <div class="sp-marcia"></div>
    <div class="sp-fine"></div>`;
  const $ = (s) => el.querySelector(s);

  // «Intorno a me»: i lupi visti (con la distanza a occhio) e quelli sentiti (solo la direzione)
  const intorno = (pos) => {
    const { visti, sentiti } = avvistamenti(lupi, campo, pos);
    $('.sp-intorno').innerHTML = `<h3>👀 Intorno a me</h3>${
      visti.length || sentiti.length
        ? `<ul>${visti.map((v) => `<li>🐺 <b>Un lupo a circa ${v.metri} m</b>, verso ${v.verso}: trovalo nel paesaggio e leggi l'azimut con la bussola.</li>`).join('')}${sentiti.map((d) => `<li>🔊 Senti ululare verso <b>${d}</b>.</li>`).join('')}</ul>
           <p class="hint">Riferisci al navigatore: prima l'azimut, poi i metri.</p>`
        : '<p>Nessun lupo in vista, nessun ululato. Per ora.</p>'
    }`;
  };

  const fallita = (lupo, tratti) => {
    finita = true;
    $('.sp-marcia').hidden = true;
    $('.sp-fine').innerHTML = `<div class="msg avviso"><b>MISSIONE FALLITA.</b> ${lupo.icona} ${lupo.nome} ti ha raggiunto al turno ${tratti}.</div>
      <p class="centro"><button class="btn primario" onclick="location.reload()">Nuova operazione</button></p>`;
  };

  marciaEsploratore($('.sp-marcia'), campo, {
    seme: `speciale-${codice}`,
    maxMetri: MAX_TRATTO,
    bandieraIcona: '🏠',
    // i lupi vicini si vedono nel paesaggio, e si puntano con la bussola
    oggettiExtra: (pos) => nelPaesaggio(lupi, campo, pos),
    onTratto: (stato) => {
      if (finita) return;
      const da = prima;
      prima = { ...stato.pos };
      // 1. camminando sei passato vicino a un lupo?
      let l = preso(lupi, da, stato.pos);
      if (l) return fallita(l, stato.tratti);
      // 2. il turno dei lupi
      muoviLupi(lupi, campo, stato.pos, da, caso);
      l = lupi.find((x) => Math.hypot(x.pos.x - stato.pos.x, x.pos.y - stato.pos.y) < PRESA);
      if (l) return fallita(l, stato.tratti);
      $('.sp-turno').textContent = rifugio ? `Turno ${stato.tratti} · verso il rifugio` : `Turno ${stato.tratti} di ${TURNI}`;
      intorno(stato.pos);
      // 3. il messaggio radio: da adesso il rifugio è il traguardo
      if (stato.tratti === TURNI && !rifugio) {
        const m = messaggioRadio(campo, generatore(`speciale-${codice}-radio`), stato.pos);
        rifugio = m.rifugio;
        campo.bandiera = { ...rifugio };
        $('.sp-radio').innerHTML = `<div class="msg sp-messaggio">📻 <b>MESSAGGIO IN ARRIVO</b><br>${m.testo}<br><i>Fine messaggio.</i> Leggilo al navigatore.</div>`;
      }
    },
    onArrivo: (stato) => {
      finita = true;
      $('.sp-marcia').hidden = true;
      $('.sp-fine').innerHTML = `<div class="msg bene"><b>MISSIONE COMPIUTA.</b> 🏠 Siete al rifugio dopo ${stato.tratti} turni e ${Math.round(stato.metri)} m. I lupi restano fuori.</div>
        <p class="centro"><button class="btn primario" onclick="location.reload()">Nuova operazione</button></p>`;
    },
  });
  intorno(campo.partenza);
  $('#fasc').onclick = () => fascicoloSopra(codice);
}

// Il fascicolo da rileggere durante la partita: si apre sopra, senza perdere niente
function fascicoloSopra(codice) {
  const box = document.createElement('div');
  box.className = 'sp-sopra';
  document.body.append(box);
  mostraFascicolo(box, codice, () => box.remove(), { daRileggere: true });
}

inizio();
