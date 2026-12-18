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

const CY = 25; // centro della ghiera nel disegno della bussola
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
    <p class="hint">Per lavorare su una carta di carta vera: misurare e riportare azimut, misurare distanze, fare i conti con declinazione e scala.</p>
    <div class="schede strumenti centro"><button class="btn primario" data-modo="foto">📷 Con la fotocamera</button><button class="btn" data-modo="appoggiato">📱 Appoggiato</button></div>
    <div class="bc-modo"></div>
    <section class="scheda bc-conti"><h3>I conti</h3>
      <div class="row"><label>Declinazione <input id="decl" inputmode="decimal" value="0" size="4">° (Est +, Ovest −)</label></div>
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
function modoFoto(el, { decl, scala }) {
  el.innerHTML = `<div class="row bc-sorgente">
      <button class="btn primario" id="cam">📷 Accendi la fotocamera</button>
      <label class="btn">🖼️ Usa una foto<input id="file" type="file" accept="image/*" hidden></label>
      <button class="btn" id="fissa" hidden>📸 Fissa l'immagine</button>
    </div>
    <p class="hint">Tieni il telefono <b>parallelo alla carta</b>, non inclinato: se no angoli e distanze si deformano. Controllo: un quadrato del reticolo deve sembrare quadrato.</p>
    <div class="bc-palco"><video playsinline muted hidden></video><canvas hidden></canvas><svg class="bc-sopra"></svg></div>
    <div class="schede strumenti bc-attrezzi">
      <button class="btn" data-t="nord">🧭 Nord</button><button class="btn" data-t="taratura">📏 Taratura</button>
      <button class="btn" data-t="ab">📐 Da A a B</button><button class="btn" data-t="riporta">➡️ Riporta</button><button class="btn" data-t="pulisci">🧽 Pulisci</button>
    </div>
    <div class="bc-chiedi"></div>
    <div class="bc-ghiera"><div class="lente-box"></div>
      <div class="bussola-giro"><button class="btn" data-g="-10">⟲ 10°</button><button class="btn" data-g="-1">⟲ 1°</button><button class="btn" data-g="1">1° ⟳</button><button class="btn" data-g="10">10° ⟳</button></div>
      <div class="row centro"><button class="btn piccolo" data-s="-1">bussola più piccola</button><button class="btn piccolo" data-s="1">più grande</button></div>
    </div>
    <p class="bc-lettura" aria-live="polite"></p>`;
  const $ = (s) => el.querySelector(s);
  const palco = $('.bc-palco'), video = $('video'), tela = $('canvas'), sopra = $('.bc-sopra'), lettura = $('.bc-lettura'), chiedi = $('.bc-chiedi');
  let flusso = null, W = 0, H = 0;
  // stato: nord della carta (gradi rispetto all'alto dello schermo), pixel per cm, bussola, tocchi
  let nord = 0, nordFissato = false, pxCm = null;
  let bus = { x: 0, y: 0, giro: 0, ghiera: 0, k: 1 }, tocchi = [], attrezzo = null, segni = [], azRiporta = null;

  const misure = () => {
    const r = palco.getBoundingClientRect();
    W = r.width;
    H = r.height;
    sopra.setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (!bus.x) bus = { ...bus, x: W / 2, y: H / 2, k: Math.min(W, H) / 260 };
  };
  const azimutSchermo = (a, b) => norm((Math.atan2(b.x - a.x, -(b.y - a.y)) * 180) / Math.PI);
  const cm = (a, b) => (pxCm ? Math.hypot(b.x - a.x, b.y - a.y) / pxCm : null);

  const disegna = () => {
    if (!W) return;
    let s = '';
    for (const g of segni) {
      if (g.linea) s += `<line x1="${g.linea[0].x}" y1="${g.linea[0].y}" x2="${g.linea[1].x}" y2="${g.linea[1].y}" stroke="${g.colore || '#c62828'}" stroke-width="3" stroke-dasharray="${g.tratteggio ? '9 6' : ''}"/>`;
      if (g.testo) s += `<text x="${g.x}" y="${g.y}" font-size="15" font-weight="700" fill="#fff" stroke="#26241f" stroke-width="3" paint-order="stroke" text-anchor="middle">${g.testo}</text>`;
    }
    for (const t of tocchi) s += `<circle cx="${t.x}" cy="${t.y}" r="6" fill="#c62828" stroke="#fff" stroke-width="2"/>`;
    // la freccia del nord della carta
    s += `<g transform="translate(${W - 26} 34) rotate(${nord})"><polygon points="0,-20 8,6 0,0 -8,6" fill="${nordFissato ? '#26241f' : '#9e9e9e'}" stroke="#fff" stroke-width="1.5"/><text y="22" font-size="14" font-weight="700" text-anchor="middle" fill="#fff" stroke="#26241f" stroke-width="3" paint-order="stroke">N</text></g>`;
    // la bussola trasparente; l'ago indica il nord magnetico della carta
    const ago = norm(nord + decl() - bus.giro);
    s += `<g class="bc-bussola" transform="translate(${bus.x} ${bus.y}) scale(${bus.k}) rotate(${bus.giro}) translate(0 ${-CY})" opacity=".85">
        <svg x="-72" y="-114" width="144" height="222" viewBox="-72 -114 144 222" overflow="visible">${bussolaSvg({ ago, ghiera: bus.ghiera, gradi: true }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>
        <g class="bc-maniglia"><circle cx="0" cy="118" r="14" fill="#c9581f" stroke="#fff" stroke-width="2"/><text x="0" y="123" font-size="16" font-weight="700" text-anchor="middle" fill="#fff">⟳</text></g></g>`;
    sopra.innerHTML = s;
    $('.lente-box').innerHTML = lenteSvg(bus.ghiera);
    const meridiane = norm(bus.giro - bus.ghiera - nord), scarto = Math.min(meridiane, 360 - meridiane);
    lettura.innerHTML =
      `Ghiera: <b>${tre(bus.ghiera)}°</b> · reciproco ${tre(bus.ghiera + 180)}° · alla bussola ${tre(bus.ghiera - decl())}°<br>` +
      (!nordFissato
        ? '🧭 Prima segna il <b>nord della carta</b> (pulsante «Nord»), oppure tieni la carta con il nord in alto.'
        : scarto <= 1
          ? `✓ <b>Meridiane parallele al nord della carta</b>: l'azimut è quello all'indice.`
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
    requestAnimationFrame(() => { misure(); disegna(); });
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
      requestAnimationFrame(() => { misure(); disegna(); });
    } catch (e) {
      lettura.innerHTML = '📷 Non riesco ad accendere la fotocamera (permesso negato o fotocamera assente). Puoi usare «Usa una foto».';
    }
  };
  $('#fissa').onclick = () => { mostraTela(video, video.videoWidth, video.videoHeight); fermaCamera(); };
  $('#file').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    fermaCamera();
    const img = new Image();
    img.onload = () => { mostraTela(img, img.naturalWidth, img.naturalHeight); URL.revokeObjectURL(img.src); };
    img.src = URL.createObjectURL(file);
  };

  // ---- attrezzi a tocchi
  const scegli = (t) => {
    attrezzo = t;
    tocchi = [];
    el.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('primario', b.dataset.t === t));
    chiedi.innerHTML =
      {
        nord: '🧭 Tocca due punti su una linea nord–sud della carta (un meridiano o una riga verticale del reticolo): <b>prima quello a sud</b>, poi quello a nord.',
        taratura: `📏 Scrivi quanto è lunga sulla carta una distanza che vedi (es. 4 cm della scala grafica, o il lato di un quadrato del reticolo), poi tocca i suoi due estremi. <label><input id="cmNoti" inputmode="decimal" size="4" value="4"> cm</label>`,
        ab: '📐 Tocca il punto <b>A</b> (dove sei), poi il punto <b>B</b> (dove vuoi andare).',
        riporta: `➡️ Scrivi l'azimut sulla carta e tocca il punto da cui parte la linea. <label><input id="azRip" inputmode="numeric" size="4" placeholder="120">°</label>`,
      }[t] || '';
    disegna();
  };
  el.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => {
    if (b.dataset.t === 'pulisci') { segni = []; tocchi = []; attrezzo = null; chiedi.innerHTML = ''; el.querySelectorAll('[data-t]').forEach((x) => x.classList.remove('primario')); disegna(); }
    else scegli(b.dataset.t);
  }));
  const tocca = (p) => {
    tocchi.push(p);
    if (attrezzo === 'nord' && tocchi.length === 2) {
      nord = azimutSchermo(tocchi[0], tocchi[1]);
      nordFissato = true;
      segni.push({ linea: [tocchi[0], tocchi[1]], colore: '#26241f', tratteggio: true });
      chiedi.innerHTML = `🧭 Fatto: il nord della carta è girato di ${Math.round(nord > 180 ? nord - 360 : nord)}° rispetto all'alto dello schermo.`;
      tocchi = [];
      attrezzo = null;
    } else if (attrezzo === 'taratura' && tocchi.length === 2) {
      const noti = leggiNum(el.querySelector('#cmNoti') || { value: '' }, 0);
      if (noti > 0) {
        pxCm = Math.hypot(tocchi[1].x - tocchi[0].x, tocchi[1].y - tocchi[0].y) / noti;
        segni.push({ linea: [tocchi[0], tocchi[1]], colore: '#1f6fb3' });
        chiedi.innerHTML = `📏 Fatto: ${n1(noti)} cm sulla carta. Ora le distanze si misurano con «Da A a B».`;
      } else chiedi.innerHTML = '📏 Scrivi prima quanti cm sono, poi tocca di nuovo i due estremi.';
      tocchi = [];
      attrezzo = null;
    } else if (attrezzo === 'ab' && tocchi.length === 2) {
      const [a, b] = tocchi, az = norm(azimutSchermo(a, b) - nord), c = cm(a, b);
      segni.push({ linea: [a, b] }, { x: a.x, y: a.y - 10, testo: 'A' }, { x: b.x, y: b.y - 10, testo: 'B' });
      chiedi.innerHTML =
        `📐 Da A a B: azimut sulla carta <b>${tre(az)}°</b> · alla bussola <b>${tre(az - decl())}°</b> · reciproco ${tre(az + 180)}°` +
        (c ? `<br>Distanza: <b>${n1(c)} cm</b> sulla carta = <b>${n0((c * scala()) / 100)} m</b> sul terreno (1:${n0(scala())}).` : '<br>Per la distanza fai prima la «Taratura».') +
        (nordFissato ? '' : '<br><span class="hint">Il nord della carta non è segnato: ho preso l\'alto dello schermo come nord.</span>');
      tocchi = [];
      attrezzo = null;
    } else if (attrezzo === 'riporta') {
      const az = leggiNum(el.querySelector('#azRip') || { value: '' }, NaN);
      if (!Number.isFinite(az)) { chiedi.querySelector('#azRip')?.focus(); tocchi = []; return disegna(); }
      const g = ((az + nord) * Math.PI) / 180, L = Math.hypot(W, H);
      segni.push({ linea: [p, { x: p.x + Math.sin(g) * L, y: p.y - Math.cos(g) * L }] });
      tocchi = [];
    }
    disegna();
  };

  // ---- gesti: bussola (sposta, gira con la maniglia), tocchi degli attrezzi
  const punto = (e) => { const r = sopra.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  let presa = null;
  sopra.addEventListener('pointerdown', (e) => {
    const p = punto(e);
    if (e.target.closest('.bc-maniglia')) presa = { tipo: 'giro' };
    else if (e.target.closest('.bc-bussola') && !attrezzo) presa = { tipo: 'sposta', dx: p.x - bus.x, dy: p.y - bus.y };
    else { presa = { tipo: 'tocco', p }; }
    sopra.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  sopra.addEventListener('pointermove', (e) => {
    if (!presa) return;
    const p = punto(e);
    if (presa.tipo === 'sposta') { bus.x = p.x - presa.dx; bus.y = p.y - presa.dy; }
    else if (presa.tipo === 'giro') bus.giro = norm(azimutSchermo({ x: bus.x, y: bus.y }, p) + 180); // la maniglia sta dietro
    else return;
    disegna();
  });
  sopra.addEventListener('pointerup', () => {
    if (presa && presa.tipo === 'tocco' && attrezzo) tocca(presa.p);
    presa = null;
  });
  sopra.addEventListener('pointercancel', () => (presa = null));
  el.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => { bus.ghiera = norm(bus.ghiera + Number(b.dataset.g)); disegna(); }));
  el.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => { bus.k = Math.max(0.4, Math.min(4, bus.k * (b.dataset.s > 0 ? 1.2 : 1 / 1.2))); disegna(); }));
  const ridimensiona = () => { const vx = bus.x / (W || 1), vy = bus.y / (H || 1); misure(); bus.x = vx * W; bus.y = vy * H; disegna(); };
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
