// Strumenti a pagina intera:
//   #/strumenti/tabella   Tabella di marcia: tappe, tempi con la regola del gioco, doppi passi, orari; si stampa
//   #/strumenti/profilo   Profilo altimetrico: punti (distanza, quota) → disegno, salite, discese, pendenza massima
//   #/strumenti/gps       Dove sono: posizione del telefono in gradi e in coordinate UTM (resta sul telefono)
//   #/strumenti/declinazione  Declinazione magnetica nel posto e nel giorno scelti (WMM2025)

import { leggiPasso } from './strumenti-piccoli.js';
import { tabellaInCsv, csvInTabella, scarica, nomeFile, scegliFile } from './csv.js';
import { declinazione, annoDecimale, EPOCA, VALIDO_FINO } from './motore/wmm.js';


export const TAB = 'triangola.tabella';
const PRO = 'triangola.profilo';
const leggiJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const salvaJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* niente */ } };
const num = (v) => { const n = Number(String(v ?? '').replace(',', '.')); return String(v ?? '').trim() !== '' && Number.isFinite(n) ? n : null; };
const n0 = (v) => Math.round(v).toLocaleString('it-IT');
const n1 = (v) => v.toLocaleString('it-IT', { maximumFractionDigits: 1 });
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ore = (min) => { const m = Math.round(min); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`; };
const orario = (base, min) => {
  const [h, m] = (base || '').split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return '';
  const t = Math.round(h * 60 + m + min);
  return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};
const indietro = `<p><a href="#/" class="indietro">← Percorso</a></p>`;

// ---------------------------------------------------------------- Tabella di marcia
const TAPPA = () => ({ da: '', a: '', az: '', m: '', su: '', giu: '', sosta: '', note: '' });
// regola del gioco: 15 min/km + 15 min ogni 100 m di salita + 5 min ogni 100 m di discesa
export const tempoTappa = (t) => ((num(t.m) || 0) / 1000) * 15 + ((num(t.su) || 0) * 15) / 100 + ((num(t.giu) || 0) * 5) / 100;

export function paginaTabella(main) {
  const T = leggiJ(TAB, { nome: '', partenza: '08:30', quota0: '', tappe: [TAPPA()] });
  const salva = () => salvaJ(TAB, T);
  const passo = leggiPasso();
  const dp = (t) => {
    // la tappa sale o scende? (conta quella che prevale); se quel passo non c'è, si usa quello in piano
    const su = num(t.su) || 0, giu = num(t.giu) || 0;
    const r = (su > giu && passo.salita) || (giu > su && passo.discesa) || passo.piano;
    return r && num(t.m) ? Math.round(((num(t.m) * r) / 100)) : null;
  };
  const disegna = () => {
    let cum = 0;
    const righe = T.tappe.map((t, i) => {
      const min = tempoTappa(t), part = cum;
      cum += min + (num(t.sosta) || 0);
      return { t, i, min, part, arrivo: part + min, dp: dp(t) };
    });
    const tot = righe.reduce((s, r) => ({ m: s.m + (num(r.t.m) || 0), su: s.su + (num(r.t.su) || 0), giu: s.giu + (num(r.t.giu) || 0), min: s.min + r.min, sosta: s.sosta + (num(r.t.sosta) || 0) }), { m: 0, su: 0, giu: 0, min: 0, sosta: 0 });
    main.querySelector('.tm-tappe').innerHTML = righe.map(({ t, i, min, part, arrivo, dp: d }) => `
      <div class="tm-tappa" data-i="${i}">
        <div class="tm-testa"><b>Tappa ${i + 1}</b><span class="tm-calc">⏱️ ${ore(min)}${d ? ` · 👣 ${n0(d)} doppi passi` : ''}${T.partenza ? ` · ${orario(T.partenza, part)} → ${orario(T.partenza, arrivo)}` : ''}</span>
          <button class="btn piccolo" data-via="${i}" aria-label="Togli la tappa ${i + 1}">🗑️</button></div>
        <div class="tm-campi">
          <label>Da <input data-k="da" value="${esc(t.da)}" placeholder="Parcheggio"></label>
          <label>A <input data-k="a" value="${esc(t.a)}" placeholder="Bivio"></label>
          <label>Azimut ° <input data-k="az" inputmode="numeric" value="${esc(t.az)}" placeholder="120"></label>
          <label>Distanza m <input data-k="m" inputmode="numeric" value="${esc(t.m)}" placeholder="800"></label>
          <label>Salita m <input data-k="su" inputmode="numeric" value="${esc(t.su)}" placeholder="0"></label>
          <label>Discesa m <input data-k="giu" inputmode="numeric" value="${esc(t.giu)}" placeholder="0"></label>
          <label>Sosta min <input data-k="sosta" inputmode="numeric" value="${esc(t.sosta)}" placeholder="0"></label>
          <label class="tm-note">Note <input data-k="note" value="${esc(t.note)}" placeholder="riferimenti, pericoli…"></label>
        </div></div>`).join('');
    main.querySelector('.tm-totale').innerHTML = `<b>Totale:</b> ${n1(tot.m / 1000)} km · salita ${n0(tot.su)} m · discesa ${n0(tot.giu)} m · cammino <b>${ore(tot.min)}</b>${tot.sosta ? ` + soste ${ore(tot.sosta)}` : ''}${T.partenza ? ` · arrivo alle <b>${orario(T.partenza, tot.min + tot.sosta)}</b>` : ''}${passo.piano ? '' : '<br><span class="hint">Per i doppi passi scrivi il tuo passo in 🧰 → «Il mio passo».</span>'}`;
    // la tabella per la stampa
    main.querySelector('.tm-stampa').innerHTML = `<h2>Tabella di marcia${T.nome ? ` · ${esc(T.nome)}` : ''}</h2>
      <p>Partenza ${esc(T.partenza)}${num(T.quota0) != null ? ` · quota di partenza ${n0(num(T.quota0))} m` : ''}</p>
      <table class="tm-tabella"><tr><th>#</th><th>Da</th><th>A</th><th>Azimut</th><th>m</th><th>Salita</th><th>Discesa</th><th>Tempo</th><th>Doppi passi</th><th>Orario</th><th>Note</th></tr>
      ${righe.map(({ t, i, min, part, arrivo, dp: d }) => `<tr><td>${i + 1}</td><td>${esc(t.da)}</td><td>${esc(t.a)}</td><td>${esc(t.az)}${t.az ? '°' : ''}</td><td>${esc(t.m)}</td><td>${esc(t.su)}</td><td>${esc(t.giu)}</td><td>${ore(min)}${num(t.sosta) ? ` + ${n0(num(t.sosta))}′ sosta` : ''}</td><td>${d ? n0(d) : ''}</td><td>${T.partenza ? `${orario(T.partenza, part)}–${orario(T.partenza, arrivo)}` : ''}</td><td>${esc(t.note)}</td></tr>`).join('')}
      <tr><th colspan="4">Totale</th><th>${n0(tot.m)}</th><th>${n0(tot.su)}</th><th>${n0(tot.giu)}</th><th>${ore(tot.min + tot.sosta)}</th><th></th><th>${T.partenza ? orario(T.partenza, tot.min + tot.sosta) : ''}</th><th></th></tr></table>
      <p class="hint">Fatta con Triangola! · regola: 15 min/km + 15 min ogni 100 m di salita + 5 min ogni 100 m di discesa.</p>`;
  };
  main.innerHTML = `${indietro}<h2>📋 Tabella di marcia</h2>
    <p class="hint">Scrivi le tappe: tempi, doppi passi e orari si calcolano da soli (sezione 17). Tutto resta salvato sul telefono. Alla fine puoi stamparla o salvarla in PDF.</p>
    <div class="tm-campi tm-generale">
      <label>Uscita <input id="nome" value="${esc(T.nome)}" placeholder="Monte Velino"></label>
      <label>Partenza alle <input id="partenza" type="time" value="${esc(T.partenza)}"></label>
      <label>Quota di partenza m <input id="quota0" inputmode="numeric" value="${esc(T.quota0)}" placeholder="900"></label>
    </div>
    <div class="tm-tappe"></div>
    <p class="centro"><button class="btn" id="aggiungi">➕ Aggiungi una tappa</button></p>
    <p class="tm-totale"></p>
    <p class="centro"><button class="btn primario" id="stampa">🖨️ Stampa o salva in PDF</button> <a class="btn" href="#/strumenti/diario">🧭 Usala nel Diario dei tratti</a> <a class="btn" href="#/strumenti/profilo">⛰️ Profilo da questa tabella</a></p>
    <p class="centro"><button class="btn" id="csvGiu">⬇️ Scarica in CSV</button> <button class="btn" id="csvSu">📄 Apri un CSV</button> <button class="btn" id="nuova">🧹 Nuova tabella</button></p>
    <p class="hint centro">Il CSV si apre con Excel, LibreOffice o Google Fogli: così il capo può preparare la tabella al computer e mandarla, e chi la riceve la apre qui con «📄 Apri un CSV». La prima volta scarica questa tabella in CSV e usala come modello.</p>
    <div class="tm-stampa stampa-solo"></div>`;
  main.querySelector('.tm-tappe').addEventListener('input', (e) => {
    const k = e.target.dataset.k, i = e.target.closest('[data-i]')?.dataset.i;
    if (k == null || i == null) return;
    T.tappe[i][k] = e.target.value;
    salva();
    // aggiorno solo i conti, senza ridisegnare i campi (il cursore resta dov'è)
    const pos = e.target.selectionStart, k0 = k, i0 = i;
    disegna();
    const nuovo = main.querySelector(`.tm-tappa[data-i="${i0}"] [data-k="${k0}"]`);
    if (nuovo) { nuovo.focus(); try { nuovo.setSelectionRange(pos, pos); } catch { /* campi numerici */ } }
  });
  main.querySelector('.tm-tappe').addEventListener('click', (e) => {
    const b = e.target.closest('[data-via]');
    if (!b) return;
    T.tappe.splice(Number(b.dataset.via), 1);
    if (!T.tappe.length) T.tappe.push(TAPPA());
    salva();
    disegna();
  });
  for (const id of ['nome', 'partenza', 'quota0']) main.querySelector(`#${id}`).addEventListener('input', (e) => { T[id] = e.target.value; salva(); disegna(); });
  main.querySelector('#aggiungi').onclick = () => {
    const ult = T.tappe[T.tappe.length - 1];
    T.tappe.push({ ...TAPPA(), da: ult?.a || '' });
    salva();
    disegna();
  };
  main.querySelector('#stampa').onclick = () => window.print();
  main.querySelector('#csvGiu').onclick = () => scarica(`${nomeFile(T.nome, 'tabella di marcia')}.csv`, tabellaInCsv(T));
  main.querySelector('#csvSu').onclick = async () => {
    const testo = await scegliFile();
    if (testo == null) return;
    let nuova;
    try { nuova = csvInTabella(testo); } catch (e) { return alert(e.message); }
    if (!confirm(`Nel file c'è «${nuova.nome || 'una tabella senza nome'}» con ${nuova.tappe.length} tappe. La apro al posto di quella che hai adesso?`)) return;
    Object.assign(T, nuova);
    salva();
    paginaTabella(main);
  };
  main.querySelector('#nuova').onclick = () => {
    if (!confirm('Cancello questa tabella e ne comincio una nuova?')) return;
    Object.assign(T, { nome: '', partenza: '08:30', quota0: '', tappe: [TAPPA()] });
    salva();
    paginaTabella(main);
  };
  disegna();
}

