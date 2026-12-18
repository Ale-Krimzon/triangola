// Strumenti piccoli, in finestre flottanti come la calcolatrice (si spostano, si riducono a icona, si chiudono):
//   📐 Scala      cm sulla carta ↔ metri sul terreno, per qualsiasi scala
//   ⏱️ Tempi      tempo di percorrenza con la regola del gioco; velocità × minuti = metri
//   👣 Il mio passo  quanti doppi passi fai in 100 m (in piano, in salita e in discesa): lo ricorda; metri ↔ doppi passi
//   🧭 Azimut     reciproco, e da carta a bussola con la declinazione
//   ⛰️ Pendenza   dislivello e distanza → %, gradi, distanza reale
// Nei livelli (#/gioca/...) questi strumenti non ci sono: farebbero da soli i conti che gli allenamenti chiedono.

import { norm } from './motore/direzioni.js';

const CHIAVE = 'triangola.finestre'; // posizione e stato di ogni finestra
const leggi = () => { try { return JSON.parse(localStorage.getItem(CHIAVE)) || {}; } catch { return {}; } };
const salva = (id, s) => { try { const t = leggi(); t[id] = { ...t[id], ...s }; localStorage.setItem(CHIAVE, JSON.stringify(t)); } catch { /* niente */ } };
export const PASSO = 'triangola.passo'; // {piano, salita, discesa}: doppi passi in 100 m
export const leggiPasso = () => { try { return JSON.parse(localStorage.getItem(PASSO)) || {}; } catch { return {}; } };

