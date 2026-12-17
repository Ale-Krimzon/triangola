// Triangola! – navigazione del sito e pagine.
// Indirizzi (hash): #/            percorso delle sezioni
//                   #/sezione/4   pagina di una sezione
//                   #/teoria/4    teoria di una sezione
//                   #/info        progressi, contatti, licenze, privacy
//                   #/test        test d'ingresso: da dove conviene partire?

import { SEZIONI, ETA, TIPO, sezione, PROTOTIPO, REPOSITORY, SPECIALE } from './dati.js';
import * as PR from './progressi.js';
import { apriFeedback, VERSIONE, MAIL } from './feedback.js';
import { avviaInstallazione } from './installa.js';
import { paginaGioco } from './gioco.js';
import { pannelloSviluppo } from './sviluppo.js';
import { paginaTest, proponiTest, rimandaTest, ultimoTest } from './test.js';
import { avviaStrumenti } from './strumenti.js';

const $ = (s) => document.querySelector(s);
const main = () => $('#pagina');
let dove = 'pagina iniziale';
let giro = 0; // cresce a ogni cambio di pagina: una risposta arrivata tardi per una pagina già lasciata viene ignorata

/* ---------- piccoli pezzi riutilizzati ---------- */
const badgeEta = (s) => `<span class="badge eta-${s.eta}" title="${ETA[s.eta].nome}">${ETA[s.eta].breve}</span>`;
const nomeSez = (n) => `${n} · ${sezione(n).titolo}`;
const linkSez = (n) => `<a href="#/sezione/${n}">${nomeSez(n)}</a>`;
function elencoNaturale(arr) {
  return arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' e ' + arr.at(-1);
}

function statoSezione(s) {
  if (s.bloccata && !PR.sezioneAperta(s.n)) return { cls: 'chiusa', txt: '🔒 Bloccata' };
  if (PR.sezioneCompletata(s.n)) return { cls: 'fatta', txt: '🏅 Completata' };
  const a = PR.avanzamento(s.n);
  return a.fatti ? { cls: 'incorso', txt: `${a.fatti}/${a.totale} livelli` } : { cls: '', txt: '' };
}