// ---------------------------------------------------------------- Profilo altimetrico
export function paginaProfilo(main) {
  const P = leggiJ(PRO, { nome: '', punti: [{ d: '0', q: '' }, { d: '', q: '' }] });
  const salva = () => salvaJ(PRO, P);
  const disegna = () => {
    const pt = P.punti.map((p) => ({ d: num(p.d), q: num(p.q) })).filter((p) => p.d != null && p.q != null).sort((a, b) => a.d - b.d);
    const out = main.querySelector('.pr-disegno');
    if (pt.length < 2) {
      out.innerHTML = '<p class="hint">Servono almeno due punti con distanza e quota.</p>';
      return;
    }
    const W = 640, H = 280, ml = 52, mr = 14, mt = 14, mb = 36;
    const d1 = pt[pt.length - 1].d, qmin = Math.min(...pt.map((p) => p.q)), qmax = Math.max(...pt.map((p) => p.q));
    const passoQ = [10, 20, 25, 50, 100, 200, 250, 500].find((s) => (qmax - qmin) / s <= 6) || 1000;
    const q0 = Math.floor(qmin / passoQ) * passoQ, q1 = Math.max(Math.ceil(qmax / passoQ) * passoQ, q0 + passoQ);
    const passoD = [100, 200, 250, 500, 1000, 2000, 5000].find((s) => d1 / s <= 8) || 10000;
    const X = (d) => ml + (d / (d1 || 1)) * (W - ml - mr), Y = (q) => H - mb - ((q - q0) / (q1 - q0)) * (H - mt - mb);
    let s = `<svg viewBox="0 0 ${W} ${H}" class="pr-svg" role="img" aria-label="Profilo altimetrico">`;
    for (let q = q0; q <= q1; q += passoQ) s += `<line x1="${ml}" y1="${Y(q)}" x2="${W - mr}" y2="${Y(q)}" stroke="#e0d6c2"/><text x="${ml - 6}" y="${Y(q) + 4}" font-size="11" text-anchor="end">${q}</text>`;
    for (let d = 0; d <= d1 + 1; d += passoD) s += `<line x1="${X(d)}" y1="${mt}" x2="${X(d)}" y2="${H - mb}" stroke="#eee6d4"/><text x="${X(d)}" y="${H - mb + 16}" font-size="11" text-anchor="middle">${d >= 1000 ? `${(d / 1000).toLocaleString('it-IT', { maximumFractionDigits: 2 })} km` : `${d} m`}</text>`;
    s += `<polygon points="${X(pt[0].d)},${H - mb} ${pt.map((p) => `${X(p.d)},${Y(p.q)}`).join(' ')} ${X(d1)},${H - mb}" fill="#c49a6c" fill-opacity=".55" stroke="none"/>`;
    s += `<polyline points="${pt.map((p) => `${X(p.d)},${Y(p.q)}`).join(' ')}" fill="none" stroke="#6b4a26" stroke-width="2.5" stroke-linejoin="round"/>`;
    for (const p of pt) s += `<circle cx="${X(p.d)}" cy="${Y(p.q)}" r="3.5" fill="#6b4a26"/>`;
    s += `<text x="${ml}" y="${H - 4}" font-size="11" fill="#6d6a5f">distanza (in orizzontale) · quota in metri · la scala verticale è ingrandita</text></svg>`;
    let su = 0, giu = 0, max = 0, maxTratto = null;
    for (let i = 1; i < pt.length; i++) {
      const dz = pt[i].q - pt[i - 1].q, dd = pt[i].d - pt[i - 1].d;
      if (dz > 0) su += dz; else giu -= dz;
      if (dd > 0 && Math.abs(dz / dd) > max) { max = Math.abs(dz / dd); maxTratto = i; }
    }
    out.innerHTML = s + `<p><b>Salita totale</b> ${n0(su)} m · <b>discesa totale</b> ${n0(giu)} m · quota da ${n0(qmin)} a ${n0(qmax)} m · lunghezza ${n1(d1 / 1000)} km${maxTratto ? `<br><b>Tratto più ripido</b>: dal punto ${maxTratto} al ${maxTratto + 1}, <b>${n0(max * 100)}%</b>` : ''}</p>`;
  };
  const elenco = () => {
    main.querySelector('.pr-punti').innerHTML = P.punti.map((p, i) => `<div class="pr-punto" data-i="${i}"><span class="num">${i + 1}</span>
      <label>a <input data-k="d" inputmode="numeric" value="${esc(p.d)}" placeholder="0"> m dalla partenza</label>
      <label>quota <input data-k="q" inputmode="numeric" value="${esc(p.q)}" placeholder="900"> m</label>
      <button class="btn piccolo" data-via="${i}" aria-label="Togli il punto ${i + 1}">🗑️</button></div>`).join('');
  };
  main.innerHTML = `${indietro}<h2>⛰️ Profilo altimetrico</h2>
    <p class="hint">Scrivi i punti del percorso: quanti metri dalla partenza (misurati sulla carta, in orizzontale) e a che quota sono. Come costruirlo a mano: teoria della sezione 13. Tutto resta salvato sul telefono.</p>
    <label>Percorso <input id="nome" value="${esc(P.nome)}" placeholder="Rifugio – Monte Velino"></label>
    <div class="pr-punti"></div>
    <p class="centro"><button class="btn" id="aggiungi">➕ Aggiungi un punto</button> <button class="btn" id="daTabella">📋 Prendi dalla tabella di marcia</button></p>
    <div class="pr-disegno"></div>
    <p class="centro"><button class="btn primario" id="stampa">🖨️ Stampa o salva in PDF</button> <button class="btn" id="nuovo">🧹 Nuovo profilo</button></p>`;
  main.querySelector('.pr-punti').addEventListener('input', (e) => {
    const k = e.target.dataset.k, i = e.target.closest('[data-i]')?.dataset.i;
    if (k == null || i == null) return;
    P.punti[i][k] = e.target.value;
    salva();
    disegna();
  });
  main.querySelector('.pr-punti').addEventListener('click', (e) => {
    const b = e.target.closest('[data-via]');
    if (!b) return;
    P.punti.splice(Number(b.dataset.via), 1);
    salva();
    elenco();
    disegna();
  });
  main.querySelector('#nome').addEventListener('input', (e) => { P.nome = e.target.value; salva(); });
  main.querySelector('#aggiungi').onclick = () => { P.punti.push({ d: '', q: '' }); salva(); elenco(); disegna(); };
  main.querySelector('#daTabella').onclick = () => {
    const T = leggiJ(TAB, null);
    const q0 = T && num(T.quota0);
    if (!T || q0 == null) return alert('Nella tabella di marcia scrivi la quota di partenza e le tappe (distanza, salita, discesa).');
    let d = 0, q = q0;
    P.punti = [{ d: '0', q: String(q0) }];
    for (const t of T.tappe) {
      d += num(t.m) || 0;
      q += (num(t.su) || 0) - (num(t.giu) || 0);
      P.punti.push({ d: String(Math.round(d)), q: String(Math.round(q)) });
    }
    P.nome = T.nome || P.nome;
    main.querySelector('#nome').value = P.nome;
    salva();
    elenco();
    disegna();
  };
  main.querySelector('#stampa').onclick = () => window.print();
  main.querySelector('#nuovo').onclick = () => {
    if (!confirm('Cancello questo profilo e ne comincio uno nuovo?')) return;
    P.nome = '';
    P.punti = [{ d: '0', q: '' }, { d: '', q: '' }];
    salva();
    paginaProfilo(main);
  };
  elenco();
  disegna();
}

