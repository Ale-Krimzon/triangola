// Strumento «Bussola da carta» (#/strumenti/bussola): una bussola da orientamento appoggiata su un foglio,
// per fare con le dita le operazioni sulla carta, come con una bussola vera di plastica trasparente.
//   - si sposta trascinandola, si gira con la maniglia ⟳ in fondo alla basetta;
//   - la ghiera si gira con i pulsanti (1° e 10°) e si legge con la lente;
//   - le linee meridiane si allineano al nord della carta: quando sono parallele compare ✓;
//   - il righello è in centimetri e, con la scala scelta, dice anche i metri sul terreno;
//   - si possono tracciare delle linee a matita (da un punto a un altro) e cancellarle.
// Il foglio può essere un foglio a quadretti (1 cm) o una carta vera della sezione 20, se ce n'è una sul telefono.
// Non è una bussola vera: l'ago indica il nord magnetico della carta (con la declinazione scelta), non quello del telefono.

import { bussolaSvg, lenteSvg } from './motore/bussola.js';
import { norm } from './motore/direzioni.js';
import { CARTE } from './carte.js';
import { preparaCarta } from './motore/cartareale.js';

const MM = 2; // unità del disegno per millimetro (la bussola è disegnata con 1 unità = 0,5 mm)
const CY = 25; // centro della ghiera nel disegno della bussola
const tre = (g) => String(Math.round(norm(g)) % 360).padStart(3, '0');
const f = (v) => Math.round(v * 10) / 10;