/* ---------- pagina iniziale: il percorso ---------- */
function paginaHome() {
  dove = 'pagina iniziale';
  const gruppi = ['lupetti', 'reparto', 'clan'];
  let h = `<section class="intro">
      <h2>Impara a orientarti giocando in coppia</h2>
      <p>Un navigatore con la carta, un esploratore sul terreno con la bussola. Diciannove sezioni, dalle basi fino al GPS: ognuna si apre con un po' di teoria e continua con allenamenti e missioni.</p>
      <p>La missione di Triangola! è semplice: <b>imparare giocando, sviluppare competenze e acquisire sicurezza per orientarsi in autonomia con carta e bussola.</b></p>
      <p class="hint">Tutte le sezioni sono aperte: se salti avanti ti diremo cosa conviene fare prima. Solo l'approfondimento finale si sblocca giocando.</p>
    </section>`;
  // test d'ingresso: proposto al primo avvio (si può saltare), poi sempre disponibile
  const ut = ultimoTest();
  if (proponiTest() && !SEZIONI.some((s) => PR.avanzamento(s.n).fatti))
    h += `<section class="scheda test-proposta"><h3>🧪 Prima volta qui? Da dove parto?</h3>
        <p>Un piccolo test di circa 10 minuti ti dice da quale sezione conviene partire e cosa ripassare. Puoi rifarlo quando vuoi per vedere i progressi.</p>
        <div class="row"><a class="btn primario" href="#/test">Fai il test</a><button class="btn" id="saltaTest">Salta</button></div></section>`;
  else
    h += `<p class="centro"><a class="btn" href="#/test">🧪 Da dove parto? ${ut ? `<span class="hint">(ultimo test: parti dalla ${ut.partenza > 18 ? 'fine' : ut.partenza})</span>` : 'Fai il test'}</a></p>`;
  for (const g of gruppi) {
    h += `<section class="fascia"><h3 class="fascia-titolo">${ETA[g].nome} <span class="hint">${ETA[g].breve}</span></h3><div class="percorso">`;
    for (const s of SEZIONI.filter((x) => x.eta === g && !x.bloccata)) {
      const st = statoSezione(s);
      h += `<a class="sez ${st.cls}" href="#/sezione/${s.n}"><span class="num">${s.n}</span><span class="txt"><b>${s.titolo}</b><span>${s.breve}</span></span><span class="stato">${st.txt}</span></a>`;
      if (s.fermataLupetti) h += `<div class="fermata">Fermata consigliata per i lupetti</div>`;
    }
    h += `</div></section>`;
  }
  const sx = SEZIONI.find((x) => x.bloccata), // la sezione speciale (Approfondimento)
    st = statoSezione(sx);
  h += `<section class="fascia speciale"><h3 class="fascia-titolo">Sezione speciale <span class="hint">si sblocca giocando</span></h3><div class="percorso">
      <a class="sez ${st.cls}" href="#/sezione/${sx.n}"><span class="num">${sx.n}</span><span class="txt"><b>${sx.titolo}</b><span>${sx.breve}</span></span><span class="stato">${st.txt}</span></a></div></section>`;
  h += `<section class="fascia gioco-libero"><h3 class="fascia-titolo">Gioco libero <span class="hint">il primo prototipo di Triangola!</span></h3>
      <a class="sez" href="${PROTOTIPO}"><span class="num">🎲</span><span class="txt"><b>Missione libera</b><span>Il gioco completo, da superfacile a difficile, con carta e bussola: per allenarsi quando si vuole, fuori dal percorso.</span></span><span class="stato">↗</span></a>
      <a class="sez" href="${SPECIALE}"><span class="num">🐺</span><span class="txt"><b>Missione speciale</b><span>Sopravvivi! Animali che si muovono e un traguardo che cambia: usa tutte le tecniche che conosci. (In costruzione)</span></span><span class="stato">↗</span></a></section>`;

  const d = PR.distintivi();
  h += `<p class="hint centro">${d.length ? `Distintivi conquistati: ${d.map((n) => `🏅${n}`).join(' ')}` : 'Nessun distintivo ancora: si conquistano con la prova finale di ogni sezione.'}</p>`;
  main().innerHTML = h;
  const salta = $('#saltaTest');
  if (salta)
    salta.onclick = () => {
      rimandaTest();
      paginaHome();
    };
}