// ---------------------------------------------------------------- Dove sono (GPS → UTM)
// Da latitudine e longitudine (WGS84) a UTM: formule di Krüger, precise al metro in tutto il fuso.
export function utm(lat, lon) {
  const a = 6378137, f = 1 / 298.257223563, e2 = f * (2 - f), ep2 = e2 / (1 - e2), k0 = 0.9996;
  const fuso = Math.floor((lon + 180) / 6) + 1, lon0 = (fuso - 1) * 6 - 180 + 3;
  const φ = (lat * Math.PI) / 180, λ = ((lon - lon0) * Math.PI) / 180;
  const N = a / Math.sqrt(1 - e2 * Math.sin(φ) ** 2), T = Math.tan(φ) ** 2, C = ep2 * Math.cos(φ) ** 2, A = Math.cos(φ) * λ;
  const M = a * ((1 - e2 / 4 - (3 * e2 ** 2) / 64 - (5 * e2 ** 3) / 256) * φ - ((3 * e2) / 8 + (3 * e2 ** 2) / 32 + (45 * e2 ** 3) / 1024) * Math.sin(2 * φ) + ((15 * e2 ** 2) / 256 + (45 * e2 ** 3) / 1024) * Math.sin(4 * φ) - ((35 * e2 ** 3) / 3072) * Math.sin(6 * φ));
  const E = k0 * N * (A + ((1 - T + C) * A ** 3) / 6 + ((5 - 18 * T + T ** 2 + 72 * C - 58 * ep2) * A ** 5) / 120) + 500000;
  let Nn = k0 * (M + N * Math.tan(φ) * (A ** 2 / 2 + ((5 - T + 9 * C + 4 * C ** 2) * A ** 4) / 24 + ((61 - 58 * T + T ** 2 + 600 * C - 330 * ep2) * A ** 6) / 720));
  if (lat < 0) Nn += 10000000;
  const banda = 'CDEFGHJKLMNPQRSTUVWXX'[Math.max(0, Math.min(20, Math.floor((lat + 80) / 8)))];
  return { fuso, banda, E, N: Nn };
}
const gms = (g, pos, neg) => {
  const s = g < 0 ? neg : pos, t = Math.round(Math.abs(g) * 3600);
  return `${Math.floor(t / 3600)}°${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}'${String(t % 60).padStart(2, '0')}" ${s}`;
};
const mil = (v) => Math.round(v).toLocaleString('it-IT').replace(/\./g, ' ');