export function paginaBussola(main) {
  main.innerHTML = `<p><a href="#/" class="indietro">← Percorso</a></p>
    <h2>🧭 Bussola da carta</h2>
    <p class="hint">Trascina la bussola sul foglio, girala con la maniglia ⟳, gira la ghiera con i pulsanti. Allinea le linee meridiane al nord della carta e leggi l'azimut all'indice.</p>
    <div class="row bc-opzioni">
      <label>Foglio <select id="foglio"><option value="">Quadretti (1 cm)</option>${CARTE.map((c) => `<option value="${c.id}">🗺️ ${c.nome}</option>`).join('')}</select></label>
      <label>Scala 1: <input id="scala" type="number" value="25000" step="1000" min="1000" style="width:7em"></label>
      <label>Declinazione <input id="decl" type="number" value="0" step="1" style="width:4em">° E</label>
    </div>
    <div class="bc-foglio-box"></div>
    <div class="bc-comandi">
      <div class="lente-box"></div>
      <div class="bussola-giro">
        <button class="btn" data-g="-10">⟲ 10°</button><button class="btn" data-g="-1">⟲ 1°</button>
        <button class="btn" data-g="1">1° ⟳</button><button class="btn" data-g="10">10° ⟳</button>
      </div>
      <p class="bc-lettura" aria-live="polite"></p>
      <div class="row"><button class="btn" id="matita">✏️ Linea</button><button class="btn" id="gomma">🧽 Cancella le linee</button></div>
    </div>`;

  const box = main.querySelector('.bc-foglio-box'), lettura = main.querySelector('.bc-lettura');
  // stato: foglio (in mm), posizione e giro della bussola, ghiera, linee
  let foglio = { w: 200, h: 200, img: null, nord: 0 };
  let pos = { x: 100, y: 110 }, giro = 0, ghiera = 0, linee = [], matita = false, primo = null;

  const disegna = () => {
    const W = foglio.w * MM, H = foglio.h * MM;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="bc-foglio" role="img" aria-label="Foglio con la bussola">`;
    if (foglio.img) s += `<image href="${foglio.img}" width="${W}" height="${H}"/>`;
    else {
      s += `<rect width="${W}" height="${H}" fill="#fffdf6"/>`;
      for (let x = 0; x <= W; x += 10 * MM) s += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#bcd3e6" stroke-width="${x % (50 * MM) ? 1 : 2}"/>`;
      for (let y = 0; y <= H; y += 10 * MM) s += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#bcd3e6" stroke-width="${y % (50 * MM) ? 1 : 2}"/>`;
    }
    // il nord della carta
    s += `<g transform="translate(${W - 30} 40) rotate(${foglio.nord})"><polygon points="0,-24 9,6 0,0 -9,6" fill="#26241f"/><text y="24" font-size="18" font-weight="700" text-anchor="middle">N</text></g>`;
    for (const [a, b] of linee) s += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#555" stroke-width="2.5" stroke-linecap="round"/>`;
    if (primo) s += `<circle cx="${primo.x}" cy="${primo.y}" r="5" fill="#555"/>`;
    // la bussola, con il centro della ghiera in pos; l'ago indica il nord magnetico della carta
    const decl = Number(main.querySelector('#decl').value) || 0;
    const ago = norm(foglio.nord + decl - giro);
    s += `<g class="bc-bussola" transform="translate(${pos.x} ${pos.y - CY}) rotate(${giro} 0 ${CY})" opacity=".92">
        <svg x="-72" y="-114" width="144" height="222" viewBox="-72 -114 144 222" overflow="visible">${bussolaSvg({ ago, ghiera, gradi: true }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>
        ${righelloCm()}
        <g class="bc-maniglia"><circle cx="0" cy="118" r="13" fill="#c9581f" stroke="#fff" stroke-width="2"/><text x="0" y="123" font-size="15" font-weight="700" text-anchor="middle" fill="#fff">⟳</text></g>
      </g>`;
    box.innerHTML = s + `</svg>`;
    main.querySelector('.lente-box').innerHTML = lenteSvg(ghiera);
    leggi();
  };

  // righello in centimetri sul bordo destro della basetta (lungo 10 cm)
  const righelloCm = () => {
    let s = '';
    for (let mm = 0; mm <= 100; mm++) {
      const y = 96 - mm * MM, L = mm % 10 === 0 ? 9 : mm % 5 === 0 ? 6 : 3.5;
      s += `<line x1="62" y1="${y}" x2="${62 - L}" y2="${y}" stroke="#26241f" stroke-width="${mm % 10 ? 0.5 : 0.9}"/>`;
      if (mm % 10 === 0 && mm) s += `<text x="${50}" y="${y + 2.5}" font-size="6.5" text-anchor="end" fill="#26241f">${mm / 10}</text>`;
    }
    return s;
  };

  const leggi = () => {
    const scala = Number(main.querySelector('#scala').value) || 25000;
    const meridiane = norm(giro - ghiera - foglio.nord); // 0 = parallele al nord della carta
    const scarto = Math.min(meridiane, 360 - meridiane);
    const ok = scarto <= 1;
    const dir = norm(giro - foglio.nord);
    lettura.innerHTML =
      `Ghiera all'indice: <b>${tre(ghiera)}°</b> · reciproco ${tre(ghiera + 180)}°<br>` +
      (ok
        ? `✓ <b>Meridiane allineate</b> al nord della carta: la freccia di direzione punta a <b>${tre(dir)}°</b> sulla carta.`
        : `Meridiane girate di ${Math.round(scarto)}° rispetto al nord della carta: gira la ghiera finché sono parallele.`) +
      `<br>Righello: 1 cm = <b>${(scala / 100).toLocaleString('it-IT')} m</b> sul terreno (1:${scala.toLocaleString('it-IT')}).`;
  };

  // ---- gesti: trascinare, girare con la maniglia, tracciare linee
  const puntoFoglio = (e) => {
    const svg = box.querySelector('svg'), pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };
  let presa = null;
  box.addEventListener('pointerdown', (e) => {
    const p = puntoFoglio(e);
    if (e.target.closest('.bc-maniglia')) presa = { tipo: 'giro' };
    else if (e.target.closest('.bc-bussola') && !matita) presa = { tipo: 'sposta', dx: p.x - pos.x, dy: p.y - pos.y };
    else if (matita) {
      if (!primo) primo = { x: p.x, y: p.y };
      else {
        linee.push([primo, { x: p.x, y: p.y }]);
        primo = null;
      }
      disegna();
      return;
    } else return;
    box.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  box.addEventListener('pointermove', (e) => {
    if (!presa) return;
    const p = puntoFoglio(e);
    if (presa.tipo === 'sposta') pos = { x: p.x - presa.dx, y: p.y - presa.dy };
    else giro = norm((Math.atan2(p.x - pos.x, -(p.y - pos.y)) * 180) / Math.PI + 180); // la maniglia è dietro
    disegna();
  });
  const lascia = () => (presa = null);
  box.addEventListener('pointerup', lascia);
  box.addEventListener('pointercancel', lascia);

  main.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => { ghiera = norm(ghiera + Number(b.dataset.g)); disegna(); }));
  main.querySelector('#matita').onclick = (e) => { matita = !matita; primo = null; e.target.classList.toggle('primario', matita); disegna(); };
  main.querySelector('#gomma').onclick = () => { linee = []; primo = null; disegna(); };
  main.querySelector('#decl').oninput = disegna;
  main.querySelector('#scala').oninput = leggi;
  main.querySelector('#foglio').onchange = async (e) => {
    const c = CARTE.find((x) => x.id === e.target.value);
    if (!c) foglio = { w: 200, h: 200, img: null, nord: 0 };
    else {
      await preparaCarta(box, c);
      // la carta alla sua grandezza stampata: pixel × metri per pixel ÷ scala = metri di carta
      const mm = (px) => ((px * c.metriPerPixel) / c.scala) * 1000;
      foglio = { w: mm(c.larghezza), h: mm(c.altezza), img: c.file, nord: c.nord || 0 };
      main.querySelector('#scala').value = c.scala;
      main.querySelector('#decl').value = c.declinazione || 0;
    }
    pos = { x: (foglio.w * MM) / 2, y: (foglio.h * MM) / 2 };
    linee = [];
    disegna();
  };
  disegna();
}