/* ---------- pagina di una sezione ---------- */
function paginaSezione(n) {
  const s = sezione(n);
  if (!s) return paginaHome();
  dove = `sezione ${s.n}`;
  let h = `<p><a href="#/" class="indietro">← Percorso</a></p>
    <h2><span class="num grande">${s.n}</span> ${s.titolo}</h2>
    <p>${s.breve} ${badgeEta(s)}${s.fermataLupetti ? ` <span class="badge">fermata lupetti</span>` : ''}</p>`;

  if (s.bloccata && !PR.sezioneAperta(s.n)) {
    const manca = s.apreCon.filter((k) => !PR.sezioneCompletata(k));
    h += `<div class="msg chiuso">🔒 Questa sezione speciale si sblocca completando la prova finale di ${elencoNaturale(manca.map(linkSez))}.</div>`;
    h += `<p class="hint">Qui si va oltre il gioco: declinazione reale, coordinate geografiche, UTM, datum e GPS. Ogni livello, con la sua teoria, si sblocca a sua volta giocando.</p>`;
    main().innerHTML = h;
    return;
  }

  const mancanti = PR.prerequisitiMancanti(s.n);
  if (mancanti.length && !s.bloccata)
    h += `<div class="msg avviso">💡 Ti consigliamo di completare prima ${elencoNaturale(mancanti.map(linkSez))}. Puoi comunque giocare questa sezione.</div>`;

  // teoria
  if (!s.bloccata) {
    const letta = PR.teoriaLetta(s.n);
    h += `<a class="riga teoria" href="#/teoria/${s.n}"><span class="ic">📖</span><span class="txt"><b>Teoria</b><span>${s.teoria ? (letta ? 'Già letta: riaprila quando vuoi' : 'Da leggere prima di giocare') : 'In preparazione'}</span></span><span class="stato">${letta ? '✓' : ''}</span></a>`;
  }

  // livelli
  for (const l of s.livelli) {
    const fatto = PR.livelloFatto(l.id),
      manca = PR.requisitiMancanti(l),
      chiuso = manca.length > 0;
    const t = TIPO[l.tipo];
    const info = `${t.nome} · ${l.coppia ? '👥 in coppia' : '👤 da soli'} · circa ${l.durata} min`;
    let azioni = '';
    if (chiuso) {
      const voci = manca.map((r) =>
        r.startsWith('s') ? `la prova finale della sezione ${linkSez(r.slice(1))}` : `il livello ${r}`,
      );
      azioni = `<div class="lucchetto">🔒 Ti manca: ${elencoNaturale(voci)}</div>`;
    } else {
      if (l.gioco) {
        const st = PR.stelleLivello(l.id);
        azioni =
          `<a class="btn primario" href="#/gioca/${l.id}">${fatto ? 'Gioca ancora' : 'Gioca'}</a>` +
          (fatto
            ? `<span class="stelle" aria-label="${st} stelle su 3">${'⭐'.repeat(st)}<span class="stella-spenta">${'⭐'.repeat(3 - st)}</span></span>`
            : '');
      } else {
        azioni =
          (l.link
            ? `<a class="btn primario" href="${l.link}">Gioca</a>`
            : `<span class="btn spento">In preparazione</span>`) +
          `<label class="segna"><input type="checkbox" data-id="${l.id}" ${fatto ? 'checked' : ''}> fatto</label>`;
      }
    }
    h += `<div class="riga livello ${fatto ? 'fatto' : ''} ${chiuso ? 'chiuso' : ''}"><span class="ic">${chiuso ? '🔒' : t.icona}</span>
      <span class="txt"><b>${s.bloccata ? l.id + ' · ' : ''}${l.titolo}</b><span>${info}</span>${s.bloccata && !chiuso ? `<a href="#/teoria/${s.n}/${l.id}" class="piccolo">📖 Teoria del livello</a>` : ''}</span>
      <span class="azioni">${azioni}</span></div>`;
  }
  if (s.livelli.some((l) => !l.gioco))
    h += `<p class="hint">Dove c'è la casella «fatto», segnala tu quando completi il livello: quei giochi non registrano ancora i risultati da soli. I progressi restano solo su questo dispositivo.</p>`;
  main().innerHTML = h;
  main()
    .querySelectorAll('input[data-id]')
    .forEach(
      (c) =>
        (c.onchange = () => {
          PR.segnaLivello(c.dataset.id, c.checked);
          paginaSezione(n);
        }),
    );
}

/* ---------- teoria ---------- */
async function paginaTeoria(n, livello, mio) {
  const s = sezione(n);
  if (!s) return paginaHome();
  dove = `teoria sezione ${s.n}${livello ? ' livello ' + livello : ''}`;
  let h = `<p><a href="#/sezione/${s.n}" class="indietro">← ${nomeSez(s.n)}</a></p>`;
  // sezione speciale: teoria bloccata insieme al livello
  if (s.bloccata) {
    const l = s.livelli.find((x) => x.id === livello);
    if (!PR.sezioneAperta(s.n) || !l || PR.requisitiMancanti(l).length) {
      main().innerHTML = h + `<div class="msg chiuso">🔒 Questa teoria si sblocca insieme al suo livello.</div>`;
      return;
    }
  }
  const file = s.bloccata ? null : s.teoria;
  if (!file) {
    main().innerHTML =
      h +
      `<article class="teoria-testo"><h2>${s.titolo}</h2><p class="hint">La teoria di questa sezione è in preparazione. Conterrà: ${s.breve.toLowerCase()}.</p></article>`;
    return;
  }
  main().innerHTML = h + `<p class="hint">Caricamento…</p>`;
  try {
    const r = await fetch(`teoria/${file}`);
    if (!r.ok) throw new Error(r.status);
    const testo = await r.text();
    if (mio !== giro) return; // nel frattempo si è cambiata pagina
    main().innerHTML =
      h +
      `<div class="row fine"><button id="fsBtn" class="btn">⛶ Schermo intero</button></div><article class="teoria-testo" id="teoria">${testo}</article>
      <p class="centro"><a class="btn primario" href="#/sezione/${s.n}">Ho letto: andiamo a giocare →</a></p>`;
    PR.segnaTeoria(s.n);
    $('#fsBtn').onclick = () => {
      const t = $('#teoria');
      if (document.fullscreenElement) document.exitFullscreen();
      else if (t.requestFullscreen) t.requestFullscreen();
    };
  } catch (e) {
    if (mio !== giro) return;
    main().innerHTML =
      h +
      `<div class="msg avviso">Non riesco a caricare la teoria. Se stai aprendo il sito come file dal computer, usa un server locale (vedi README).</div>`;
  }
}

