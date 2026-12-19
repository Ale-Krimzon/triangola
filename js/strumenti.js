// Strumenti: il tasto 🧰 nell'intestazione apre un menu.
// Per ora c'è solo la calcolatrice, che si apre in una finestra flottante sopra la pagina:
// si sposta trascinando la barra del titolo, si riduce a icona (—) e si chiude (✕).
// Resta aperta anche cambiando pagina, perché vive fuori da <main id="pagina">.
// Gli strumenti futuri più grandi (per esempio il profilo altimetrico) avranno una pagina tutta loro:
// basterà aggiungerli a STRUMENTI con {icona, nome, apri} oppure {icona, nome, href: '#/strumenti/...'}.

import { PICCOLI, chiudiFinestre, riapriFinestre } from './strumenti-piccoli.js';

// nelLivello: true = si può usare anche dentro i livelli (#/gioca/...). Gli altri strumenti farebbero da soli
// i conti che gli allenamenti chiedono di saper fare, quindi nei livelli non compaiono.
const STRUMENTI = [
  { icona: '🧮', nome: 'Calcolatrice', apri: () => calcolatrice(), nelLivello: true },
  ...PICCOLI,
  { icona: '🧭', nome: 'Bussola da carta', href: '#/strumenti/bussola' },
  { icona: '📋', nome: 'Tabella di marcia', href: '#/strumenti/tabella' },
  { icona: '🧭', nome: 'Diario dei tratti', href: '#/strumenti/diario' },
  { icona: '⛰️', nome: 'Profilo altimetrico', href: '#/strumenti/profilo' },
  { icona: '📍', nome: 'Dove sono (GPS → UTM)', href: '#/strumenti/gps' },
  { icona: '📏', nome: 'Altimetro (GPS)', href: '#/strumenti/altimetro' },
  { icona: '🧲', nome: 'Declinazione magnetica', href: '#/strumenti/declinazione' },
];
const inLivello = () => location.hash.startsWith('#/gioca/');

const CHIAVE = 'triangola.calcolatrice';   // posizione e stato della finestra, per comodità
const leggi = () => { try { return JSON.parse(localStorage.getItem(CHIAVE)) || {}; } catch { return {}; } };
const salva = s => { try { localStorage.setItem(CHIAVE, JSON.stringify({ ...leggi(), ...s })); } catch { /* niente */ } };

// ---------------------------------------------------------------- il menu
export function avviaStrumenti(btn) {
  const menu = document.createElement('div');
  menu.className = 'menu-strumenti';
  menu.hidden = true;
  menu.setAttribute('role', 'menu');
  const riempi = () => {
    const liv = inLivello();
    menu.innerHTML = STRUMENTI.map((s, i) => (liv && !s.nelLivello) ? '' :
      s.href ? `<a role="menuitem" href="${s.href}">${s.icona} ${s.nome}</a>`
             : `<button role="menuitem" data-i="${i}">${s.icona} ${s.nome}</button>`).join('')
      + (liv ? `<p class="menu-nota">Nei livelli c'è solo la calcolatrice: gli altri strumenti farebbero i conti al posto tuo.</p>` : '');
  };
  document.body.append(menu);

  const chiudi = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.setAttribute('aria-haspopup', 'menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.onclick = e => {
    e.stopPropagation();
    if (!menu.hidden) return chiudi();
    riempi();
    const r = btn.getBoundingClientRect();
    menu.style.top = `${r.bottom + 6}px`;
    menu.style.right = `${Math.max(8, innerWidth - r.right)}px`;
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
  };
  menu.onclick = e => {
    const b = e.target.closest('[data-i]');
    if (b) STRUMENTI[b.dataset.i].apri();
    chiudi();
  };
  document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target)) chiudi(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') chiudi(); });
  addEventListener('hashchange', chiudi);
  // entrando in un livello si chiudono gli strumenti piccoli (resta solo la calcolatrice)
  addEventListener('hashchange', () => { if (inLivello()) chiudiFinestre(); });
  if (!inLivello()) riapriFinestre();

  // se era aperta l'ultima volta, la calcolatrice si riapre (eventualmente ridotta a icona)
  if (leggi().aperta) calcolatrice({ ridotta: leggi().ridotta });
}

