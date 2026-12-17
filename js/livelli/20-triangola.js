// Sezione 20 · Missione «Triangolazione dal belvedere» (in coppia), su una carta vera.
// L'esploratore è in un punto della carta (il navigatore non sa quale) e misura con la bussola l'azimut di tre
// punti lontani (cime, campanili). Il navigatore li corregge con la declinazione, traccia le rette dai punti
// e segna dove si incrociano. Il telefono del navigatore dà il codice risultato.
import { generatore } from '../motore/caso.js';
import { vistaCarta, distanzaM, azimutMagnetico } from '../motore/cartareale.js';
import { cartaPronta, icona, num } from './20-comune.js';
import { tastierino } from '../motore/tasti.js';
import { tre } from './19-comune.js';

const lontani = (c) => (c.punti || []).filter((p) => p.lontano);
const adatta = (c) => lontani(c).length >= 3 && c.punti.length >= 4;

function scena(c, codice) {
  const r = generatore(`20.m2-${codice}`);
  const stazioni = c.punti.filter((p) => p.stazione && !p.lontano);
  const da = r.scegli(stazioni.length ? stazioni : c.punti.filter((p) => !p.lontano).length ? c.punti.filter((p) => !p.lontano) : c.punti);
  // tre punti lontani, il più possibile in direzioni diverse
  const cand = lontani(c).filter((p) => p !== da);
  let meglio = null, punteggio = -1;
  for (let k = 0; k < 60; k++) {
    const t = r.mescola([...cand]).slice(0, 3);
    const az = t.map((p) => azimutMagnetico(c, da, p)).sort((a, b) => a - b);
    const buchi = az.map((a, i) => ((az[(i + 1) % 3] - a + 360) % 360) || 360);
    const s = Math.min(...buchi);
    if (s > punteggio) { punteggio = s; meglio = t; }
  }
  // la bussola non è perfetta: ±2°
  const letture = meglio.map((p) => ({ p, az: Math.round(azimutMagnetico(c, da, p) + (r() * 4 - 2)) }));
  return { da, letture };
}

export async function avvia(el, api) {
  const box = document.createElement('div');
  el.innerHTML = '';
  el.append(box);
  const c = await cartaPronta(box, adatta, { codice: api.codice, cosa: 'questa missione' });
  if (!c) return;
  const { da, letture } = scena(c, api.codice);
  const decl = c.declinazione || 0;

  if (api.ruolo === 'esp') {
    el.innerHTML = `<div class="missione"><div class="quiz-testa"><span>Triangolazione dal belvedere</span><span>Codice ${api.codice}</span></div>
      <p class="domanda">Sei in un punto della carta «${c.nome}». Il navigatore non sa quale. Da qui vedi tre punti lontani: ecco cosa leggi sulla bussola. <b>Detta al navigatore nome e azimut.</b></p>
      <ul class="letture">${letture.map((l) => `<li>${icona(l.p)} <b>${l.p.nome}</b>: <b>${tre(l.az)}°</b> (bussola)</li>`).join('')}</ul>
      <p class="hint">Sono azimut magnetici, letti con la bussola. Sulla carta il navigatore deve correggerli con la declinazione.</p>
      <div id="risultato"></div></div>`;
    api.chiediRisultato(el.querySelector('#risultato'), 'Quando il navigatore ha segnato dove sei, sul suo telefono compare un <b>codice risultato</b> di 4 cifre. Fattelo dire e scrivilo qui.');
    return;
  }

  // navigatore
  const rette = [];
  let segno = null, modo = 'retta';
  el.innerHTML = `<div class="missione"><div class="quiz-testa"><span>Triangolazione dal belvedere</span><span>Codice ${api.codice}</span></div>
    <p class="domanda">L'esploratore ti detta tre punti lontani con il loro azimut alla bussola. Per ognuno: correggi con la declinazione (<b>${decl >= 0 ? decl + '° Est' : -decl + '° Ovest'}</b>: azimut sulla carta = bussola ${decl >= 0 ? '+' : '−'} ${Math.abs(decl)}°), scegli il punto e scrivi l'azimut: la retta parte dal punto verso l'esploratore. Poi segna 📍 dove si incrociano.</p>
    <div class="row"><select id="punto">${lontani(c).map((p, i) => `<option value="${i}">${icona(p)} ${p.nome}</option>`).join('')}</select></div>
    <div class="tastiera-box"></div>
    <div class="schede strumenti centro"><button class="btn" id="segna">📍 Segna dove è l'esploratore</button><button class="btn" id="togli">↶ Togli l'ultima retta</button></div>
    <div class="carta-box"></div><div id="esito"></div></div>`;
  const lista = lontani(c);
  const segniCarta = () => [
    ...lista.map((p) => ({ ...p, testo: icona(p) })),
    ...rette.map((rt) => ({ linea: rt })),
    ...(segno ? [{ ...segno, testo: '📍' }] : []),
  ];
  const fine = () => {
    const e = distanzaM(c, segno, da);
    const stelle = e <= 150 ? 3 : e <= 300 ? 2 : e <= 500 ? 1 : 0;
    v.disegna([...segniCarta(), { ...da, testo: '✅', colore: '#2e7d32' }]);
    el.querySelector('#esito').innerHTML = `<div class="msg ${stelle ? 'bene' : 'avviso'}">L'esploratore era a <b>${da.nome}</b> ✅; il tuo segno 📍 è a <b>${num(e)} m</b>.</div>
      <p class="centro"><button class="btn primario grande-btn" id="fine">Vedi il risultato</button></p>`;
    el.querySelector('#fine').onclick = () => api.fine({ stelle, superato: stelle > 0, messaggio: `Esploratore trovato a ${num(e)} m, con ${rette.length} rette.` });
  };
  const v = vistaCarta(el.querySelector('.carta-box'), c, {
    segni: segniCarta(),
    onTocco: (p) => {
      if (modo !== 'segna' || segno) return;
      segno = p;
      v.disegna(segniCarta());
      fine();
    },
  });
  const nuovaRetta = () => tastierino(el.querySelector('.tastiera-box'), {
    cifre: 3,
    tre: true,
    unita: '°',
    onInvio: (az) => {
      if (az >= 360) return nuovaRetta();
      const p = lista[Number(el.querySelector('#punto').value)];
      // la retta va dal punto verso l'esploratore: azimut + 180°, girato come il nord della carta
      const g = (((az + 180 + (c.nord || 0)) * Math.PI) / 180), L = Math.max(c.larghezza, c.altezza) * 2;
      rette.push([p, { x: p.x + Math.sin(g) * L, y: p.y - Math.cos(g) * L }]);
      v.disegna(segniCarta());
      nuovaRetta(); // tastierino vuoto per la retta dopo
    },
  });
  nuovaRetta();
  el.querySelector('#segna').onclick = () => { modo = 'segna'; el.querySelector('#segna').classList.add('primario'); };
  el.querySelector('#togli').onclick = () => { if (!segno) { rette.pop(); v.disegna(segniCarta()); } };
}