export function paginaGps(main) {
  main.innerHTML = `${indietro}<h2>📍 Dove sono</h2>
    <p class="hint">La posizione del telefono in gradi e in coordinate <b>UTM</b>, pronte da riportare sul reticolato chilometrico della carta (lezioni 19.4 e 19.6). La posizione resta sul telefono: non si salva e non si manda a nessuno.</p>
    <p class="centro"><button class="btn primario" id="dove">📍 Trova dove sono</button></p>
    <div class="gps-out" aria-live="polite"></div>
    <section class="scheda"><h3>Converti delle coordinate</h3>
      <div class="row"><label>Latitudine <input id="lat" inputmode="decimal" placeholder="42,0411"></label><label>Longitudine <input id="lon" inputmode="decimal" placeholder="13,4397"></label></div>
      <div class="gps-conv"></div></section>
    <p class="hint">Il GPS usa il sistema <b>WGS84</b> (per chi cammina uguale all'ETRF2000 ufficiale). Se la tua carta è in <b>ED50</b> o <b>Gauss-Boaga</b>, i suoi numeri sono diversi anche di un centinaio di metri e più: guarda a margine della carta (lezione 19.5).</p>`;
  const mostra = (lat, lon, prec) => {
    const u = utm(lat, lon);
    return `<div class="gps-coord"><div><b>UTM</b> fuso <b>${u.fuso}${u.banda}</b></div>
      <div class="gps-grande">E ${mil(u.E)} · N ${mil(u.N)}</div>
      <div>${gms(lat, 'N', 'S')} · ${gms(lon, 'E', 'O')}</div>
      <div class="hint">${lat.toFixed(5).replace('.', ',')}, ${lon.toFixed(5).replace('.', ',')}${prec ? ` · precisione ± ${n0(prec)} m` : ''}</div></div>`;
  };
  main.querySelector('#dove').onclick = () => {
    const out = main.querySelector('.gps-out');
    if (!navigator.geolocation) return (out.innerHTML = '<div class="msg avviso">Questo dispositivo non può dare la posizione.</div>');
    out.innerHTML = '<p class="hint centro">Cerco i satelliti… (all\'aperto va meglio)</p>';
    navigator.geolocation.getCurrentPosition(
      (p) => {
        out.innerHTML = mostra(p.coords.latitude, p.coords.longitude, p.coords.accuracy) +
          (p.coords.accuracy > 30 ? '<p class="hint">La precisione è bassa: spostati in un posto aperto e riprova.</p>' : '');
      },
      (e) => (out.innerHTML = `<div class="msg avviso">${e.code === 1 ? 'Hai negato il permesso per la posizione.' : 'Non riesco a trovare la posizione. Riprova all\'aperto.'}</div>`),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    );
  };
  const conv = () => {
    const lat = num(main.querySelector('#lat').value), lon = num(main.querySelector('#lon').value);
    main.querySelector('.gps-conv').innerHTML = lat != null && lon != null && Math.abs(lat) <= 84 && Math.abs(lon) <= 180 ? mostra(lat, lon) : '';
  };
  main.querySelectorAll('#lat, #lon').forEach((i) => i.addEventListener('input', conv));
}

