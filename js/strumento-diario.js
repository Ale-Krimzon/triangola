// #/strumenti/diario · Diario dei tratti
// Quello che fai davvero sul sentiero: per ogni tratto azimut e doppi passi, oppure il tempo (cronometro o a mano).
// Sommando i tratti sa dove sei rispetto alla partenza (navigazione stimata) e ti dice come tornare indietro:
// in linea retta o rifacendo la strada. Se carichi una tabella di marcia (dall'app o da un CSV) te la fa vedere
// accanto, in trasparenza, con gli orari previsti in avanti: è un aiuto, non un obbligo. La tabella è una copia:
// si può cambiare sul momento, e il diario mostra sempre cosa hai cambiato rispetto a quella caricata.
// Un solo diario alla volta, salvato sul telefono; alla fine si stampa (o si salva in PDF) e si scarica in CSV.

import { leggiPasso } from './strumenti-piccoli.js';
import { TAB, tempoTappa } from './strumenti-pagine.js';
import { csvInTabella, scarica, nomeFile, scegliFile } from './csv.js';

const DIA = 'triangola.diario';
const leggiJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const salvaJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* niente */ } };
const num = (v) => { const n = Number(String(v ?? '').replace(',', '.')); return String(v ?? '').trim() !== '' && Number.isFinite(n) ? n : null; };
const n0 = (v) => Math.round(v).toLocaleString('it-IT');
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const tre = (g) => String(((Math.round(g) % 360) + 360) % 360).padStart(3, '0');
const ore = (min) => { const m = Math.round(min); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`; };
const hm = (base, min) => {
  const [h, m] = (base || '').split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return '';
  const t = Math.round(h * 60 + m + min);
  return `${String(Math.floor(((t / 60) % 24 + 24) % 24)).padStart(2, '0')}:${String(((t % 60) + 60) % 60).padStart(2, '0')}`;
};
const minDa = (base, ora) => { const a = (base || '').split(':').map(Number), b = (ora || '').split(':').map(Number); return a.length === 2 && b.length === 2 && [...a, ...b].every(Number.isFinite) ? (b[0] * 60 + b[1]) - (a[0] * 60 + a[1]) : null; };
const adesso = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
// tempo scritto «12:30» (minuti:secondi) oppure «12» (minuti) → minuti
const minuti = (t) => { const s = String(t ?? '').trim(); if (!s) return null; if (s.includes(':')) { const [m, sec] = s.split(':').map(Number); return Number.isFinite(m) && Number.isFinite(sec) ? m + sec / 60 : null; } return num(s); };
const mmss = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

const TRATTO = (tappa = '') => ({ az: '', dp: '', t: '', terreno: 'piano', tappa, note: '' });
const NUOVO = () => ({ nome: '', inizio: '', vel: '4', piano: null, orig: null, arrivi: {}, tratti: [TRATTO()], crono: null });
const CAMPI = { da: 'da', a: 'a', az: 'azimut', m: 'distanza', su: 'salita', giu: 'discesa', sosta: 'sosta', note: 'note' };
const OPPOSTO = { piano: 'piano', salita: 'discesa', discesa: 'salita' };

export function paginaDiario(main) {
  const D = leggiJ(DIA, NUOVO());
  const salva = () => salvaJ(DIA, D);
  const passo = leggiPasso();
  let modifica = false;

  // ------------------------------------------------------------ conti
  const tappaN = (t) => (t === '' || t == null ? null : Number(t));
  // velocità per i tratti a tempo: quella prevista per la tappa, se c'è la tabella, se no quella scritta (km/h)
  const metriAlMinuto = (tr) => {
    const tp = D.piano && tappaN(tr.tappa) != null ? D.piano.tappe[tappaN(tr.tappa)] : null;
    const mt = tp && num(tp.m), tt = tp && tempoTappa(tp);
    if (mt && tt) return { v: mt / tt, da: 'tabella' };
    return { v: ((num(D.vel) || 4) * 1000) / 60, da: 'velocità' };
  };
  const conta = (tr) => {
    const dp = num(tr.dp), min = minuti(tr.t);
    if (dp) {
      const r = passo[tr.terreno] || passo.piano;
      return { m: r ? (dp * 100) / r : dp * 1.5, come: r ? 'passi' : 'passi1,5', min };
    }
    if (min) { const v = metriAlMinuto(tr); return { m: min * v.v, come: v.da, min }; }
    return { m: null, min: null };
  };
  const calcola = () => {
    let x = 0, y = 0, cam = 0, tempo = 0;
    const punti = [{ x: 0, y: 0 }];
    const righe = D.tratti.map((tr) => {
      const c = conta(tr), az = num(tr.az);
      if (c.m != null && az != null) {
        x += c.m * Math.sin((az * Math.PI) / 180);
        y += c.m * Math.cos((az * Math.PI) / 180);
        cam += c.m;
      }
      if (c.min) tempo += c.min;
      punti.push({ x, y });
      return { ...c, az };
    });
    return { righe, punti, x, y, cam, tempo };
  };
  const vettore = (a, b) => ({ az: (Math.atan2(b.x - a.x, b.y - a.y) * 180) / Math.PI, m: Math.hypot(b.x - a.x, b.y - a.y) });
  const dpDi = (m, terreno = 'piano') => { const r = passo[terreno] || passo.piano; return r ? Math.round((m * r) / 100) : null; };
  // dove dovrebbero essere le tappe, dall'azimut e dalla distanza previsti
  const puntiPiano = () => {
    let x = 0, y = 0;
    return (D.piano?.tappe || []).map((t) => {
      const az = num(t.az), m = num(t.m);
      if (az == null || m == null) return null;
      x += m * Math.sin((az * Math.PI) / 180);
      y += m * Math.cos((az * Math.PI) / 180);
      return { x, y };
    });
  };
  const tappaCorrente = () => (D.piano ? D.piano.tappe.findIndex((_, i) => !D.arrivi[i]) : -1);

  // ------------------------------------------------------------ disegno
  const inizioUscita = () => D.inizio || D.piano?.partenza || '';
  const pianoHtml = () => {
    if (!D.piano) return `<section class="scheda dt-carica"><h3>📋 Tabella di marcia (se vuoi)</h3>
      <p class="hint">Puoi camminare anche senza: il diario funziona lo stesso. Se carichi una tabella, la vedi qui accanto con gli orari previsti.</p>
      <p class="centro"><button class="btn" id="daApp">📋 Dalla mia Tabella di marcia</button> <button class="btn" id="daCsv">📄 Da un file CSV</button></p></section>`;
    const P = D.piano, cor = tappaCorrente(), pp = puntiPiano(), cc = calcola(), base = inizioUscita();
    // ritardo: dall'ultima tappa raggiunta
    let ritardo = 0, cum = 0;
    const prev = P.tappe.map((t) => { const p = cum; cum += tempoTappa(t) + (num(t.sosta) || 0); return { part: p, arr: p + tempoTappa(t) }; });
    P.tappe.forEach((_, i) => { if (D.arrivi[i]) { const r = minDa(base, D.arrivi[i]); if (r != null) ritardo = r - prev[i].arr; } });
    const diff = differenze();
    const righe = P.tappe.map((t, i) => {
      const fatto = D.tratti.reduce((s, tr, k) => s + (tappaN(tr.tappa) === i && cc.righe[k].m ? cc.righe[k].m : 0), 0);
      const qui = i === cor, arr = D.arrivi[i];
      let stato = '';
      if (arr) { const r = minDa(base, arr); stato = `✅ arrivato alle <input type="time" class="dt-arr" data-arr="${i}" value="${esc(arr)}">${r != null ? ` · ${segno(r - prev[i].arr)}` : ''}`; }
      else if (qui) {
        const meta = pp[i], dove = cc.punti[cc.punti.length - 1];
        const v = meta && vettore(dove, meta);
        stato = `👉 ci sei: fatti circa <b>${n0(fatto)}</b>${num(t.m) ? ` di ${n0(num(t.m))} m` : ' m'}${v && fatto ? (v.m < 30 ? ' · secondo il diario <b>dovresti esserci</b>: la vedi?' : ` · secondo il diario la tappa è a <b>${n0(v.m)} m</b>, azimut <b>${tre(v.az)}°</b>`) : ''}
          <br><button class="btn piccolo" data-arrivo="${i}">✓ Tappa raggiunta</button>`;
      } else if (base) stato = `previsto ${hm(base, prev[i].part)}–${hm(base, prev[i].arr)}${ritardo && i > cor ? ` · <b>con il ritardo di adesso ${hm(base, prev[i].arr + ritardo)}</b>` : ''}`;
      const campo = (k, w = 5) => modifica ? `<input data-pk="${k}" data-pi="${i}" value="${esc(t[k])}" size="${w}" class="${diff.some((d) => d.i === i && d.k === k) ? 'dt-cambiato' : ''}">` : esc(t[k]) || '–';
      return `<tr class="${qui ? 'dt-qui' : ''}${arr ? ' dt-fatta' : ''}"><td>${i + 1}</td><td>${campo('da', 8)} → ${campo('a', 8)}</td><td>${campo('az', 3)}°</td><td>${campo('m', 4)} m</td><td>+${campo('su', 3)} −${campo('giu', 3)}</td><td>${ore(tempoTappa(t))}</td><td class="dt-stato">${stato}</td></tr>`;
    }).join('');
    const fine = base ? hm(base, cum + ritardo) : '';
    return `<details class="scheda dt-piano" ${D.pianoChiuso ? '' : 'open'}><summary>📋 Tabella di marcia${P.nome ? ` · ${esc(P.nome)}` : ''} <span class="hint">(un aiuto: segui pure la tua strada)</span></summary>
      <div class="dt-scorri"><table class="dt-tab"><tr><th>#</th><th>Tappa</th><th>Az.</th><th>Dist.</th><th>Disl.</th><th>Tempo</th><th>Com'è andata</th></tr>${righe}</table></div>
      <p>${base ? `Partenza ${esc(base)} · arrivo previsto <b>${hm(base, cum)}</b>${ritardo ? ` · con il ritardo di adesso <b>${fine}</b> (${segno(ritardo)})` : ''}` : 'Scrivi a che ora sei partito per vedere gli orari.'}</p>
      ${diff.length ? `<div class="msg avviso">⚠️ <b>Hai cambiato la tabella</b> rispetto a quella caricata:<ul>${diff.map((d) => `<li>Tappa ${d.i + 1}, ${CAMPI[d.k]}: «${esc(d.prima)}» → «${esc(d.dopo)}»</li>`).join('')}</ul><button class="btn piccolo" id="ripristina">↩️ Rimetti com'era</button></div>` : ''}
      <p class="centro"><button class="btn piccolo" id="modifica">${modifica ? '✅ Fine modifiche' : '✏️ Cambia la tabella'}</button> <button class="btn piccolo" id="togli">🗑️ Togli la tabella</button></p>
      ${modifica ? '<p class="hint">Stai cambiando la tua copia della tabella: quella nello strumento «Tabella di marcia» resta com\'è. Le celle cambiate diventano gialle.</p>' : ''}</details>`;
  };
  const segno = (r) => (Math.round(r) === 0 ? 'in orario' : r > 0 ? `${ore(r)} in ritardo` : `${ore(-r)} in anticipo`);
  const differenze = () => {
    if (!D.piano || !D.orig) return [];
    const out = [];
    const n = Math.max(D.piano.tappe.length, D.orig.tappe.length);
    for (let i = 0; i < n; i++) for (const k of Object.keys(CAMPI)) {
      const a = D.orig.tappe[i]?.[k] ?? '', b = D.piano.tappe[i]?.[k] ?? '';
      if (String(a) !== String(b)) out.push({ i, k, prima: a, dopo: b });
    }
    return out;
  };

  const trattoHtml = (tr, i) => {
    const opzTappa = D.piano ? `<label>Tappa <select data-k="tappa"><option value="">–</option>${D.piano.tappe.map((t, k) => `<option value="${k}" ${String(tr.tappa) === String(k) ? 'selected' : ''}>${k + 1}${t.a ? ` · ${esc(t.a)}` : ''}</option>`).join('')}</select></label>` : '';
    const inCorso = D.crono && D.crono.i === i;
    return `<div class="tm-tappa dt-tratto" data-i="${i}">
      <div class="tm-testa"><b>Tratto ${i + 1}</b><span class="tm-calc dt-calc"></span>
        <button class="btn piccolo" data-su="${i}" aria-label="Sposta su il tratto ${i + 1}" ${i ? '' : 'disabled'}>⬆️</button>
        <button class="btn piccolo" data-ins="${i}" aria-label="Inserisci un tratto prima del ${i + 1}">➕⬆️</button>
        <button class="btn piccolo" data-via="${i}" aria-label="Togli il tratto ${i + 1}">🗑️</button></div>
      <div class="tm-campi dt-campi">
        <label>Azimut ° <input data-k="az" inputmode="numeric" value="${esc(tr.az)}" placeholder="045"></label>
        <label>Doppi passi <input data-k="dp" inputmode="numeric" value="${esc(tr.dp)}" placeholder="320"></label>
        <label>Tempo (min:sec) <span class="dt-tempo"><input data-k="t" inputmode="text" value="${esc(tr.t)}" placeholder="12:30"><button class="btn piccolo ${inCorso ? 'primario' : ''}" data-crono="${i}" aria-label="${inCorso ? 'Ferma' : 'Fai partire'} il cronometro">${inCorso ? '⏹️' : '▶️'}</button></span></label>
        <label>Terreno <select data-k="terreno">${['piano', 'salita', 'discesa'].map((t) => `<option ${tr.terreno === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        ${opzTappa}
        <label class="tm-note">Note <input data-k="note" value="${esc(tr.note)}" placeholder="bivio dopo il ponte…"></label>
      </div>${inCorso ? '<p class="dt-crono" aria-live="off"></p>' : ''}</div>`;
  };

  const disegna = () => {
    main.innerHTML = `<p><a href="#/" class="indietro">← Percorso</a></p><h2 class="no-stampa">🧭 Diario dei tratti</h2>
    <div class="no-stampa">
    <p class="hint">Per ogni tratto scrivi l'azimut e i doppi passi, oppure il tempo (con il cronometro ▶️ o a mano). Si può correggere tutto, anche dopo. Il diario somma i tratti e sa dove sei rispetto alla partenza. Tutto resta solo su questo telefono, un'uscita alla volta.</p>
    <div class="tm-campi tm-generale dt-campi">
      <label>Uscita <input id="nome" value="${esc(D.nome)}" placeholder="Monte Velino"></label>
      <label>Partito alle <span class="dt-tempo"><input id="inizio" type="time" value="${esc(D.inizio)}"><button class="btn piccolo" id="ora">adesso</button></span></label>
      <label>Velocità in piano km/h <input id="vel" inputmode="decimal" value="${esc(D.vel)}" size="3"></label>
    </div>
    ${passo.piano ? '' : '<p class="msg avviso">Non hai ancora scritto il tuo passo: per ora conto 1,5 m a doppio passo. Scrivilo in 🧰 → «👣 Il mio passo».</p>'}
    ${pianoHtml()}
    <div class="dt-tratti">${D.tratti.map(trattoHtml).join('')}</div>
    <p class="centro"><button class="btn" id="aggiungi">➕ Nuovo tratto</button> <button class="btn primario" id="aggiungiVia">➕ ▶️ Nuovo tratto e parti</button></p>
    <section class="scheda dt-dove"></section>
    <section class="scheda"><h3>↩️ Torna indietro</h3>
      <label>Fino a <select id="meta"></select></label>
      <div class="dt-ritorno"></div></section>
    <p class="centro"><button class="btn primario" id="stampa">🏁 Fine uscita: stampa o salva in PDF</button> <button class="btn" id="csv">⬇️ Diario in CSV</button> <button class="btn" id="nuovo">🧹 Nuova uscita</button></p>
    </div>
    <div class="stampa-solo dt-stampa"></div>`;
    collega();
    aggiorna();
  };

  // aggiorna solo i conti (i campi restano dove sono, con il cursore)
  const aggiorna = () => {
    const cc = calcola();
    main.querySelectorAll('.dt-tratto').forEach((el, i) => {
      const r = cc.righe[i], spiega = { passi: '', 'passi1,5': ' (1,5 m a doppio passo)', tabella: ' (stima dal tempo, velocità della tabella)', velocità: ` (stima dal tempo, ${String(D.vel || 4).replace('.', ',')} km/h)` }[r.come] ?? '';
      el.querySelector('.dt-calc').textContent = r.m != null ? `≈ ${n0(r.m)} m${spiega}${r.az == null ? ' · manca l\'azimut' : ''}` : 'scrivi doppi passi o tempo';
    });
    const dove = cc.punti[cc.punti.length - 1], dist = Math.hypot(dove.x, dove.y);
    main.querySelector('.dt-dove').innerHTML = `<h3>📍 Dove sei (stima)</h3>
      <p>Hai camminato circa <b>${n0(cc.cam)} m</b>${cc.tempo && cc.righe.every((r) => r.m == null || r.min) ? ` in <b>${ore(cc.tempo)}</b> di cammino` : ''}. In linea d'aria sei a <b>${n0(dist)} m</b> dalla partenza${dist > 5 ? `, verso <b>${tre(vettore({ x: 0, y: 0 }, dove).az)}°</b>` : ''}.</p>
      <p class="hint">È una stima: ogni tratto porta un piccolo errore di passi e di azimut, e gli errori si sommano. Dopo 2 km può sbagliare di 100–200 m: appena puoi, controlla con la carta (un punto riconoscibile, la triangolazione o il GPS).</p>`;
    // a chi si può tornare
    const sel = main.querySelector('#meta'), prima = sel.value;
    sel.innerHTML = `<option value="0">la partenza</option>${D.tratti.slice(0, -1).map((tr, i) => `<option value="${i + 1}">la fine del tratto ${i + 1}${tr.note ? ` (${esc(tr.note).slice(0, 25)})` : ''}</option>`).join('')}`;
    if ([...sel.options].some((o) => o.value === prima)) sel.value = prima;
    ritorno(cc);
    if (D.piano) {
      const box = main.querySelector('.dt-piano');
      const aperto = box?.open;
      const nuovo = document.createElement('div');
      nuovo.innerHTML = pianoHtml();
      // ridisegno la tabella solo se non stai scrivendo dentro
      if (box && !box.contains(document.activeElement)) { box.replaceWith(nuovo.firstElementChild); main.querySelector('.dt-piano').open = aperto; collegaPiano(); }
    }
  };
  const ritorno = (cc) => {
    const k = Number(main.querySelector('#meta').value || 0), dove = cc.punti[cc.punti.length - 1], meta = cc.punti[k];
    const v = vettore(dove, meta), out = main.querySelector('.dt-ritorno');
    if (v.m < 5) return (out.innerHTML = '<p class="hint">Sei già lì (secondo il diario).</p>');
    const indietro = [];
    for (let i = D.tratti.length - 1; i >= k; i--) {
      const r = cc.righe[i], tr = D.tratti[i];
      if (r.m == null || r.az == null) continue;
      const ter = OPPOSTO[tr.terreno] || 'piano';
      indietro.push(`<li><b>${tre(r.az + 180)}°</b> · ${n0(r.m)} m${dpDi(r.m, ter) ? ` · <b>${n0(dpDi(r.m, ter))}</b> doppi passi (in ${ter})` : ''}${tr.note ? ` · <i>${esc(tr.note)}</i>` : ''}</li>`);
    }
    out.innerHTML = `<p><b>In linea retta:</b> azimut <b>${tre(v.az)}°</b>, <b>${n0(v.m)} m</b>${dpDi(v.m) ? ` (circa <b>${n0(dpDi(v.m))}</b> doppi passi in piano)` : ''}. Solo se la strada è libera: guarda prima la carta.</p>
      <p><b>Rifacendo la strada</b> (azimut reciproco, +180°; i tratti in salita al ritorno sono in discesa):</p><ol>${indietro.join('')}</ol>`;
  };

  // ------------------------------------------------------------ cronometro
  let tic = null;
  const ferma = (i) => {
    const sec = (Date.now() - D.crono.da) / 1000, prima = minuti(D.tratti[i].t) || 0;
    D.tratti[i].t = mmss(prima * 60 + sec);
    D.crono = null;
  };
  const avviaCrono = (i) => {
    if (D.crono) ferma(D.crono.i);
    D.crono = { i, da: Date.now() };
    if (!D.inizio) D.inizio = adesso();
  };
  const ticchetta = () => {
    clearInterval(tic);
    if (!D.crono) return;
    tic = setInterval(() => {
      const p = main.querySelector('.dt-crono');
      if (!main.isConnected || !p) return clearInterval(tic);
      const prima = minuti(D.tratti[D.crono.i]?.t) || 0;
      p.innerHTML = `⏱️ <b>${mmss(prima * 60 + (Date.now() - D.crono.da) / 1000)}</b> · il cronometro conta anche se chiudi l'app. Premi ⏹️ all'arrivo: il tempo si somma a quello scritto.`;
    }, 500);
  };

  // ------------------------------------------------------------ eventi
  const caricaPiano = (T) => {
    D.piano = JSON.parse(JSON.stringify(T));
    D.orig = JSON.parse(JSON.stringify(T));
    D.arrivi = {};
    if (!D.nome) D.nome = T.nome || '';
    D.tratti.forEach((tr) => { if (tr.tappa === '') tr.tappa = 0; });
    salva();
    disegna();
  };
  const collegaPiano = () => {
    const $ = (s) => main.querySelector(s);
    if (!D.piano) {
      $('#daApp').onclick = () => {
        const T = leggiJ(TAB, null);
        if (!T || !T.tappe?.some((t) => num(t.m))) return alert('Nella Tabella di marcia (🧰) non c\'è ancora nessuna tappa con la distanza.');
        caricaPiano(T);
      };
      $('#daCsv').onclick = async () => {
        const testo = await scegliFile();
        if (testo == null) return;
        try { caricaPiano(csvInTabella(testo)); } catch (e) { alert(e.message); }
      };
      return;
    }
    const box = $('.dt-piano');
    box.addEventListener('toggle', () => { D.pianoChiuso = !box.open; salva(); });
    $('#modifica').onclick = () => { modifica = !modifica; disegna(); };
    $('#togli').onclick = () => {
      if (!confirm('Tolgo la tabella da questo diario? I tratti restano.')) return;
      D.piano = D.orig = null;
      D.arrivi = {};
      salva();
      disegna();
    };
    $('#ripristina') && ($('#ripristina').onclick = () => {
      if (!confirm('Rimetto la tabella com\'era quando l\'hai caricata?')) return;
      D.piano = JSON.parse(JSON.stringify(D.orig));
      salva();
      disegna();
    });
    box.querySelectorAll('[data-pk]').forEach((inp) => inp.addEventListener('change', () => {
      D.piano.tappe[inp.dataset.pi][inp.dataset.pk] = inp.value;
      salva();
      disegna();
    }));
    box.querySelectorAll('[data-arrivo]').forEach((b) => (b.onclick = () => {
      D.arrivi[b.dataset.arrivo] = adesso();
      if (!D.inizio) D.inizio = D.piano.partenza || '';
      // i tratti nuovi vanno alla tappa dopo
      salva();
      disegna();
    }));
    box.querySelectorAll('[data-arr]').forEach((inp) => inp.addEventListener('change', () => {
      if (inp.value) D.arrivi[inp.dataset.arr] = inp.value; else delete D.arrivi[inp.dataset.arr];
      salva();
      disegna();
    }));
  };
  const collega = () => {
    const $ = (s) => main.querySelector(s);
    for (const id of ['nome', 'inizio', 'vel']) $(`#${id}`).addEventListener('input', (e) => { D[id] = e.target.value; salva(); aggiorna(); });
    $('#ora').onclick = () => { D.inizio = adesso(); $('#inizio').value = D.inizio; salva(); aggiorna(); };
    collegaPiano();
    const lista = $('.dt-tratti');
    lista.addEventListener('input', (e) => {
      const k = e.target.dataset.k, i = e.target.closest('[data-i]')?.dataset.i;
      if (k == null || i == null) return;
      D.tratti[i][k] = e.target.value;
      salva();
      aggiorna();
    });
    lista.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset;
      if (d.crono != null) {
        const i = Number(d.crono);
        if (D.crono && D.crono.i === i) ferma(i); else avviaCrono(i);
      } else if (d.via != null) {
        const i = Number(d.via);
        if ((D.tratti[i].az || D.tratti[i].dp || D.tratti[i].t) && !confirm(`Tolgo il tratto ${i + 1}?`)) return;
        if (D.crono) { if (D.crono.i === i) D.crono = null; else if (D.crono.i > i) D.crono.i--; }
        D.tratti.splice(i, 1);
        if (!D.tratti.length) D.tratti.push(TRATTO(D.piano ? 0 : ''));
      } else if (d.ins != null) {
        const i = Number(d.ins);
        D.tratti.splice(i, 0, TRATTO(D.tratti[i].tappa));
        if (D.crono && D.crono.i >= i) D.crono.i++;
      } else if (d.su != null) {
        const i = Number(d.su);
        [D.tratti[i - 1], D.tratti[i]] = [D.tratti[i], D.tratti[i - 1]];
        if (D.crono) { if (D.crono.i === i) D.crono.i = i - 1; else if (D.crono.i === i - 1) D.crono.i = i; }
      } else return;
      salva();
      disegna();
    });
    const nuovo = (parti) => {
      const cor = tappaCorrente();
      D.tratti.push(TRATTO(D.piano ? String(cor >= 0 ? cor : D.piano.tappe.length - 1) : ''));
      if (parti) avviaCrono(D.tratti.length - 1);
      salva();
      disegna();
      main.querySelector(`.dt-tratto[data-i="${D.tratti.length - 1}"] [data-k="az"]`)?.focus();
    };
    $('#aggiungi').onclick = () => nuovo(false);
    $('#aggiungiVia').onclick = () => nuovo(true);
    $('#meta').onchange = () => ritorno(calcola());
    $('#stampa').onclick = () => { if (D.crono) { ferma(D.crono.i); salva(); disegna(); } stampa(); window.print(); };
    $('#csv').onclick = () => scarica(`${nomeFile(D.nome ? `Diario ${D.nome}` : '', 'Diario dei tratti')}.csv`, diarioCsv());
    $('#nuovo').onclick = () => {
      if (!confirm('Cancello questo diario (e la tabella caricata) e ne comincio uno nuovo? Se ti serve, prima stampalo o scaricalo.')) return;
      Object.keys(D).forEach((k) => delete D[k]);
      Object.assign(D, NUOVO());
      salva();
      disegna();
    };
    ticchetta();
  };

  // ------------------------------------------------------------ stampa e CSV
  const diarioCsv = () => {
    const cc = calcola(), c = (v) => { const t = String(v ?? ''); return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
    const righe = [['uscita', D.nome], ['partito alle', D.inizio], [], ['tratto', 'tappa', 'azimut', 'doppi passi', 'tempo', 'terreno', 'metri (stima)', 'note'],
      ...D.tratti.map((tr, i) => [i + 1, tr.tappa === '' ? '' : Number(tr.tappa) + 1, tr.az, tr.dp, tr.t, tr.terreno, cc.righe[i].m != null ? Math.round(cc.righe[i].m) : '', tr.note])];
    return '\ufeff' + righe.map((r) => r.map(c).join(';')).join('\r\n') + '\r\n';
  };
  const stampa = () => {
    const cc = calcola(), dove = cc.punti[cc.punti.length - 1], base = inizioUscita();
    let cum = 0;
    const pianoT = D.piano ? `<h3>Tabella di marcia: previsto e fatto</h3><table class="tm-tabella"><tr><th>#</th><th>Da → A</th><th>Azimut</th><th>m</th><th>Tempo</th><th>Arrivo previsto</th><th>Arrivo vero</th></tr>
      ${D.piano.tappe.map((t, i) => { cum += tempoTappa(t) + (num(t.sosta) || 0); return `<tr><td>${i + 1}</td><td>${esc(t.da)} → ${esc(t.a)}</td><td>${esc(t.az)}</td><td>${esc(t.m)}</td><td>${ore(tempoTappa(t))}</td><td>${base ? hm(base, cum - (num(t.sosta) || 0)) : ''}</td><td>${esc(D.arrivi[i] || '')}</td></tr>`; }).join('')}</table>
      ${differenze().length ? `<p>Cambiata durante l'uscita: ${differenze().map((d) => `tappa ${d.i + 1}, ${CAMPI[d.k]} «${esc(d.prima)}» → «${esc(d.dopo)}»`).join('; ')}.</p>` : ''}` : '';
    main.querySelector('.dt-stampa').innerHTML = `<h2>Diario dei tratti${D.nome ? ` · ${esc(D.nome)}` : ''}</h2>
      <p>${D.inizio ? `Partenza alle ${esc(D.inizio)} · ` : ''}cammino circa ${n0(cc.cam)} m${cc.tempo && cc.righe.every((r) => r.m == null || r.min) ? ` in ${ore(cc.tempo)}` : ''} · alla fine a ${n0(Math.hypot(dove.x, dove.y))} m in linea d'aria dalla partenza</p>
      <table class="tm-tabella"><tr><th>#</th>${D.piano ? '<th>Tappa</th>' : ''}<th>Azimut</th><th>Doppi passi</th><th>Tempo</th><th>Terreno</th><th>m (stima)</th><th>Note</th></tr>
      ${D.tratti.map((tr, i) => `<tr><td>${i + 1}</td>${D.piano ? `<td>${tr.tappa === '' ? '' : Number(tr.tappa) + 1}</td>` : ''}<td>${esc(tr.az)}</td><td>${esc(tr.dp)}</td><td>${esc(tr.t)}</td><td>${esc(tr.terreno)}</td><td>${cc.righe[i].m != null ? n0(cc.righe[i].m) : ''}</td><td>${esc(tr.note)}</td></tr>`).join('')}</table>
      ${pianoT}<p class="hint">Fatto con Triangola! · i metri sono una stima dai doppi passi o dal tempo.</p>`;
  };

  disegna();
}
