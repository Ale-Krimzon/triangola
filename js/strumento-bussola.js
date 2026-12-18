// Strumento «Bussola da carta» (#/strumenti/bussola): per lavorare su una carta di carta vera, qualsiasi.
//
// 1. CON LA FOTOCAMERA (o con una foto): si inquadra la carta e sopra l'immagine c'è una bussola da orientamento
//    trasparente, che si sposta e si gira con le dita (il telefono resta fermo). «Fissa l'immagine» blocca la foto
//    per lavorare con calma: la foto resta solo sullo schermo, non si salva e non esce dal telefono.
//    Strumenti a tocchi:
//      🧭 Nord       due tocchi su una linea nord–sud della carta (prima il punto a sud): dice dov'è il nord
//      📏 Taratura   due tocchi su una distanza nota (scala grafica, lato del reticolo) e quanti cm sono sulla carta
//      📐 Da A a B   due tocchi: azimut sulla carta, reciproco, azimut alla bussola e distanza
//      ➡️ Riporta    un azimut e un tocco: la linea da ricopiare a matita sulla carta
// 2. APPOGGIATO (senza fotocamera): il lato del telefono su una linea nord–sud, «Questo è il nord»; poi il lato
//    sulla linea da A a B. Misura di quanto si è girato il telefono con il sensore di rotazione (non con la bussola
//    del telefono, che sbaglia spesso).
// 3. I CONTI: declinazione (carta ↔ bussola), reciproco, scala (cm ↔ m).
// Attenzione: sulla foto angoli e distanze sono giusti solo se il telefono è parallelo alla carta.

import { bussolaSvg, lenteSvg } from './motore/bussola.js';
import { norm } from './motore/direzioni.js';
import { zoomPan } from './motore/zoompan.js';

const CY = 25; // centro della ghiera nel disegno della bussola
// la declinazione salvata dallo strumento «Declinazione magnetica» (se c'è)
const declSalvata = () => { try { return String(JSON.parse(localStorage.getItem('triangola.declinazione')).gradi ?? 0).replace('.', ','); } catch (e) { return '0'; } };
const tre = (g) => String(Math.round(norm(g)) % 360).padStart(3, '0');
const n1 = (v) => v.toLocaleString('it-IT', { maximumFractionDigits: 1 });
const n0 = (v) => Math.round(v).toLocaleString('it-IT');
const leggiNum = (el, base) => {
  const v = Number(String(el.value).replace(',', '.'));
  return Number.isFinite(v) ? v : base;
};

export function paginaBussola(main) {
  main.innerHTML = `<p><a href="#/" class="indietro">← Percorso</a></p>
    <h2>🧭 Bussola da carta</h2>
    <p class="hint">Per lavorare su una carta di carta vera: misurare e riportare azimut, misurare distanze, fare i conti con declinazione e scala. <a href="#/strumenti/bussola/guida">📖 Guida</a></p>
    <div class="schede strumenti centro"><button class="btn primario" data-modo="foto">📷 Con la fotocamera</button><button class="btn" data-modo="appoggiato">📱 Appoggiato</button></div>
    <div class="bc-modo"></div>
    <section class="scheda bc-conti"><h3>I conti</h3>
      <div class="row"><label>Declinazione <input id="decl" inputmode="decimal" value="${declSalvata()}" size="4">° (Est +, Ovest −)</label> <a class="hint" href="#/strumenti/declinazione">🧲 calcolala per il tuo posto</a></div>
      <div class="row"><label>Azimut sulla carta <input id="azCarta" inputmode="numeric" size="4" placeholder="120">°</label><span id="azBussola" class="bc-out"></span></div>
      <div class="row"><label>Azimut alla bussola <input id="azBus" inputmode="numeric" size="4" placeholder="116">°</label><span id="azCarta2" class="bc-out"></span></div>
      <div class="row"><label>Scala 1: <input id="scala" inputmode="numeric" value="25000" size="7"></label><label><input id="cm" inputmode="decimal" size="5" placeholder="3,5"> cm</label><span id="metri" class="bc-out"></span></div>
    </section>`;

  const $ = (s) => main.querySelector(s);
  const decl = () => leggiNum($('#decl'), 0);
  const scala = () => leggiNum($('#scala'), 25000) || 25000;
  // l'azimut alla bussola = azimut sulla carta − declinazione (Est positiva)
  const conti = () => {
    const a = $('#azCarta').value.trim(), b = $('#azBus').value.trim(), c = $('#cm').value.trim();
    $('#azBussola').innerHTML = a ? `→ bussola <b>${tre(Number(a) - decl())}°</b> · reciproco ${tre(Number(a) + 180)}°` : '';
    $('#azCarta2').innerHTML = b ? `→ carta <b>${tre(Number(b) + decl())}°</b> · reciproco ${tre(Number(b) + 180)}°` : '';
    $('#metri').innerHTML = c ? `= <b>${n0((leggiNum($('#cm'), 0) * scala()) / 100)} m</b> sul terreno` : '';
  };
  main.querySelectorAll('.bc-conti input').forEach((i) => i.addEventListener('input', () => { conti(); if (vista) vista.aggiorna(); }));

  let vista = null;
  const modo = (m) => {
    if (vista) vista.chiudi();
    main.querySelectorAll('[data-modo]').forEach((b) => b.classList.toggle('primario', b.dataset.modo === m));
    vista = (m === 'foto' ? modoFoto : modoAppoggiato)($('.bc-modo'), { decl, scala });
  };
  main.querySelectorAll('[data-modo]').forEach((b) => (b.onclick = () => modo(b.dataset.modo)));
  // quando si cambia pagina, la fotocamera e i sensori si spengono
  const spegni = () => { if (vista) vista.chiudi(); removeEventListener('hashchange', spegni); };
  addEventListener('hashchange', spegni);
  modo('foto');
  conti();
}

