// #/calibra/<id>/disegno · Preparare la soluzione dell'allenamento «Dalla carta al disegno» (per chi aggiunge le carte)
// Si sceglie il reticolo (righe, colonne, zona), si dipinge la soluzione con gli stessi pennelli del gioco più
// «può essere» (minuscole) e «Va bene tutto» (?), e si copia il codice da incollare in «disegni» (js/carte.js).
import { pittore, vuoto, zonaDi } from './motore/dipingi.js';

const leggi = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const salva = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* niente */ } };

export function paginaDisegnoAutore(main, c) {
  const chiave = `triangola.autore.${c.id}`;
  // la bozza resta sul telefono finché non la copi nel file
  let D = leggi(chiave, null) || (c.disegni?.[0] ? JSON.parse(JSON.stringify(c.disegni[0])) : { nome: 'Disegno 1', righe: 10, colonne: 10, soluzione: null });
  if (!D.soluzione) D.soluzione = vuoto(D);
  const Z = zonaDi(c, D);
  main.innerHTML = `<p><a href="#/calibra/${c.id}" class="indietro">← Punti della carta</a></p><h2>✏️ Disegno semplificato di «${c.nome}»</h2>
    <p class="hint">Dipingi la <b>soluzione</b>: lettera piena = il quadretto va dipinto così; «può essere» (tratteggiato) = può anche restare vuoto; «❓ Va bene tutto» = quadretto dubbio, non conta; vuoto = deve restare vuoto. Ricorda: le linee (strada, sentiero, fiume) vincono sulle aree. Sotto c'è il codice da incollare in <code>disegni</code> della carta, in js/carte.js. La bozza resta salvata su questo telefono.</p>
    <div class="row"><label>Righe <input id="righe" type="number" min="2" max="30" value="${D.righe}" style="width:4.5em"></label><label>Colonne <input id="colonne" type="number" min="2" max="30" value="${D.colonne}" style="width:4.5em"></label>
      <label>Nome <input id="nome" value="${D.nome || ''}" style="width:10em"></label></div>
    <details><summary>Zona del reticolo (pixel dell'immagine; vuoto = tutta la carta)</summary><div class="row">
      <label>x <input id="zx" type="number" value="${D.zona ? Z.x : ''}" style="width:6em"></label><label>y <input id="zy" type="number" value="${D.zona ? Z.y : ''}" style="width:6em"></label>
      <label>larghezza <input id="zw" type="number" value="${D.zona ? Z.larghezza : ''}" style="width:6em"></label><label>altezza <input id="zh" type="number" value="${D.zona ? Z.altezza : ''}" style="width:6em"></label></div>
      <p class="hint">Le coordinate in pixel si leggono toccando la carta nella pagina dei punti.</p></details>
    <p class="centro"><button class="btn" id="applica">↻ Applica righe, colonne e zona</button> <button class="btn" id="svuota">🧹 Svuota</button></p>
    <div class="dp-box"></div>
    <h3>Codice da incollare</h3><pre id="codice" class="codice"></pre><p class="centro"><button class="btn primario" id="copia">📋 Copia il codice</button></p>`;
  const $ = (s) => main.querySelector(s);
  const codice = () => {
    const z = D.zona ? `zona: { x: ${D.zona.x}, y: ${D.zona.y}, larghezza: ${D.zona.larghezza}, altezza: ${D.zona.altezza} },\n    ` : '';
    $('#codice').textContent = `disegni: [\n  {\n    nome: '${(D.nome || '').replace(/'/g, "\\'")}',\n    righe: ${D.righe}, colonne: ${D.colonne},\n    ${z}soluzione: [\n${D.soluzione.map((r) => `      '${r}',`).join('\n')}\n    ],\n  },\n],`;
  };
  const apri = () => {
    pittore($('.dp-box'), c, D, { celle: D.soluzione, autore: true, onCambia: () => { salva(chiave, D); codice(); } });
    codice();
  };
  $('#nome').oninput = (e) => { D.nome = e.target.value; salva(chiave, D); codice(); };
  $('#applica').onclick = () => {
    const r = Math.max(2, Math.min(30, Number($('#righe').value) || 10)), k = Math.max(2, Math.min(30, Number($('#colonne').value) || 10));
    const z = ['#zx', '#zy', '#zw', '#zh'].map((s) => Number($(s).value));
    const zona = z[2] > 0 && z[3] > 0 ? { x: z[0] || 0, y: z[1] || 0, larghezza: z[2], altezza: z[3] } : null;
    const cambia = r !== D.righe || k !== D.colonne;
    if (cambia && D.soluzione.some((x) => /[^.]/.test(x)) && !confirm('Cambiando righe o colonne il disegno si svuota. Continuo?')) return;
    D = { ...D, righe: r, colonne: k, zona: zona || undefined };
    if (!zona) delete D.zona;
    if (cambia) D.soluzione = vuoto(D);
    salva(chiave, D);
    apri();
  };
  $('#svuota').onclick = () => { if (confirm('Svuoto tutto il disegno?')) { D.soluzione = vuoto(D); salva(chiave, D); apri(); } };
  $('#copia').onclick = async () => {
    try { await navigator.clipboard.writeText($('#codice').textContent); $('#copia').textContent = '✅ Copiato'; } catch { $('#copia').textContent = 'Selezionalo e copialo a mano'; }
  };
  apri();
}