// ---------------------------------------------------------------- i conti
// Un piccolo interprete (niente eval): + − × ÷, parentesi, √ e ² (quadrato), virgola decimale.
// Le parentesi rimaste aperte si chiudono da sole alla fine.
function calcola(testo) {
  const s = testo.replace(/\s/g, ''); let i = 0;
  const vedi = () => s[i];
  const numero = () => {
    const m = /^\d+(,\d*)?|^,\d+/.exec(s.slice(i));
    if (!m) throw new Error('sintassi');
    i += m[0].length;
    return Number(m[0].replace(',', '.'));
  };
  const primario = () => {
    if (vedi() === '(') { i++; const v = somma(); if (vedi() === ')') i++; return v; }
    if (vedi() === '√') { i++; const v = primario(); if (v < 0) throw new Error('impossibile'); return Math.sqrt(v); }
    if (vedi() === '−') { i++; return -primario(); }
    return numero();
  };
  const potenza = () => { let v = primario(); while (vedi() === '²') { i++; v *= v; } return v; };
  const prodotto = () => {
    let v = potenza();
    while (vedi() === '×' || vedi() === '÷' || vedi() === '(' || vedi() === '√') {
      const op = vedi() === '÷' ? '÷' : '×';
      if (vedi() === '×' || vedi() === '÷') i++;   // «2(3)» e «2√9» valgono come moltiplicazioni
      const w = potenza();
      if (op === '÷' && w === 0) throw new Error('impossibile');
      v = op === '×' ? v * w : v / w;
    }
    return v;
  };
  const somma = () => {
    let v = prodotto();
    while (vedi() === '+' || vedi() === '−') { const op = s[i++]; const w = prodotto(); v = op === '+' ? v + w : v - w; }
    return v;
  };
  if (!s) return null;
  const v = somma();
  if (i < s.length || !Number.isFinite(v)) throw new Error('sintassi');
  return v;
}
const corto = t => (t.length > 26 ? '…' + t.slice(-25) : t);   // la fine del conto, che è la parte che serve
const bello = v => v.toLocaleString('it-IT', { maximumFractionDigits: 6, useGrouping: false });

// ---------------------------------------------------------------- la finestra
let fin = null;