const num = (el) => { const v = Number(String(el.value).replace(',', '.')); return el.value.trim() !== '' && Number.isFinite(v) ? v : null; };
const n0 = (v) => Math.round(v).toLocaleString('it-IT');
const n1 = (v) => v.toLocaleString('it-IT', { maximumFractionDigits: 1 });
const tre = (g) => String(Math.round(norm(g)) % 360).padStart(3, '0');
const ore = (min) => { const m = Math.round(min); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min` : `${m} min`; };

// ---------------------------------------------------------------- la finestra
const aperte = {};
export function finestra({ id, icona, titolo, html, avvia }) {
  if (aperte[id]) { aperte[id].mostra(); return; }
  const el = document.createElement('div');
  el.className = 'calc finestra';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', titolo);
  el.innerHTML = `<div class="calc-barra"><span class="calc-titolo">${icona} ${titolo}</span>
      <button class="calc-mini" aria-label="Riduci a icona" title="Riduci a icona">—</button>
      <button class="calc-chiudi" aria-label="Chiudi" title="Chiudi">✕</button></div>
    <div class="calc-corpo finestra-corpo">${html}</div>
    <button class="calc-icona" aria-label="Riapri ${titolo}">${icona}</button>`;
  document.body.append(el);
  const st = leggi()[id] || {};
  el.style.left = `${st.x ?? Math.max(4, innerWidth - 300)}px`;
  el.style.top = `${st.y ?? 70}px`;
  const dentro = () => {
    const r = el.getBoundingClientRect();
    const x = Math.min(Math.max(4, r.left), innerWidth - Math.min(r.width, innerWidth) - 4);
    const y = Math.min(Math.max(4, r.top), innerHeight - Math.min(r.height, innerHeight) - 4);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    return { x, y };
  };
  const trascina = (maniglia, alClic) => {
    let p0 = null, mosso = false;
    maniglia.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.calc-mini, .calc-chiudi')) return;
      const r = el.getBoundingClientRect();
      p0 = { x: e.clientX, y: e.clientY, l: r.left, t: r.top };
      mosso = false;
      maniglia.setPointerCapture(e.pointerId);
    });
    maniglia.addEventListener('pointermove', (e) => {
      if (!p0) return;
      const dx = e.clientX - p0.x, dy = e.clientY - p0.y;
      if (!mosso && Math.hypot(dx, dy) < 6) return;
      mosso = true;
      el.style.left = `${p0.l + dx}px`;
      el.style.top = `${p0.t + dy}px`;
      dentro();
    });
    maniglia.addEventListener('pointerup', () => { if (!p0) return; p0 = null; if (mosso) salva(id, dentro()); else if (alClic) alClic(); });
    maniglia.addEventListener('pointercancel', () => (p0 = null));
  };
  const riduci = (v) => { el.classList.toggle('ridotta', v); salva(id, { ridotta: v }); requestAnimationFrame(() => salva(id, dentro())); };
  const chiudi = () => { el.remove(); delete aperte[id]; salva(id, { aperta: false, ridotta: false }); };
  trascina(el.querySelector('.calc-barra'));
  trascina(el.querySelector('.calc-icona'), () => riduci(false));
  el.querySelector('.calc-mini').onclick = () => riduci(true);
  el.querySelector('.calc-chiudi').onclick = chiudi;
  addEventListener('resize', () => aperte[id] && dentro());
  aperte[id] = { mostra: () => riduci(false), chiudi };
  salva(id, { aperta: true });
  riduci(!!st.ridotta && st.aperta);
  requestAnimationFrame(dentro);
  avvia(el.querySelector('.finestra-corpo'));
}
export const chiudiFinestre = () => Object.values(aperte).forEach((f) => f.chiudi());
export const riapriFinestre = () => {
  const t = leggi();
  for (const s of PICCOLI) if (t[s.id]?.aperta) s.apri();
};

// tutti gli input di una finestra ricalcolano al volo
const vivo = (c, calcola) => { c.querySelectorAll('input, select').forEach((i) => i.addEventListener('input', calcola)); calcola(); };

// ---------------------------------------------------------------- 📐 Scala
const scala = () => finestra({
  id: 'scala', icona: '📐', titolo: 'Scala',
  html: `<label>Scala 1: <input id="sc" inputmode="numeric" value="25000"></label>
    <label><input id="cm" inputmode="decimal" placeholder="3,5"> cm sulla carta</label><p class="fin-out" id="o1"></p>
    <label><input id="m" inputmode="numeric" placeholder="800"> m sul terreno</label><p class="fin-out" id="o2"></p>`,
  avvia: (c) => vivo(c, () => {
    const sc = num(c.querySelector('#sc')) || 25000, cm = num(c.querySelector('#cm')), m = num(c.querySelector('#m'));
    c.querySelector('#o1').innerHTML = cm != null ? `= <b>${n0((cm * sc) / 100)} m</b> sul terreno` : `1 cm = ${n0(sc / 100)} m`;
    c.querySelector('#o2').innerHTML = m != null ? `= <b>${n1((m * 100) / sc)} cm</b> sulla carta` : '';
  }),
});

// ---------------------------------------------------------------- ⏱️ Tempi
const tempi = () => finestra({
  id: 'tempi', icona: '⏱️', titolo: 'Tempi',
  html: `<p class="hint">Regola del gioco: 15 min ogni km, + 15 min ogni 100 m di salita, + 5 min ogni 100 m di discesa.</p>
    <label><input id="km" inputmode="decimal" placeholder="2,5"> km</label>
    <label><input id="su" inputmode="numeric" placeholder="300"> m di salita</label>
    <label><input id="giu" inputmode="numeric" placeholder="0"> m di discesa</label>
    <p class="fin-out" id="t"></p>
    <hr><label><input id="v" inputmode="numeric" placeholder="70"> m al minuto</label><label><input id="min" inputmode="numeric" placeholder="12"> minuti</label>
    <p class="fin-out" id="d"></p>`,
  avvia: (c) => vivo(c, () => {
    const km = num(c.querySelector('#km')), su = num(c.querySelector('#su')) || 0, giu = num(c.querySelector('#giu')) || 0;
    if (km != null) {
      const t = 15 * km + (15 * su) / 100 + (5 * giu) / 100;
      c.querySelector('#t').innerHTML = `${n1(15 * km)} + ${n1((15 * su) / 100)} + ${n1((5 * giu) / 100)} = <b>${ore(t)}</b> (soste a parte)`;
    } else c.querySelector('#t').innerHTML = '';
    const v = num(c.querySelector('#v')), min = num(c.querySelector('#min'));
    c.querySelector('#d').innerHTML = v != null && min != null ? `${n0(v)} × ${n0(min)} = <b>${n0(v * min)} m</b> di strada` : '';
  }),
});

// ---------------------------------------------------------------- 👣 Il mio passo
const passo = () => finestra({
  id: 'passo', icona: '👣', titolo: 'Il mio passo',
  html: `<p class="hint">Conta i tuoi doppi passi su 100 m misurati (sezione 7): in piano, in salita e in discesa. Li scrivi una volta e restano salvati su questo telefono: la prossima volta che apri lo strumento sono già qui, e la Tabella di marcia li usa per i doppi passi di ogni tappa.</p>
    <label><input id="piano" inputmode="numeric" placeholder="65"> doppi passi in 100 m, in piano</label>
    <label><input id="salita" inputmode="numeric" placeholder="80"> doppi passi in 100 m, in salita</label>
    <label><input id="discesa" inputmode="numeric" placeholder="72"> doppi passi in 100 m, in discesa</label>
    <hr><label><input id="m" inputmode="numeric" placeholder="350"> m da fare</label><p class="fin-out" id="o1"></p>
    <label><input id="dp" inputmode="numeric" placeholder="120"> doppi passi fatti</label><p class="fin-out" id="o2"></p>`,
  avvia: (c) => {
    const p = leggiPasso();
    if (p.piano) c.querySelector('#piano').value = p.piano;
    if (p.salita) c.querySelector('#salita').value = p.salita;
    if (p.discesa) c.querySelector('#discesa').value = p.discesa;
    vivo(c, () => {
      const piano = num(c.querySelector('#piano')), salita = num(c.querySelector('#salita')), discesa = num(c.querySelector('#discesa'));
      try { localStorage.setItem(PASSO, JSON.stringify({ piano, salita, discesa })); } catch { /* niente */ }
      const m = num(c.querySelector('#m')), dp = num(c.querySelector('#dp'));
      const riga = (v, s) => (v ? s : '');
      c.querySelector('#o1').innerHTML = m != null
        ? [riga(piano, `in piano <b>${n0((m * piano) / 100)}</b> doppi passi`), riga(salita, `in salita <b>${n0((m * salita) / 100)}</b>`), riga(discesa, `in discesa <b>${n0((m * discesa) / 100)}</b>`)].filter(Boolean).join(' · ') || 'Scrivi prima il tuo passo.'
        : '';
      c.querySelector('#o2').innerHTML = dp != null
        ? [riga(piano, `in piano <b>${n0((dp * 100) / piano)} m</b>`), riga(salita, `in salita <b>${n0((dp * 100) / salita)} m</b>`), riga(discesa, `in discesa <b>${n0((dp * 100) / discesa)} m</b>`)].filter(Boolean).join(' · ') || 'Scrivi prima il tuo passo.'
        : '';
    });
  },
});

// ---------------------------------------------------------------- 🧭 Azimut
const azimut = () => finestra({
  id: 'azimut', icona: '🧭', titolo: 'Azimut',
  html: `<label><input id="az" inputmode="numeric" placeholder="120">° azimut</label><p class="fin-out" id="r"></p>
    <label>Declinazione <input id="d" inputmode="decimal" value="${(() => { try { return String(JSON.parse(localStorage.getItem('triangola.declinazione')).gradi ?? 0).replace('.', ','); } catch { return '0'; } })()}">° (Est +, Ovest −)</label>
    <p class="fin-out" id="o"></p>`,
  avvia: (c) => vivo(c, () => {
    const az = num(c.querySelector('#az')), d = num(c.querySelector('#d')) || 0;
    c.querySelector('#r').innerHTML = az != null ? `Reciproco: <b>${tre(az + 180)}°</b>` : '';
    c.querySelector('#o').innerHTML = az != null
      ? `Se è sulla carta → alla bussola <b>${tre(az - d)}°</b><br>Se è alla bussola → sulla carta <b>${tre(az + d)}°</b>`
      : '';
  }),
});

// ---------------------------------------------------------------- ⛰️ Pendenza
const pendenza = () => finestra({
  id: 'pendenza', icona: '⛰️', titolo: 'Pendenza',
  html: `<label><input id="dz" inputmode="numeric" placeholder="50"> m di dislivello</label>
    <label><input id="d" inputmode="numeric" placeholder="200"> m sulla carta (in orizzontale)</label><p class="fin-out" id="o"></p>`,
  avvia: (c) => vivo(c, () => {
    const dz = num(c.querySelector('#dz')), d = num(c.querySelector('#d'));
    if (dz == null || !d) return (c.querySelector('#o').innerHTML = '');
    const pc = (Math.abs(dz) / d) * 100, g = (Math.atan(Math.abs(dz) / d) * 180) / Math.PI, reale = Math.hypot(d, dz);
    c.querySelector('#o').innerHTML = `Pendenza <b>${n1(pc)}%</b> · <b>${n1(g)}°</b><br>Strada vera lungo il pendio <b>${n0(reale)} m</b> (+${n1((reale / d - 1) * 100)}%)`;
  }),
});

export const PICCOLI = [
  { id: 'scala', icona: '📐', nome: 'Scala', apri: scala },
  { id: 'tempi', icona: '⏱️', nome: 'Tempi', apri: tempi },
  { id: 'passo', icona: '👣', nome: 'Il mio passo', apri: passo },
  { id: 'azimut', icona: '🧭', nome: 'Azimut', apri: azimut },
  { id: 'pendenza', icona: '⛰️', nome: 'Pendenza', apri: pendenza },
];