/* ---------- info: progressi, contatti, licenze, privacy ---------- */
function paginaInfo() {
  dove = 'info';
  main().innerHTML = `<p><a href="#/" class="indietro">← Percorso</a></p>
    <h2>Informazioni</h2>
    <section class="scheda"><h3>Installa Triangola! sul telefono</h3>
      <p>Così ha la sua icona, si apre a schermo intero e funziona anche senza rete.</p>
      <ul>
        <li><b>Android</b> (Chrome, Firefox, Edge, Samsung Internet): menu ⋮ → <b>Installa app</b> o <b>Aggiungi a schermata Home</b>.</li>
        <li><b>iPhone e iPad</b>: tocca <b>Condividi</b> (il quadrato con la freccia) → <b>Aggiungi alla schermata Home</b>. Su iOS meno recenti funziona solo da Safari.</li>
        <li><b>Computer</b>: con Chrome o Edge, l'icona di installazione nella barra degli indirizzi; con Safari su Mac, <b>File → Aggiungi al Dock</b>.</li>
      </ul>
      <p class="hint">Se il tuo browser non lo permette, nessun problema: il gioco funziona lo stesso nel browser.</p></section>
    <section class="scheda"><h3>La missione di Triangola!</h3>
      <p>Triangola nasce per riportare le persone a vivere il territorio con curiosità, consapevolezza e autonomia.</p>
      <p>La nostra missione è insegnare a orientarsi attraverso il gioco e l'esperienza diretta: imparare a leggere una carta, usare una bussola, osservare il paesaggio e prendere decisioni durante un percorso.</p>
      <p>Crediamo che si impari meglio facendo, sperimentando e collaborando. Per questo proponiamo un approccio basato sul gioco in coppia, in cui ognuno ha un ruolo e l'apprendimento diventa una piccola avventura.</p>
      <p>L'obiettivo è andare oltre la conoscenza teorica: vogliamo che le persone acquisiscano competenze concrete e la sicurezza necessaria per uscire sul territorio, esplorare e orientarsi autonomamente, con una carta e una bussola.</p>
      <p><b>Perché sapersi orientare significa anche imparare a conoscere, vivere e rispettare il territorio.</b></p>
    </section>
    <section class="scheda"><h3>I tuoi progressi</h3>
      <p>Sono salvati solo su questo dispositivo, nel browser: nessuno li vede, nemmeno i capi. Per spostarli su un altro dispositivo copia il codice e incollalo là.</p>
      <div class="row"><button class="btn" id="espBtn">📋 Copia codice progressi</button></div>
      <div class="row"><input id="impIn" placeholder="Incolla qui un codice progressi"><button class="btn" id="impBtn">Importa</button></div>
      <div class="row"><button class="btn pericolo" id="azBtn">Azzera i progressi</button></div>
      <div id="infoMsg"></div></section>
    <section class="scheda"><h3>Contatti</h3>
      <p>Per dubbi, errori o idee usa il modulo anonimo: <button class="btn" id="fbInfo">💬 Dicci la tua</button></p>
      <p>Triangola! è un progetto aperto: il codice e i testi sono su GitHub, dove si può anche contribuire. <a class="btn" href="${REPOSITORY}" target="_blank" rel="noopener">🐙 Il progetto su GitHub</a></p>
      ${MAIL ? `<p class="hint">Mail del progetto: ${MAIL}. Se sei un lupetto o un esploratore, usa il modulo o chiedi al tuo capo.</p>` : ''}</section>
    <section class="scheda"><h3>Privacy</h3>
      <p>Il sito non usa account, non raccoglie dati e non traccia nessuno. Il modulo di feedback è anonimo e si apre solo se lo scegli tu.</p></section>
    <section class="scheda"><h3>Licenze</h3>
      <p>Codice: licenza MIT. Teoria e testi: Creative Commons Attribuzione – Condividi allo stesso modo 4.0 (CC BY-SA 4.0). Puoi riusarli e adattarli citando Triangola! e condividendo con la stessa licenza.</p>
      <p class="hint" id="versione">Versione del sito: ${VERSIONE}</p></section>
    <div id="sviluppo"></div>`;
  // 7 tocchi sulla versione aprono la modalità sviluppatore
  let tocchi = 0;
  const apriSv = () => pannelloSviluppo($('#sviluppo'));
  try {
    if (sessionStorage.getItem('triangola.sviluppo') === '1') apriSv();
  } catch (e) {}
  $('#versione').onclick = () => {
    if (++tocchi >= 7) {
      tocchi = 0;
      apriSv();
    }
  };
  const msg = (t) => ($('#infoMsg').innerHTML = `<div class="msg">${t}</div>`);
  $('#espBtn').onclick = async () => {
    const c = PR.esporta();
    try {
      await navigator.clipboard.writeText(c);
      msg('Codice copiato.');
    } catch (e) {
      prompt('Copia questo codice:', c);
    }
  };
  $('#impBtn').onclick = () => {
    try {
      PR.importa($('#impIn').value);
      msg('Progressi importati.');
    } catch (e) {
      msg('Codice non valido.');
    }
  };
  let pronto = false;
  $('#azBtn').onclick = () => {
    if (!pronto) {
      pronto = true;
      $('#azBtn').textContent = 'Sicuro? Tocca di nuovo';
      return;
    }
    PR.azzera();
    msg('Progressi azzerati.');
    $('#azBtn').textContent = 'Azzera i progressi';
    pronto = false;
  };
  $('#fbInfo').onclick = () => apriFeedback(dove);
}

