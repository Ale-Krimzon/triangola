// #/strumenti/altimetro · Altimetro (dal GPS del telefono)
// Il browser non dà accesso al barometro: la quota viene dal GPS (coords.altitude), quando il telefono la fornisce.
// Due problemi e due rimedi:
//   - la quota del GPS «balla» di 10–20 m da una lettura all'altra → «Misura bene»: 15 secondi di letture, la media;
//   - può avere un errore fisso (per esempio è misurata sull'ellissoide WGS84 e non sul livello del mare: in Italia
//     sono circa 45–50 m) → la taratura a una quota nota (un cartello, un punto quotato): lo strumento ricorda la
//     differenza e la toglie dalle letture dopo, come si fa con un altimetro vero.
// La taratura è salvata sul telefono (triangola.altimetro) con il posto e l'ora: dopo 20 km o un giorno avverte.
// Niente va su internet: la posizione serve solo a quegli avvisi.

const ALT = 'triangola.altimetro';
const leggiJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const salvaJ = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* niente */ } };
const num = (v) => { const n = Number(String(v ?? '').replace(',', '.')); return String(v ?? '').trim() !== '' && Number.isFinite(n) ? n : null; };
const n0 = (v) => Math.round(v).toLocaleString('it-IT');
const segno = (v) => `${v >= 0 ? '+' : '−'}${n0(Math.abs(v))}`;
const ora = (t) => new Date(t).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
const km = (a, b) => {
  const R = 6371, f = Math.PI / 180, dφ = (b.lat - a.lat) * f, dλ = (b.lon - a.lon) * f;
  const h = Math.sin(dφ / 2) ** 2 + Math.cos(a.lat * f) * Math.cos(b.lat * f) * Math.sin(dλ / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const MISURA_S = 15;

export function paginaAltimetro(main) {
  main.innerHTML = `<p><a href="#/" class="indietro">← Percorso</a></p><h2>📏 Altimetro</h2>
    <p class="hint">La quota viene dal GPS del telefono, quando il telefono la fornisce. Sbaglia di più della posizione in pianta: tarala a una quota nota (un cartello, un punto quotato della carta) e usa «Misura bene». Tutto resta sul telefono.</p>
    <p class="centro"><button class="btn primario" id="leggi">📍 Quota adesso</button> <button class="btn" id="bene">⏱️ Misura bene (${MISURA_S} s)</button> <button class="btn" id="segui">▶️ Segui</button></p>
    <div class="al-out" aria-live="polite"></div>
    <section class="scheda"><h3>🎯 Taratura a una quota nota</h3>
      <p class="hint">Quando sei in un punto di cui sai la quota (cartello, rifugio, vetta, punto quotato), scrivila qui e premi «Tara qui». Lo strumento ricorda la differenza con il GPS e la toglie dalle letture dopo. Rifalla ogni volta che puoi.</p>
      <div class="row"><label>Quota nota <input id="nota" inputmode="numeric" size="5" placeholder="1450"> m</label><button class="btn" id="tara">🎯 Tara qui</button></div>
      <div class="al-tara"></div></section>
    <section class="scheda"><h3>Usa la quota</h3>
      <p class="centro"><button class="btn" id="aDiario" disabled>🧭 Nella nota dell'ultimo tratto del Diario</button> <button class="btn" id="aProfilo" disabled>⛰️ Come nuovo punto del Profilo</button></p>
      <p class="hint al-usata"></p></section>
    <p class="hint">Perché sbaglia: il GPS misura bene in pianta ma peggio in altezza (di solito 10–30 m). Alcuni telefoni danno la quota sull'ellissoide WGS84 invece che sul livello del mare: in Italia sono circa 45–50 m in più, e la taratura li toglie. Il barometro del telefono, che sarebbe più preciso, il browser non lo fa leggere.</p>`;
  const $ = (s) => main.querySelector(s);
  let ultima = null; // {gps, prec, lat, lon, t, n}
  let segui = null, misura = null;

  const tara = () => leggiJ(ALT, null);
  const corretta = (gps) => { const T = tara(); return T ? gps + T.diff : gps; };
  const mostraTara = () => {
    const T = tara(), box = $('.al-tara');
    if (!T) return (box.innerHTML = '<p class="hint">Nessuna taratura: le quote sono quelle del GPS, così come arrivano.</p>');
    const vecchia = Date.now() - T.t > 24 * 3600 * 1000, lontana = ultima && km(T, ultima) > 20;
    box.innerHTML = `<p>Correzione <b>${segno(T.diff)} m</b> · tarata alle ${ora(T.t)}${Date.now() - T.t > 20 * 3600 * 1000 ? ` del ${new Date(T.t).toLocaleDateString('it-IT')}` : ''} a ${n0(T.quota)} m.</p>
      ${vecchia || lontana ? `<div class="msg avviso">La taratura è ${vecchia ? 'di più di un giorno fa' : ''}${vecchia && lontana ? ' e ' : ''}${lontana ? `a ${n0(km(T, ultima))} km da qui` : ''}: rifalla appena trovi una quota nota.</div>` : ''}
      <p><button class="btn piccolo" id="togliTara">🗑️ Togli la taratura</button></p>`;
    $('#togliTara').onclick = () => { salvaJ(ALT, null); mostraTara(); mostra(); };
  };
  const mostra = (extra = '') => {
    const out = $('.al-out');
    if (!ultima) return (out.innerHTML = extra);
    const T = tara(), q = corretta(ultima.gps);
    out.innerHTML = `<div class="gps-coord"><div>${ultima.n > 1 ? `Media di ${ultima.n} letture` : 'Lettura'} delle ${ora(ultima.t)}</div>
      <div class="gps-grande">${n0(q)} m</div>
      <div>${T ? `GPS ${n0(ultima.gps)} m, ${segno(T.diff)} m di taratura` : 'Non tarato: è la quota del GPS così come arriva'}${ultima.prec != null ? ` · precisione ± ${n0(ultima.prec)} m` : ''}${ultima.spread != null ? ` · le letture andavano da ${n0(corretta(ultima.min))} a ${n0(corretta(ultima.max))} m` : ''}</div></div>${extra}`;
    $('#aDiario').disabled = $('#aProfilo').disabled = false;
  };
  const errore = (e) => mostra(`<div class="msg avviso">${e && e.code === 1 ? 'Hai negato il permesso per la posizione.' : 'Non riesco a leggere la posizione.'}</div>`);
  const senzaQuota = () => mostra(`<div class="msg avviso">Il telefono ha dato la posizione ma <b>non la quota</b>. Succede spesso con Chrome su Android. Prova con un altro browser, oppure leggi la quota sulla carta.</div>`);
  const lettura = (p) => ({ gps: p.coords.altitude, prec: p.coords.altitudeAccuracy, lat: p.coords.latitude, lon: p.coords.longitude, t: p.timestamp || Date.now(), n: 1 });
  const ferma = () => {
    if (segui != null) navigator.geolocation.clearWatch(segui);
    segui = null;
    $('#segui').textContent = '▶️ Segui';
  };
  const opz = { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 };
  const geo = () => {
    if (navigator.geolocation) return true;
    mostra('<div class="msg avviso">Questo dispositivo non può dare la posizione.</div>');
    return false;
  };

  $('#leggi').onclick = () => {
    if (!geo()) return;
    mostra('<p class="hint centro">Cerco la quota…</p>');
    navigator.geolocation.getCurrentPosition((p) => {
      if (p.coords.altitude == null) return senzaQuota();
      ultima = lettura(p);
      mostra();
      mostraTara();
    }, errore, opz);
  };
  $('#segui').onclick = () => {
    if (segui != null) return ferma();
    if (!geo()) return;
    $('#segui').textContent = '⏹️ Ferma';
    segui = navigator.geolocation.watchPosition((p) => {
      if (!main.isConnected) return ferma();
      if (p.coords.altitude == null) { ferma(); return senzaQuota(); }
      ultima = lettura(p);
      mostra('<p class="hint centro">Segue la quota mentre cammini (consuma batteria).</p>');
    }, (e) => { ferma(); errore(e); }, opz);
  };
  // «Misura bene»: tutte le letture per 15 secondi, poi la media
  $('#bene').onclick = () => {
    if (misura || !geo()) return;
    ferma();
    const letture = [], fine = Date.now() + MISURA_S * 1000;
    let id = null;
    const chiudi = () => {
      navigator.geolocation.clearWatch(id);
      clearInterval(misura);
      misura = null;
      $('#bene').disabled = false;
      if (!letture.length) return senzaQuota();
      const q = letture.map((l) => l.gps), m = q.reduce((s, v) => s + v, 0) / q.length;
      const ult = letture[letture.length - 1];
      ultima = { ...ult, gps: m, n: letture.length, min: Math.min(...q), max: Math.max(...q), spread: Math.max(...q) - Math.min(...q) };
      mostra();
      mostraTara();
    };
    $('#bene').disabled = true;
    id = navigator.geolocation.watchPosition((p) => {
      if (p.coords.altitude == null) return;
      letture.push(lettura(p));
    }, (e) => { clearInterval(misura); misura = null; navigator.geolocation.clearWatch(id); $('#bene').disabled = false; errore(e); }, opz);
    misura = setInterval(() => {
      if (!main.isConnected) return chiudi();
      const resta = Math.ceil((fine - Date.now()) / 1000);
      if (resta <= 0) return chiudi();
      $('.al-out').innerHTML = `<p class="centro">⏱️ Sto misurando: stai fermo… <b>${resta} s</b> · ${letture.length} letture</p>`;
    }, 250);
  };
  $('#tara').onclick = () => {
    const q = num($('#nota').value);
    if (q == null || q < -500 || q > 9000) return mostra('<div class="msg avviso">Scrivi la quota nota in metri (per esempio 1450).</div>');
    if (!ultima) return mostra('<div class="msg avviso">Prima leggi la quota qui («Quota adesso» o, meglio, «Misura bene»), poi premi «Tara qui».</div>');
    salvaJ(ALT, { diff: q - ultima.gps, quota: q, lat: ultima.lat, lon: ultima.lon, t: Date.now() });
    $('#nota').value = '';
    mostraTara();
    mostra(`<div class="msg bene">Tarato: da adesso le quote del GPS sono corrette di ${segno(q - ultima.gps)} m.</div>`);
  };
  const usata = (t) => { $('.al-usata').textContent = t; };
  $('#aDiario').onclick = () => {
    const D = leggiJ('triangola.diario', null);
    if (!D || !D.tratti?.length) return usata('Il Diario dei tratti è vuoto: aprilo e comincia un tratto.');
    const tr = D.tratti[D.tratti.length - 1], q = Math.round(corretta(ultima.gps));
    tr.note = `${tr.note ? `${tr.note} · ` : ''}quota ${q} m`;
    salvaJ('triangola.diario', D);
    usata(`Scritto «quota ${q} m» nella nota del tratto ${D.tratti.length} del Diario.`);
  };
  $('#aProfilo').onclick = () => {
    const P = leggiJ('triangola.profilo', { nome: '', punti: [] });
    const q = Math.round(corretta(ultima.gps));
    const vuoto = P.punti.find((p) => !String(p.q ?? '').trim());
    if (vuoto) vuoto.q = String(q); else P.punti.push({ d: '', q: String(q) });
    salvaJ('triangola.profilo', P);
    usata(`Aggiunta la quota ${q} m al Profilo altimetrico: lì scrivi a quanti metri dalla partenza sei.`);
  };
  mostraTara();
  mostra();
}
