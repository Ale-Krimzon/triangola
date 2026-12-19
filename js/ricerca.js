// Ricerca nella pagina iniziale: si scrive una parola e compaiono le sezioni, i livelli e i pezzi di teoria giusti.
// - Si cerca in: titolo e descrizione delle sezioni, titoli dei livelli (con la loro sezione e lezione),
//   titoli dei paragrafi e parole in grassetto della teoria.
// - Senza accenti e senza maiuscole; le parole anche a metà («triang» trova «triangolazione»).
//   Se si scrivono più parole, devono esserci tutte.
// - Le sezioni speciali bloccate non compaiono finché il giocatore non può vederne la lista; le lezioni
//   ancora chiuse compaiono con il lucchetto, ma senza la loro teoria.

import { SEZIONI, TIPO, lezione } from './dati.js';
import * as PR from './progressi.js';

const pulisci = (t) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9%°]+/g, ' ')
    .trim();
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

let teorie = null; // cache: file → {titoli: [...], parole: "..."}

// La teoria si legge una volta sola, la prima volta che si usa la ricerca (offline viene dalla cache)
async function caricaTeorie() {
  if (teorie) return teorie;
  teorie = {};
  const file = new Set();
  for (const s of SEZIONI) {
    if (s.teoria) file.add(s.teoria);
    for (const lz of s.lezioni || []) if (lz.teoria) file.add(lz.teoria);
  }
  await Promise.all(
    [...file].map(async (f) => {
      try {
        const r = await fetch(`teoria/${f}`);
        if (!r.ok) return;
        const d = new DOMParser().parseFromString(await r.text(), 'text/html');
        teorie[f] = {
          titoli: [...d.querySelectorAll('h2, h3')].map((x) => x.textContent.trim()),
          parole: [...d.querySelectorAll('b, strong')].map((x) => x.textContent.trim()).join(' · '),
        };
      } catch (e) {
        /* senza rete e senza cache: si cerca solo nei titoli */
      }
    }),
  );
  return teorie;
}

// L'elenco delle cose che si possono trovare, rifatto a ogni ricerca (dipende da cosa è sbloccato)
function indice() {
  const voci = [];
  for (const s of SEZIONI) {
    if (s.bloccata && !PR.sezioneAperta(s.n)) continue;
    const ctx = `${s.n} · ${s.titolo}`;
    voci.push({ tipo: 'sezione', titolo: ctx, sotto: s.breve, href: `#/sezione/${s.n}`, testo: `${s.titolo} ${s.breve}`, peso: 3 });
    const t = s.teoria && teorie && teorie[s.teoria];
    if (t)
      voci.push({
        tipo: 'teoria',
        titolo: `Teoria · ${ctx}`,
        sotto: t.titoli.slice(1, 5).join(' · '),
        href: `#/teoria/${s.n}`,
        testo: `${t.titoli.join(' ')} ${t.parole}`,
        peso: 1,
      });
    for (const lz of s.lezioni || []) {
      const chiusa = PR.requisitiMancanti(lz).length > 0;
      voci.push({
        tipo: 'lezione',
        titolo: `${chiusa ? '🔒 ' : ''}Lezione ${lz.id} · ${lz.titolo}`,
        sotto: ctx,
        href: `#/sezione/${s.n}`,
        testo: lz.titolo,
        peso: 3,
      });
      const tl = !chiusa && lz.teoria && teorie && teorie[lz.teoria];
      if (tl)
        voci.push({
          tipo: 'teoria',
          titolo: `Teoria · lezione ${lz.id}`,
          sotto: tl.titoli.slice(1, 5).join(' · '),
          href: `#/teoria/${s.n}/${lz.id}`,
          testo: `${tl.titoli.join(' ')} ${tl.parole}`,
          peso: 1,
        });
    }
    for (const l of s.livelli) {
      const chiuso = PR.requisitiMancanti(l).length > 0;
      const lz = l.lezione ? lezione(l.lezione) : null;
      voci.push({
        tipo: 'livello',
        titolo: `${chiuso ? '🔒' : TIPO[l.tipo].icona} ${l.titolo}`,
        sotto: `${TIPO[l.tipo].nome} · ${ctx}${lz ? ` · lezione ${lz.id}` : ''}`,
        href: l.gioco && !chiuso ? `#/gioca/${l.id}` : `#/sezione/${s.n}`,
        testo: `${l.titolo} ${TIPO[l.tipo].nome} ${lz ? lz.titolo : ''}`,
        peso: 2,
      });
    }
  }
  for (const [icona, nome, href, parole] of [
    ['📋', 'Tabella di marcia', '#/strumenti/tabella', 'tappe tempi orari doppi passi stampa uscita percorrenza csv excel'],
    ['📏', 'Altimetro', '#/strumenti/altimetro', 'altimetro quota altezza gps taratura quota nota metri sul livello del mare'],
    ['🧭', 'Diario dei tratti', '#/strumenti/diario', 'diario tratti cronometro tornare indietro ritorno navigazione stimata uscita orari ritardo'],
    ['⛰️', 'Profilo altimetrico', '#/strumenti/profilo', 'quote salita discesa pendenza disegno'],
    ['📍', 'Dove sono (GPS → UTM)', '#/strumenti/gps', 'gps posizione coordinate utm latitudine longitudine'],
    ['🧭', 'Bussola da carta', '#/strumenti/bussola', 'azimut carta fotocamera riportare tiff'],
    ['🧲', 'Declinazione magnetica', '#/strumenti/declinazione', 'declinazione magnetica nord magnetico bussola wmm luogo variazione annua'],
  ])
    voci.push({ tipo: 'teoria', titolo: `${icona} Strumento · ${nome}`, sotto: 'Strumenti 🧰', href, testo: `${nome} strumento ${parole}`, peso: 2 });
  voci.push({ tipo: 'teoria', titolo: '🧭 Guida · Bussola da carta', sotto: 'Strumenti: fotocamera, appoggiato, conti', href: '#/strumenti/bussola/guida', testo: 'bussola da carta strumento guida fotocamera azimut riportare distanza scala declinazione reciproco righello', peso: 2 });
  return voci;
}