// ---------------------------------------------------------------- 1. fotocamera o foto
// I segni sono oggetti a sé: si toccano per sceglierli, si spostano trascinandoli, si cambiano trascinando i
// loro estremi e si cancellano uno per uno (anche dall'elenco sotto la carta).
//   nord      {a, b}        linea nord–sud della carta (a = sud, b = nord): l'ultima decide il nord
//   taratura  {a, b, cm}    distanza nota sulla carta: l'ultima decide i centimetri
//   ab        {a, b}        misura da A a B
//   riporta   {a, az}       linea da a nella direzione az (azimut sulla carta)
function modoFoto(el, { decl, scala }) {
  el.innerHTML = `<div class="row bc-sorgente">
      <button class="btn primario" id="cam">📷 Accendi la fotocamera</button>
      <label class="btn">🖼️ Usa una foto o un TIFF<input id="file" type="file" accept="image/*,.tif,.tiff" hidden></label>
      <button class="btn" id="fissa" hidden>📸 Fissa l'immagine</button>
    </div>
    <p class="hint">Tieni il telefono <b>parallelo alla carta</b>, non inclinato: se no angoli e distanze si deformano. Controllo: un quadrato del reticolo deve sembrare quadrato.</p>
    <div class="schede strumenti centro bc-modi"><button class="btn primario" data-m="guarda">👁️ Guarda</button><button class="btn" data-m="lavora">✏️ Lavora</button></div>
    <p class="hint bc-modo-aiuto"></p>
    <div class="bc-palco"><div class="bc-dentro"><video playsinline muted hidden></video><canvas hidden></canvas><svg class="bc-sopra"></svg></div></div>
    <div class="schede strumenti bc-attrezzi">
      <button class="btn" data-t="nord">🧭 Nord</button><button class="btn" data-t="taratura">📏 Taratura</button>
      <button class="btn" data-t="ab">📐 Da A a B</button><button class="btn" data-t="riporta">➡️ Riporta</button>
    </div>
    <div class="bc-chiedi"></div>
    <section class="bc-segni-box"><h4>Segni <button class="btn piccolo" id="vediSegni">🙈 Nascondi tutti</button> <button class="btn piccolo" id="pulisci">🧽 Cancella tutti</button></h4><div class="bc-segni"></div></section>
    <section class="bc-ghiera">
      <h4>Bussola <button class="btn piccolo" id="mostra">🙈 Nascondi</button> <button class="btn piccolo" id="qui">📍 Porta qui</button> <button class="btn piccolo" id="reset">↺ Rimetti a posto</button></h4>
      <div class="bc-ghiera-comandi"><div class="lente-box"></div>
        <div class="bussola-giro"><button class="btn" data-g="-10">⟲ 10°</button><button class="btn" data-g="-1">⟲ 1°</button><button class="btn" data-g="1">1° ⟳</button><button class="btn" data-g="10">10° ⟳</button></div>
        <div class="row centro"><button class="btn piccolo" data-s="-1">più piccola</button><button class="btn piccolo" data-s="1">più grande</button></div>
      </div>
    </section>
    <p class="bc-lettura" aria-live="polite"></p>`;
  const $ = (s) => el.querySelector(s);
  const palco = $('.bc-palco'), video = $('video'), tela = $('canvas'), sopra = $('.bc-sopra'), lettura = $('.bc-lettura'), chiedi = $('.bc-chiedi'), elenco = $('.bc-segni');
  // W, H: grandezza dell'immagine (in pixel dell'immagine): segni e bussola sono «appoggiati» sull'immagine,
  // quindi restano al loro posto a qualsiasi zoom
  let flusso = null, W = 1200, H = 900, zp = null, modo = 'guarda';
  const u = () => W / Math.max(1, palco.clientWidth * (zp ? zp.scala : 1)); // pixel d'immagine per pixel di schermo
  const BUS0 = () => ({ x: W / 2, y: H / 2, giro: 0, ghiera: 0, k: Math.min(W, H) / 260 });
  let bus = null, visibile = true;
  let segni = [], scelto = null, prossimo = 1, attrezzo = null, tocchi = [];
  let segniVisibili = true; // tutti i segni insieme; ogni segno ha anche il suo «nascosto»

  // il nord e la taratura vengono dall'ultimo segno del loro tipo
  const ultimo = (t) => [...segni].reverse().find((g) => g.tipo === t);
  const azSchermo = (a, b) => norm((Math.atan2(b.x - a.x, -(b.y - a.y)) * 180) / Math.PI);
  const nord = () => { const g = ultimo('nord'); return g ? azSchermo(g.a, g.b) : 0; };
  let geo = null; // GeoTIFF: {metriPerPixel, larghezza} dell'immagine originale
  const pxCm = () => {
    const g = ultimo('taratura');
    if (g) return Math.hypot(g.b.x - g.a.x, g.b.y - g.a.y) / g.cm;
    // pixel dello schermo per cm di carta = (schermo / immagine) ÷ (cm di carta per pixel dell'immagine)
    if (geo && W) return W / geo.larghezza / ((geo.metriPerPixel * 100) / scala());
    return null;
  };
  const lontano = (g) => { const r = ((g.az + nord()) * Math.PI) / 180, L = Math.hypot(W, H) * 2; return { x: g.a.x + Math.sin(r) * L, y: g.a.y - Math.cos(r) * L }; };

  const misure = () => {
    sopra.setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (!bus) bus = BUS0();
  };

  const descrivi = (g) => {
    if (g.tipo === 'nord') { const n = nord(); return `🧭 Nord della carta: girato di ${Math.round(azSchermo(g.a, g.b) > 180 ? azSchermo(g.a, g.b) - 360 : azSchermo(g.a, g.b))}° rispetto allo schermo${g === ultimo('nord') ? '' : ' (non usato: vale l\'ultimo)'}`; }
    if (g.tipo === 'taratura') return `📏 Taratura: ${n1(g.cm)} cm sulla carta${g === ultimo('taratura') ? '' : ' (non usata: vale l\'ultima)'}`;
    if (g.tipo === 'riporta') return `➡️ ${g.n} · linea a <b>${tre(g.az)}°</b> sulla carta (bussola ${tre(g.az - decl())}°)`;
    const az = norm(azSchermo(g.a, g.b) - nord()), c = pxCm() ? Math.hypot(g.b.x - g.a.x, g.b.y - g.a.y) / pxCm() : null;
    return `📐 ${g.n} · da A a B: <b>${tre(az)}°</b> sulla carta · <b>${tre(az - decl())}°</b> alla bussola · reciproco ${tre(az + 180)}°` +
      (c ? ` · ${n1(c)} cm = <b>${n0((c * scala()) / 100)} m</b>` : ' · (per la distanza: «Taratura»)');
  };

  const disegna = () => {
    if (!W) return;
    if (!bus) bus = BUS0();
    const U = u();
    let s = '';
    for (const g of segni) {
      if (!segniVisibili || g.nascosto) continue; // un segno nascosto non si vede e non si tocca, ma vale lo stesso
      const sel = g === scelto, b = g.tipo === 'riporta' ? lontano(g) : g.b;
      const colore = { nord: '#26241f', taratura: '#1f6fb3', ab: '#c62828', riporta: '#7b1fa2' }[g.tipo];
      s += `<g class="bc-segno" data-id="${g.id}">
        <line x1="${g.a.x}" y1="${g.a.y}" x2="${b.x}" y2="${b.y}" stroke="transparent" stroke-width="${22 * U}"/>
        <line x1="${g.a.x}" y1="${g.a.y}" x2="${b.x}" y2="${b.y}" stroke="${colore}" stroke-width="${(sel ? 5 : 3) * U}" ${g.tipo === 'nord' ? `stroke-dasharray="${9 * U} ${6 * U}"` : ''}/>`;
      const et = (p, t) => `<text x="${p.x}" y="${p.y - 10 * U}" font-size="${14 * U}" font-weight="700" fill="#fff" stroke="${colore}" stroke-width="${3 * U}" paint-order="stroke" text-anchor="middle">${t}</text>`;
      if (g.tipo === 'ab') s += et(g.a, `${g.n}A`) + et(b, `${g.n}B`);
      if (g.tipo === 'riporta') s += et(g.a, `${g.n}`);
      if (g.tipo === 'nord') s += et(g.b, 'N');
      if (sel) for (const [k, p] of g.tipo === 'riporta' ? [['a', g.a]] : [['a', g.a], ['b', g.b]])
        s += `<circle class="bc-estremo" data-k="${k}" cx="${p.x}" cy="${p.y}" r="${11 * U}" fill="#fff" fill-opacity=".6" stroke="${colore}" stroke-width="${3 * U}"/>`;
      s += `</g>`;
    }
    for (const t of tocchi) s += `<circle cx="${t.x}" cy="${t.y}" r="${6 * U}" fill="#c62828" stroke="#fff" stroke-width="${2 * U}"/>`;
    const N = nord(), conNord = !!ultimo('nord');
    // la freccia del nord sta nell'angolo di quello che si vede
    const vc = zp ? zp.centro() : { x: palco.clientWidth / 2, y: palco.clientHeight / 2 }, k0 = W / Math.max(1, palco.clientWidth);
    const nx = (vc.x + palco.clientWidth / 2 / (zp ? zp.scala : 1)) * k0 - 26 * U, ny = (vc.y - palco.clientHeight / 2 / (zp ? zp.scala : 1)) * k0 + 34 * U;
    s += `<g transform="translate(${nx} ${ny}) scale(${U}) rotate(${N})" pointer-events="none"><polygon points="0,-20 8,6 0,0 -8,6" fill="${conNord ? '#26241f' : '#9e9e9e'}" stroke="#fff" stroke-width="1.5"/><text y="22" font-size="14" font-weight="700" text-anchor="middle" fill="#fff" stroke="#26241f" stroke-width="3" paint-order="stroke">N</text></g>`;
    if (visibile) {
      const ago = norm(N + decl() - bus.giro);
      s += `<g class="bc-bussola" transform="translate(${bus.x} ${bus.y}) scale(${bus.k}) rotate(${bus.giro}) translate(0 ${-CY})" opacity=".85">
        <svg x="-72" y="-114" width="144" height="222" viewBox="-72 -114 144 222" overflow="visible">${bussolaSvg({ ago, ghiera: bus.ghiera, gradi: true }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>
        <g class="bc-maniglia"><circle cx="0" cy="118" r="14" fill="#c9581f" stroke="#fff" stroke-width="2"/><text x="0" y="123" font-size="16" font-weight="700" text-anchor="middle" fill="#fff">⟳</text></g></g>`;
    }
    sopra.innerHTML = s;
    $('.lente-box').innerHTML = lenteSvg(bus.ghiera);
    $('.bc-ghiera-comandi').hidden = !visibile;
    $('#mostra').textContent = visibile ? '🙈 Nascondi' : '👁️ Mostra';
    $('#vediSegni').textContent = segniVisibili ? '🙈 Nascondi tutti' : '👁️ Mostra tutti';
    // elenco dei segni
    elenco.innerHTML = segni.length
      ? segni.map((g) => `<div class="bc-riga ${g === scelto ? 'scelta' : ''}" data-id="${g.id}"><span class="${g.nascosto ? 'nascosto' : ''}">${descrivi(g)}</span><span class="bc-riga-tasti"><button class="btn piccolo" data-vedi="${g.id}" aria-label="${g.nascosto ? 'Mostra' : 'Nascondi'} questo segno" title="${g.nascosto ? 'Mostra' : 'Nascondi'}">${g.nascosto ? '👁️' : '🙈'}</button><button class="btn piccolo" data-via="${g.id}" aria-label="Cancella questo segno" title="Cancella">🗑️</button></span></div>`).join('')
      : '<p class="hint">Nessun segno. Usa gli attrezzi qui sopra; poi tocca un segno per sceglierlo, trascinalo per spostarlo, trascina i suoi pallini per cambiarlo.</p>';
    const meridiane = norm(bus.giro - bus.ghiera - N), scarto = Math.min(meridiane, 360 - meridiane);
    lettura.innerHTML = !visibile
      ? 'Bussola nascosta.'
      : `Ghiera: <b>${tre(bus.ghiera)}°</b> · reciproco ${tre(bus.ghiera + 180)}° · alla bussola ${tre(bus.ghiera - decl())}°<br>` +
        (!conNord
          ? '🧭 Prima segna il <b>nord della carta</b> («Nord»), oppure tieni la carta con il nord in alto.'
          : scarto <= 1
            ? '✓ <b>Meridiane parallele al nord della carta</b>: l\'azimut è quello all\'indice.'
            : `Linee meridiane storte di ${Math.round(scarto)}° rispetto al nord della carta: gira la ghiera.`);
  };

  // ---- l'immagine: fotocamera dal vivo, fissata, o una foto scelta
  const mostraTela = (sorgente, w, h) => {
    tela.width = w;
    tela.height = h;
    tela.getContext('2d').drawImage(sorgente, 0, 0, w, h);
    tela.hidden = false;
    video.hidden = true;
    palco.style.aspectRatio = `${w} / ${h}`;
    nuovaImmagine(w, h);
  };
  // un'immagine nuova: segni e bussola si cancellano (erano su un'altra carta)
  const nuovaImmagine = (w, h) => {
    W = w;
    H = h;
    segni = [];
    scelto = null;
    bus = null;
    requestAnimationFrame(() => { misure(); if (zp) zp.adatta(); disegna(); });
  };
  const fermaCamera = () => {
    if (flusso) flusso.getTracks().forEach((t) => t.stop());
    flusso = null;
    $('#fissa').hidden = true;
  };
  $('#cam').onclick = async () => {
    try {
      flusso = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      video.srcObject = flusso;
      await video.play();
      video.hidden = false;
      tela.hidden = true;
      palco.style.aspectRatio = `${video.videoWidth || 4} / ${video.videoHeight || 3}`;
      $('#fissa').hidden = false;
      nuovaImmagine(video.videoWidth || 1200, video.videoHeight || 900);
    } catch (e) {
      lettura.innerHTML = '📷 Non riesco ad accendere la fotocamera (permesso negato o fotocamera assente). Puoi usare «Usa una foto».';
    }
  };
  $('#fissa').onclick = () => {
    const w = video.videoWidth, h = video.videoHeight;
    tela.width = w;
    tela.height = h;
    tela.getContext('2d').drawImage(video, 0, 0, w, h);
    tela.hidden = false;
    video.hidden = true;
    fermaCamera();
    disegna();
  };
  $('#file').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    fermaCamera();
    geo = null;
    if (/\.tiff?$/i.test(file.name) || file.type === 'image/tiff') {
      lettura.innerHTML = '🗺️ Apro il TIFF…';
      try {
        const t = await leggiTiff(file);
        geo = t.metriPerPixel ? { metriPerPixel: t.metriPerPixel, larghezza: t.larghezza } : null;
        mostraTela(t.tela, t.tela.width, t.tela.height);
        chiedi.innerHTML = geo
          ? `🗺️ È un <b>GeoTIFF</b>: 1 pixel = ${n1(geo.metriPerPixel)} m. Le distanze sono già tarate (non serve «Taratura»); i centimetri sulla carta usano la scala scritta nei «Conti».`
          : `🗺️ TIFF aperto${t.ridotto ? ' (rimpicciolito per il telefono)' : ''}. Per le distanze usa «Taratura».`;
      } catch (err) {
        lettura.innerHTML = '🗺️ Non riesco ad aprire questo TIFF (forse è troppo grande o di un tipo che non conosco). Prova a convertirlo in JPG.';
      }
      return;
    }
    const img = new Image();
    img.onload = () => { mostraTela(img, img.naturalWidth, img.naturalHeight); URL.revokeObjectURL(img.src); };
    img.src = URL.createObjectURL(file);
  };

  // ---- attrezzi: creano i segni
  const scegliAttrezzo = (t) => {
    attrezzo = attrezzo === t ? null : t;
    if (attrezzo) cambiaModo('lavora');
    tocchi = [];
    scelto = null;
    el.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('primario', b.dataset.t === attrezzo));
    chiedi.innerHTML =
      {
        nord: '🧭 Tocca due punti su una linea nord–sud della carta (un meridiano o una riga verticale del reticolo): <b>prima quello a sud</b>, poi quello a nord.',
        taratura: '📏 Scrivi quanto è lunga sulla carta una distanza che vedi (es. 4 cm della scala grafica, o il lato di un quadrato del reticolo), poi tocca i suoi due estremi. <label><input id="cmNoti" inputmode="decimal" size="4" value="4"> cm</label>',
        ab: '📐 Tocca il punto <b>A</b> (dove sei), poi il punto <b>B</b> (dove vuoi andare).',
        riporta: '➡️ Scrivi l\'azimut sulla carta e tocca il punto da cui parte la linea. <label><input id="azRip" inputmode="numeric" size="4" placeholder="120">°</label>',
      }[attrezzo] || '';
    disegna();
  };
  el.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => scegliAttrezzo(b.dataset.t)));
  const nuovo = (g) => {
    g.id = `s${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
    if (g.tipo === 'ab' || g.tipo === 'riporta') g.n = prossimo++;
    segni.push(g);
    segniVisibili = true;
    scelto = g;
    attrezzo = null;
    tocchi = [];
    el.querySelectorAll('[data-t]').forEach((b) => b.classList.remove('primario'));
    chiedi.innerHTML = '';
  };
  const tocca = (p) => {
    tocchi.push(p);
    if (attrezzo === 'nord' && tocchi.length === 2) nuovo({ tipo: 'nord', a: tocchi[0], b: tocchi[1] });
    else if (attrezzo === 'taratura' && tocchi.length === 2) {
      const cm = leggiNum(el.querySelector('#cmNoti') || { value: '' }, 0);
      if (cm > 0) nuovo({ tipo: 'taratura', a: tocchi[0], b: tocchi[1], cm });
      else { tocchi = []; chiedi.querySelector('#cmNoti')?.focus(); }
    } else if (attrezzo === 'ab' && tocchi.length === 2) nuovo({ tipo: 'ab', a: tocchi[0], b: tocchi[1] });
    else if (attrezzo === 'riporta') {
      const az = leggiNum(el.querySelector('#azRip') || { value: '' }, NaN);
      if (Number.isFinite(az)) nuovo({ tipo: 'riporta', a: p, az: norm(az) });
      else { tocchi = []; chiedi.querySelector('#azRip')?.focus(); }
    }
    disegna();
  };

  // ---- segni: scegliere, spostare, cambiare gli estremi, cancellare
  const via = (id) => { segni = segni.filter((g) => g.id !== id); if (scelto && scelto.id === id) scelto = null; disegna(); };
  elenco.addEventListener('click', (e) => {
    const b = e.target.closest('[data-via]');
    if (b) return via(b.dataset.via);
    const v = e.target.closest('[data-vedi]');
    if (v) {
      const g = segni.find((x) => x.id === v.dataset.vedi);
      g.nascosto = !g.nascosto;
      if (g.nascosto && scelto === g) scelto = null;
      if (!g.nascosto) segniVisibili = true;
      return disegna();
    }
    const r = e.target.closest('.bc-riga');
    if (r) { scelto = segni.find((g) => g.id === r.dataset.id) || null; disegna(); }
  });
  $('#vediSegni').onclick = () => {
    segniVisibili = !segniVisibili;
    if (segniVisibili) segni.forEach((g) => (g.nascosto = false)); // «Mostra tutti» riaccende anche quelli spenti uno per uno
    else scelto = null;
    disegna();
  };
  $('#pulisci').onclick = () => { if (!segni.length || confirm('Cancello tutti i segni?')) { segni = []; scelto = null; disegna(); } };

  // ---- bussola: mostra/nascondi, rimetti a posto
  $('#mostra').onclick = () => { visibile = !visibile; disegna(); };
  $('#reset').onclick = () => { bus = BUS0(); visibile = true; disegna(); };
  $('#qui').onclick = () => {
    const c = zp.centro(), k0 = W / Math.max(1, palco.clientWidth);
    bus.x = c.x * k0;
    bus.y = c.y * k0;
    visibile = true;
    disegna();
  };

  // ---- modi: «Guarda» (un dito sposta la carta) e «Lavora» (un dito sposta bussola e segni, tocca i punti)
  const cambiaModo = (m) => {
    modo = m;
    el.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('primario', b.dataset.m === m));
    palco.classList.toggle('lavora', m === 'lavora');
    sopra.style.pointerEvents = m === 'lavora' ? 'auto' : 'none';
    $('.bc-modo-aiuto').innerHTML = m === 'lavora'
      ? '✏️ <b>Lavora</b>: con un dito sposti e giri la bussola, scegli e sposti i segni, tocchi i punti. Con due dita ingrandisci e sposti la carta.'
      : '👁️ <b>Guarda</b>: con un dito sposti la carta, con due dita (o doppio tocco) ingrandisci. Bussola e segni non si toccano.';
    if (m === 'guarda') { attrezzo = null; tocchi = []; el.querySelectorAll('[data-t]').forEach((b) => b.classList.remove('primario')); chiedi.innerHTML = ''; disegna(); }
  };
  el.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => cambiaModo(b.dataset.m)));
  zp = zoomPan(palco, $('.bc-dentro'), {
    // in «Lavora» un dito su bussola o segni, o con un attrezzo acceso, è per lavorare; se no sposta la carta
    lasciaUnDito: (e) => modo === 'lavora' && (!!attrezzo || !!e.target.closest('.bc-bussola, .bc-segno')),
    onCambia: () => disegna(),
  });
  cambiaModo('guarda');

  // ---- gesti sul palco
  const punto = (e) => { const pt = sopra.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(sopra.getScreenCTM().inverse()); return { x: q.x, y: q.y }; }; // un oggetto semplice: si copia con {...p}
  let presa = null;
  sopra.addEventListener('pointerdown', (e) => {
    const p = punto(e), seg = e.target.closest('.bc-segno'), est = e.target.closest('.bc-estremo');
    if (attrezzo) presa = { tipo: 'tocco', p };
    else if (est && seg) presa = { tipo: 'estremo', g: segni.find((g) => g.id === seg.dataset.id), k: est.dataset.k };
    else if (e.target.closest('.bc-maniglia')) presa = { tipo: 'giro' };
    else if (seg) {
      scelto = segni.find((g) => g.id === seg.dataset.id);
      presa = { tipo: 'segno', g: scelto, da: p, a0: { ...scelto.a }, b0: scelto.b && { ...scelto.b } };
      disegna();
    } else if (e.target.closest('.bc-bussola')) presa = { tipo: 'sposta', dx: p.x - bus.x, dy: p.y - bus.y };
    else { scelto = null; disegna(); return; }
    sopra.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  sopra.addEventListener('pointermove', (e) => {
    if (zp.pizzico) presa = null; // due dita: è uno zoom, non un lavoro
    if (!presa) return;
    const p = punto(e);
    if (presa.tipo === 'sposta') { bus.x = p.x - presa.dx; bus.y = p.y - presa.dy; }
    else if (presa.tipo === 'giro') bus.giro = norm(azSchermo({ x: bus.x, y: bus.y }, p) + 180); // la maniglia sta dietro
    else if (presa.tipo === 'estremo') presa.g[presa.k] = p;
    else if (presa.tipo === 'segno') {
      const dx = p.x - presa.da.x, dy = p.y - presa.da.y;
      presa.g.a = { x: presa.a0.x + dx, y: presa.a0.y + dy };
      if (presa.b0) presa.g.b = { x: presa.b0.x + dx, y: presa.b0.y + dy };
    } else return;
    disegna();
  });
  sopra.addEventListener('pointerup', (e) => {
    if (presa && presa.tipo === 'tocco' && !zp.pizzico && Math.hypot(punto(e).x - presa.p.x, punto(e).y - presa.p.y) < 10 * u()) tocca(presa.p);
    presa = null;
  });
  sopra.addEventListener('pointercancel', () => (presa = null));
  el.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => { bus.ghiera = norm(bus.ghiera + Number(b.dataset.g)); disegna(); }));
  el.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => { bus.k = Math.max(0.4, Math.min(4, bus.k * (b.dataset.s > 0 ? 1.2 : 1 / 1.2))); disegna(); }));
  const ridimensiona = () => { misure(); disegna(); };
  addEventListener('resize', ridimensiona);
  requestAnimationFrame(() => { misure(); disegna(); });

  return { aggiorna: disegna, chiudi: () => { fermaCamera(); removeEventListener('resize', ridimensiona); } };
}

// ---------------------------------------------------------------- 2. appoggiato (sensore di rotazione)
function modoAppoggiato(el, { decl }) {
  el.innerHTML = `<div class="scheda bc-appoggiato">
      <ol>
        <li>Appoggia il <b>lato lungo</b> del telefono su una linea nord–sud della carta (un meridiano o una riga verticale del reticolo), con la parte alta del telefono verso <b>nord</b>. Tieni il telefono piatto.</li>
        <li>Tocca <b>«Questo è il nord»</b>.</li>
        <li>Ora appoggia lo stesso lato sulla linea da A a B, con la parte alta verso <b>B</b>, senza alzare il telefono dalla carta: leggi l'azimut.</li>
      </ol>
      <p class="centro"><button class="btn primario" id="nordQui">Questo è il nord</button></p>
      <p class="bc-grande centro" aria-live="polite">—</p>
      <p class="bc-lettura centro"></p>
      <p class="hint">Il telefono misura di quanto lo giri con il sensore di rotazione, non con la bussola del telefono. Muovilo piano: l'errore è di qualche grado.</p>
    </div>`;
  const grande = el.querySelector('.bc-grande'), lettura = el.querySelector('.bc-lettura');
  let zero = null, ultimo = null;
  const su = (e) => {
    if (e.alpha == null) return;
    ultimo = e.alpha;
    if (zero == null) return;
    // alpha cresce girando il telefono in senso antiorario: l'azimut cresce in senso orario
    const az = norm(zero - e.alpha);
    grande.textContent = `${tre(az)}°`;
    lettura.innerHTML = `Alla bussola <b>${tre(az - decl())}°</b> · reciproco ${tre(az + 180)}°`;
  };
  // Su Android il sensore si ascolta subito; su iPhone serve il permesso, chiesto al primo tocco
  const chiedePermesso = window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function';
  let ascolto = false;
  const ascolta = () => { if (!ascolto) { addEventListener('deviceorientation', su); ascolto = true; } };
  if (!chiedePermesso) ascolta();
  el.querySelector('#nordQui').onclick = async () => {
    if (chiedePermesso && !ascolto) {
      try {
        if ((await DeviceOrientationEvent.requestPermission()) !== 'granted') throw new Error('no');
        ascolta();
        await new Promise((r) => setTimeout(r, 300));
      } catch (e) {
        lettura.innerHTML = 'Senza il permesso per il sensore di rotazione questo modo non funziona.';
        return;
      }
    }
    if (ultimo == null) {
      lettura.innerHTML = 'Il sensore di rotazione non risponde (sui computer di solito non c\'è). Usa il modo con la fotocamera.';
      return;
    }
    zero = ultimo;
    grande.textContent = '000°';
    lettura.innerHTML = 'Nord segnato. Ora appoggia il lato sulla linea da A a B.';
  };
  return { aggiorna: () => {}, chiudi: () => { removeEventListener('deviceorientation', su); ascolto = false; } };
}

// La guida scritta (#/strumenti/bussola/guida)
export async function paginaGuidaBussola(main) {
  main.innerHTML = `<p><a href="#/strumenti/bussola" class="indietro">← Bussola da carta</a></p><article class="teoria-testo">Carico la guida…</article>`;
  try {
    const r = await fetch('guide/bussola-da-carta.html');
    if (!r.ok) throw new Error();
    main.querySelector('article').innerHTML = await r.text();
  } catch (e) {
    main.querySelector('article').innerHTML = '<p>Non riesco a caricare la guida. Controlla la connessione.</p>';
  }
}

// ---------------------------------------------------------------- TIFF (e GeoTIFF)
// I browser (tranne Safari) non mostrano i TIFF: li legge una piccola libreria (js/vendor/UTIF.js, licenza MIT),
// caricata solo la prima volta che si apre un TIFF. Se è un GeoTIFF in metri, si leggono anche i metri per pixel.
const script = (src) =>
  new Promise((ok, no) => {
    if (document.querySelector(`script[src="${src}"]`)) return ok();
    const s = document.createElement('script');
    s.src = src;
    s.onload = ok;
    s.onerror = no;
    document.head.append(s);
  });

async function leggiTiff(file) {
  if (!window.UTIF) {
    await script('js/vendor/pako_inflate.min.js');
    await script('js/vendor/UTIF.js');
  }
  const buf = await file.arrayBuffer();
  const ifds = UTIF.decode(buf);
  // l'immagine più grande del file (i TIFF possono avere anche le miniature)
  const ifd = ifds.reduce((a, b) => ((b.width || 0) * (b.height || 0) > (a.width || 0) * (a.height || 0) ? b : a));
  UTIF.decodeImage(buf, ifd, ifds);
  const w = ifd.width, h = ifd.height, rgba = UTIF.toRGBA8(ifd);
  const piena = document.createElement('canvas');
  piena.width = w;
  piena.height = h;
  piena.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(rgba.buffer, rgba.byteOffset, w * h * 4), w, h), 0, 0);
  // i telefoni non reggono immagini enormi: al massimo 4096 pixel per lato
  const k = Math.min(1, 4096 / Math.max(w, h));
  let tela = piena;
  if (k < 1) {
    tela = document.createElement('canvas');
    tela.width = Math.round(w * k);
    tela.height = Math.round(h * k);
    tela.getContext('2d').drawImage(piena, 0, 0, tela.width, tela.height);
  }
  // GeoTIFF: ModelPixelScale (33550) = grandezza del pixel; GeoKeyDirectory (34735): 1024 = 1 → coordinate proiettate,
  // 3076 = unità lineare (9001 = metri)
  let metriPerPixel = null;
  const scala = ifd.t33550, chiavi = ifd.t34735;
  if (scala && chiavi) {
    const k2v = {};
    for (let i = 4; i + 3 < chiavi.length; i += 4) k2v[chiavi[i]] = chiavi[i + 3];
    const proiettate = k2v[1024] === 1, metri = k2v[3076] === undefined || k2v[3076] === 9001;
    if (proiettate && metri && scala[0] > 0) metriPerPixel = scala[0];
  }
  return { tela, larghezza: w, metriPerPixel, ridotto: k < 1 };
}