// ---------------------------------------------------------------- Declinazione magnetica
// Dal posto (GPS, nome di un luogo cercato online con OpenStreetMap, coordinate) alla declinazione di oggi, con il
// World Magnetic Model 2025 (motore/wmm.js), calcolata sul telefono. «Usala negli strumenti» la salva per la
// Bussola da carta e l'Azimut.
export const DECL = 'triangola.declinazione';

// da UTM (fuso, Est, Nord, emisfero nord) a latitudine e longitudine WGS84
export function daUtm(fuso, E, Nn, sud = false) {
  const a = 6378137, f = 1 / 298.257223563, e2 = f * (2 - f), ep2 = e2 / (1 - e2), k0 = 0.9996;
  const x = E - 500000, y = sud ? Nn - 10000000 : Nn, lon0 = (fuso - 1) * 6 - 180 + 3;
  const M = y / k0, mu = M / (a * (1 - e2 / 4 - (3 * e2 ** 2) / 64 - (5 * e2 ** 3) / 256));
  const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
  const φ1 = mu + ((3 * e1) / 2 - (27 * e1 ** 3) / 32) * Math.sin(2 * mu) + ((21 * e1 ** 2) / 16 - (55 * e1 ** 4) / 32) * Math.sin(4 * mu) + ((151 * e1 ** 3) / 96) * Math.sin(6 * mu) + ((1097 * e1 ** 4) / 512) * Math.sin(8 * mu);
  const N1 = a / Math.sqrt(1 - e2 * Math.sin(φ1) ** 2), T1 = Math.tan(φ1) ** 2, C1 = ep2 * Math.cos(φ1) ** 2;
  const R1 = (a * (1 - e2)) / (1 - e2 * Math.sin(φ1) ** 2) ** 1.5, D = x / (N1 * k0);
  const lat = φ1 - ((N1 * Math.tan(φ1)) / R1) * (D ** 2 / 2 - ((5 + 3 * T1 + 10 * C1 - 4 * C1 ** 2 - 9 * ep2) * D ** 4) / 24 + ((61 + 90 * T1 + 298 * C1 + 45 * T1 ** 2 - 252 * ep2 - 3 * C1 ** 2) * D ** 6) / 720);
  const lon = (D - ((1 + 2 * T1 + C1) * D ** 3) / 6 + ((5 - 2 * C1 + 28 * T1 - 3 * C1 ** 2 + 8 * ep2 + 24 * T1 ** 2) * D ** 5) / 120) / Math.cos(φ1);
  return { lat: (lat * 180) / Math.PI, lon: lon0 + (lon * 180) / Math.PI };
}