function calcolatrice({ ridotta = false } = {}) {
  if (fin) { fin.mostra(); return; }
  const el = document.createElement('div');
  el.className = 'calc';
  el.tabIndex = -1;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Calcolatrice');
  const TASTI = ['C', '(', ')', '⌫', '√', 'x²', '÷', '×', '7', '8', '9', '−', '4', '5', '6', '+', '1', '2', '3', '=', '0', ','];
  el.innerHTML = `
    <div class="calc-barra"><span class="calc-titolo">🧮 Calcolatrice</span>
      <button class="calc-mini" aria-label="Riduci a icona" title="Riduci a icona">—</button>
      <button class="calc-chiudi" aria-label="Chiudi" title="Chiudi">✕</button></div>
    <div class="calc-corpo">
      <div class="calc-schermo"><div class="calc-espr"></div><div class="calc-ris">0</div></div>
      <div class="calc-tasti">${TASTI.map(t => `<button data-t="${t}" class="${t === '=' ? 'uguale' : /[\d,]/.test(t) ? 'cifra' : 'op'}${t === '0' ? ' zero' : ''}">${t}</button>`).join('')}</div>
    </div>
    <button class="calc-icona" aria-label="Riapri la calcolatrice">🧮 <span></span></button>`;
  document.body.append(el);

  const espr = el.querySelector('.calc-espr'), ris = el.querySelector('.calc-ris'), iconaRis = el.querySelector('.calc-icona span');
  let testo = '', fatto = false, ultimo = null;

  const aggiorna = () => {
    espr.textContent = corto(testo) || ' ';
    if (fatto) return;
    try { const v = calcola(testo); ris.textContent = v === null ? '0' : bello(v); ris.classList.remove('errore'); }
    catch { ris.textContent = testo ? '…' : '0'; }
  };
  const premi = t => {
    if (t === 'C') { testo = ''; fatto = false; ultimo = null; return aggiorna(); }
    if (t === '⌫') { if (fatto) { fatto = false; } else testo = testo.slice(0, -1); return aggiorna(); }
    if (t === '=') {
      try {
        const v = calcola(testo); if (v === null) return;
        const aperte = (testo.match(/\(/g) || []).length - (testo.match(/\)/g) || []).length;
        testo += ')'.repeat(Math.max(0, aperte));
        ultimo = v; ris.textContent = bello(v); ris.classList.remove('errore'); iconaRis.textContent = bello(v);
      } catch (e) { ris.textContent = e.message === 'impossibile' ? 'Impossibile' : 'Errore'; ris.classList.add('errore'); }
      espr.textContent = corto(testo + ' ='); fatto = true; return;
    }
    if (t === 'x²') t = '²';
    if (t === '√') t = '√(';
    if (fatto) {
      // dopo «=»: un numero comincia un conto nuovo, un'operazione continua dal risultato
      testo = (/[+−×÷²]/.test(t[0]) && ultimo !== null) ? bello(ultimo) : '';
      fatto = false;
    }
    testo += t;
    aggiorna();
  };
  el.querySelector('.calc-tasti').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { premi(b.dataset.t); el.focus({ preventScroll: true }); } };
  el.addEventListener('keydown', e => {
    const k = { '*': '×', x: '×', '/': '÷', '-': '−', '.': ',', Enter: '=', '=': '=', Backspace: '⌫', Escape: 'C', Delete: 'C' }[e.key] || e.key;
    if (TASTI.includes(k) || k === '²') { e.preventDefault(); e.stopPropagation(); premi(k); }
  });

  // posizione: dentro lo schermo, ricordata tra una visita e l'altra
  const dentro = () => {
    const r = el.getBoundingClientRect();
    const x = Math.min(Math.max(4, r.left), innerWidth - Math.min(r.width, innerWidth) - 4);
    const y = Math.min(Math.max(4, r.top), innerHeight - Math.min(r.height, innerHeight) - 4);
    el.style.left = `${x}px`; el.style.top = `${y}px`;
    return { x, y };
  };
  const st = leggi();
  el.style.left = `${st.x ?? innerWidth - 260}px`;
  el.style.top = `${st.y ?? Math.max(60, innerHeight - 440)}px`;

  // trascinare: dalla barra del titolo, o dall'icona quando è ridotta
  const trascina = (maniglia, alClic) => {
    let p0 = null, mosso = false;
    maniglia.addEventListener('pointerdown', e => {
      if (e.target.closest('.calc-mini, .calc-chiudi')) return;
      const r = el.getBoundingClientRect();
      p0 = { x: e.clientX, y: e.clientY, l: r.left, t: r.top }; mosso = false;
      maniglia.setPointerCapture(e.pointerId);
    });
    maniglia.addEventListener('pointermove', e => {
      if (!p0) return;
      const dx = e.clientX - p0.x, dy = e.clientY - p0.y;
      if (!mosso && Math.hypot(dx, dy) < 6) return;
      mosso = true;
      el.style.left = `${p0.l + dx}px`; el.style.top = `${p0.t + dy}px`;
      dentro();
    });
    const fine = () => { if (!p0) return; p0 = null; if (mosso) salva(dentro()); else if (alClic) alClic(); };
    maniglia.addEventListener('pointerup', fine);
    maniglia.addEventListener('pointercancel', () => { p0 = null; });
  };

  const riduci = v => {
    el.classList.toggle('ridotta', v);
    salva({ ridotta: v });
    requestAnimationFrame(() => salva(dentro()));
  };
  trascina(el.querySelector('.calc-barra'));
  trascina(el.querySelector('.calc-icona'), () => { riduci(false); el.focus({ preventScroll: true }); });
  el.querySelector('.calc-mini').onclick = () => riduci(true);
  el.querySelector('.calc-chiudi').onclick = () => { el.remove(); fin = null; salva({ aperta: false, ridotta: false }); };
  addEventListener('resize', () => { if (fin) dentro(); });

  fin = { mostra() { riduci(false); el.focus({ preventScroll: true }); } };
  salva({ aperta: true });
  riduci(ridotta);
  requestAnimationFrame(dentro);
  if (!ridotta) el.focus({ preventScroll: true });
  aggiorna();
}

// per le prove automatiche
export const _calcola = calcola;