/* ---------- navigazione ---------- */
function vai() {
  const mio = ++giro;
  const parti = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parti[0] === 'sezione') paginaSezione(parti[1]);
  else if (parti[0] === 'teoria') paginaTeoria(parti[1], parti[2], mio);
  else if (parti[0] === 'info') paginaInfo();
  else if (parti[0] === 'test') {
    dove = 'test di ingresso';
    main().innerHTML = `<p><a href="#/" class="indietro">← Percorso</a></p><h2>Da dove parto?</h2><div id="area-test"></div>`;
    paginaTest($('#area-test'));
  } else if (parti[0] === 'gioca') {
    dove = `livello ${parti[1]}`;
    paginaGioco(main(), parti[1], mio, () => giro);
  } else paginaHome();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', vai);
$('#fbBtn').onclick = () => apriFeedback(dove);
avviaStrumenti($('#strumentiBtn'));
vai();

avviaInstallazione();

// PWA: funziona anche offline dopo la prima visita.
// Quando arriva una versione nuova del sito, compare l'avviso "Aggiorna".
// In locale (Live Server) niente service worker: si vedono sempre i file appena salvati.
const inLocale =
  ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) || location.hostname.startsWith('192.168.');
if ('serviceWorker' in navigator && inLocale) {
  navigator.serviceWorker
    .getRegistrations()
    .then((rs) => rs.forEach((r) => r.unregister()))
    .catch(() => {});
  if (window.caches)
    caches
      .keys()
      .then((ks) => ks.forEach((k) => caches.delete(k)))
      .catch(() => {});
} else if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const cera = !!navigator.serviceWorker.controller; // alla prima visita non c'è niente da aggiornare
  navigator.serviceWorker
    .register('sw.js', { updateViaCache: 'none' })
    .then((reg) => {
      const controlla = () => reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') controlla();
      });
      setInterval(controlla, 30 * 60 * 1000);
    })
    .catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (cera) avvisoAggiornamento();
  });
}
function avvisoAggiornamento() {
  if (document.getElementById('aggiorna')) return;
  const d = document.createElement('div');
  d.id = 'aggiorna';
  d.className = 'aggiorna';
  d.setAttribute('role', 'status');
  d.innerHTML = `<span>✨ È disponibile una nuova versione di Triangola!</span><button class="btn primario piccolo">Aggiorna</button>`;
  d.querySelector('button').onclick = () => location.reload();
  document.body.appendChild(d);
}