function cerca(q) {
  const parole = pulisci(q).split(' ').filter(Boolean);
  if (!parole.length) return [];
  const risultati = [];
  for (const v of indice()) {
    const nelTitolo = pulisci(v.titolo), tutto = `${nelTitolo} ${pulisci(v.sotto)} ${pulisci(v.testo)}`;
    if (!parole.every((p) => tutto.includes(p))) continue;
    // prima chi ha le parole nel titolo, e all'inizio di una parola
    let punti = v.peso;
    for (const p of parole) {
      if (nelTitolo.includes(p)) punti += 3;
      if (new RegExp(`(^| )${p}`).test(tutto)) punti += 1;
    }
    risultati.push({ ...v, punti });
  }
  return risultati.sort((a, b) => b.punti - a.punti).slice(0, 12);
}

export function montaRicerca(el) {
  el.innerHTML = `<div class="ricerca" role="search">
      <input type="search" id="cerca" placeholder="🔎 Cerca: declinazione, reciproco, scala, profilo…" aria-label="Cerca nel percorso" autocomplete="off">
      <div class="ricerca-risultati" aria-live="polite"></div>
    </div>`;
  const campo = el.querySelector('#cerca'),
    out = el.querySelector('.ricerca-risultati');
  const mostra = () => {
    const q = campo.value;
    if (!pulisci(q)) return (out.innerHTML = '');
    const r = cerca(q);
    out.innerHTML = r.length
      ? r
          .map(
            (v) =>
              `<a class="risultato ${v.tipo}" href="${v.href}"><b>${esc(v.titolo)}</b><span>${esc(v.sotto)}</span></a>`,
          )
          .join('')
      : `<p class="hint">Niente con «${esc(q.trim())}». Prova con un'altra parola.</p>`;
  };
  campo.addEventListener('input', mostra);
  campo.addEventListener('focus', () => caricaTeorie().then(mostra), { once: true });
}

// per le prove automatiche
export const _cerca = cerca;
export const _caricaTeorie = caricaTeorie;