export function paginaDeclinazione(main) {
  const oggi = new Date().toISOString().slice(0, 10);
  main.innerHTML = `${indietro}<h2>🧲 Declinazione magnetica</h2>
    <p class="hint">Di quanti gradi il nord della bussola è girato rispetto al nord vero, nel posto che scegli e nel giorno che scegli. Si calcola sul telefono con il <b>World Magnetic Model 2025</b>, il modello ufficiale del campo magnetico terrestre.</p>
    <section class="scheda"><h3>Il posto</h3>
      <p class="centro"><button class="btn primario" id="gps">📍 Dove sono adesso</button></p>
      <div class="row"><input id="luogo" placeholder="Avezzano, Rifugio Sebastiani…" style="flex:1"><button class="btn" id="cerca">🔎 Cerca</button></div>
      <p class="hint">La ricerca per nome usa internet: il nome che scrivi va al servizio di ricerca di OpenStreetMap (Nominatim). Il resto funziona anche senza rete.</p>
      <div class="dc-trovati"></div>
      <details><summary>Scrivi le coordinate</summary>
        <div class="row"><label>Latitudine <input id="lat" inputmode="decimal" placeholder="42,0411" size="9"></label><label>Longitudine <input id="lon" inputmode="decimal" placeholder="13,4397" size="9"></label></div>
        <div class="row"><label>oppure UTM fuso <input id="fuso" inputmode="numeric" value="33" size="3"></label><label>E <input id="E" inputmode="numeric" placeholder="370861" size="8"></label><label>N <input id="N" inputmode="numeric" placeholder="4655517" size="9"></label></div>
      </details>
      <div class="row"><label>Giorno <input id="data" type="date" value="${oggi}"></label></div>
    </section>
    <div class="dc-out" aria-live="polite"></div>
    <p class="hint">Attenzione: il modello sbaglia di solito di qualche decimo di grado. Vicino a rocce magnetiche (per esempio vulcaniche), linee elettriche o grandi oggetti di ferro l'ago può deviare <b>sul posto</b> anche di più, e nessun modello lo sa. Il valore ufficiale per l'Italia è quello della Carta magnetica d'Italia (INGV e IGM).</p>`;
  const $ = (s) => main.querySelector(s);
  let posto = null; // {lat, lon, nome}
  const mostra = () => {
    const out = $('.dc-out');
    if (!posto) return (out.innerHTML = '');
    const d = new Date(`${$('#data').value || oggi}T12:00:00Z`), anno = annoDecimale(d);
    const r = declinazione(posto.lat, posto.lon, { anno });
    const g = r.gradi, verso = g >= 0 ? 'Est' : 'Ovest', t = Math.round(Math.abs(g) * 60);
    const va = Math.round(r.variazioneAnnua * 60);
    out.innerHTML = `<div class="gps-coord"><div>${esc(posto.nome || 'Il punto scelto')} · ${posto.lat.toFixed(4).replace('.', ',')}, ${posto.lon.toFixed(4).replace('.', ',')}</div>
      <div class="gps-grande">${Math.floor(t / 60)}°${String(t % 60).padStart(2, '0')}' ${verso}</div>
      <div>${g.toFixed(2).replace('.', ',')}° · cambia di <b>${va >= 0 ? '+' : '−'}${Math.abs(va)}' all'anno</b> (${va >= 0 ? 'verso Est' : 'verso Ovest'})</div>
      <div class="hint">Alla bussola = sulla carta ${g >= 0 ? '−' : '+'} ${Math.abs(g).toFixed(1).replace('.', ',')}° · sulla carta = alla bussola ${g >= 0 ? '+' : '−'} ${Math.abs(g).toFixed(1).replace('.', ',')}°</div>
      ${r.fuoriValidita ? `<div class="msg avviso">Il modello vale dal ${EPOCA} al ${VALIDO_FINO - 1}: per altri anni il numero è solo una stima. Per una carta vecchia usa il valore stampato e la variazione annua (lezione 19.1).</div>` : ''}
      <p class="centro"><button class="btn" id="usa">✅ Usala negli strumenti</button></p></div>`;
    $('#usa').onclick = () => {
      try { localStorage.setItem(DECL, JSON.stringify({ gradi: Math.round(g * 10) / 10, nome: posto.nome || '', data: $('#data').value })); } catch (e) { /* niente */ }
      $('#usa').textContent = '✅ Salvata: Bussola da carta e Azimut la useranno';
    };
  };
  $('#data').addEventListener('input', mostra);
  $('#gps').onclick = () => {
    if (!navigator.geolocation) return ($('.dc-out').innerHTML = '<div class="msg avviso">Questo dispositivo non può dare la posizione.</div>');
    $('.dc-out').innerHTML = '<p class="hint centro">Cerco la posizione…</p>';
    navigator.geolocation.getCurrentPosition(
      (p) => { posto = { lat: p.coords.latitude, lon: p.coords.longitude, nome: 'La tua posizione' }; mostra(); },
      (e) => ($('.dc-out').innerHTML = `<div class="msg avviso">${e.code === 1 ? 'Hai negato il permesso per la posizione.' : 'Non riesco a trovare la posizione.'}</div>`),
      { enableHighAccuracy: false, timeout: 20000, maximumAge: 600000 },
    );
  };
  const cerca = async () => {
    const q = $('#luogo').value.trim(), box = $('.dc-trovati');
    if (!q) return;
    box.innerHTML = '<p class="hint">Cerco…</p>';
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=it&q=${encodeURIComponent(q)}`);
      if (!r.ok) throw new Error();
      const lista = await r.json();
      box.innerHTML = lista.length
        ? lista.map((x, i) => `<button class="btn risultato-luogo" data-i="${i}">${esc(x.display_name)}</button>`).join('') + '<p class="hint">Risultati © i contributori di OpenStreetMap</p>'
        : `<p class="hint">Niente trovato per «${esc(q)}». Prova con il nome del paese vicino.</p>`;
      box.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => {
        const x = lista[b.dataset.i];
        posto = { lat: Number(x.lat), lon: Number(x.lon), nome: x.display_name.split(',').slice(0, 2).join(',') };
        box.innerHTML = '';
        mostra();
      }));
    } catch (e) {
      box.innerHTML = '<p class="hint">La ricerca non funziona adesso (serve internet). Puoi usare «Dove sono adesso» o scrivere le coordinate.</p>';
    }
  };
  $('#cerca').onclick = cerca;
  $('#luogo').addEventListener('keydown', (e) => { if (e.key === 'Enter') cerca(); });
  const daGradi = () => {
    const lat = num($('#lat').value), lon = num($('#lon').value);
    if (lat != null && lon != null && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) { posto = { lat, lon, nome: 'Coordinate scritte' }; mostra(); }
  };
  const daUTM = () => {
    const f = num($('#fuso').value), E = num($('#E').value), Nn = num($('#N').value);
    if (f && E != null && Nn != null && E > 100000 && E < 900000) { posto = { ...daUtm(f, E, Nn), nome: `UTM ${f} · E ${E} · N ${Nn}` }; mostra(); }
  };
  ['#lat', '#lon'].forEach((s) => $(s).addEventListener('input', daGradi));
  ['#fuso', '#E', '#N'].forEach((s) => $(s).addEventListener('input', daUTM));
}
