// La tabella di marcia in CSV, per scambiarla tra telefoni e computer (Excel, LibreOffice, Google Fogli).
// Scrive «all'italiana»: punto e virgola tra le colonne, UTF-8 con BOM (così Excel legge bene le lettere accentate).
// Legge anche i CSV con la virgola o il tabulatore tra le colonne.
//
// Il file:
//   uscita;Monte Velino            ← righe facoltative con nome, ora e quota di partenza
//   partenza;08:30
//   quota di partenza;900
//                                  ← riga vuota
//   da;a;azimut;metri;salita;discesa;sosta;note
//   Parcheggio;Bivio;120;800;50;0;0;cartello CAI 1

const COLONNE = ['da', 'a', 'azimut', 'metri', 'salita', 'discesa', 'sosta', 'note'];
const CHIAVI = { da: 'da', a: 'a', azimut: 'az', az: 'az', metri: 'm', m: 'm', distanza: 'm', salita: 'su', su: 'su', discesa: 'giu', giu: 'giu', 'giù': 'giu', sosta: 'sosta', note: 'note', nota: 'note' };

const cella = (v) => { const t = String(v ?? ''); return /[;"\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };

export function tabellaInCsv(T) {
  const righe = [['uscita', T.nome || ''], ['partenza', T.partenza || ''], ['quota di partenza', T.quota0 || ''], [], COLONNE,
    ...T.tappe.map((t) => [t.da, t.a, t.az, t.m, t.su, t.giu, t.sosta, t.note])];
  return '\ufeff' + righe.map((r) => r.map(cella).join(';')).join('\r\n') + '\r\n';
}

// divide una riga rispettando le virgolette
function dividi(riga, sep) {
  const out = [];
  let cur = '', dentro = false;
  for (let i = 0; i < riga.length; i++) {
    const c = riga[i];
    if (dentro) {
      if (c === '"' && riga[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') dentro = false; else cur += c;
    } else if (c === '"') dentro = true;
    else if (c === sep) { out.push(cur); cur = ''; } else cur += c;
  }
  out.push(cur);
  return out.map((x) => x.trim());
}

// → {nome, partenza, quota0, tappe} oppure lancia un errore con un messaggio da mostrare
export function csvInTabella(testo) {
  const righe = testo.replace(/^\ufeff/, '').split(/\r?\n/);
  const iTesta = righe.findIndex((r) => /^\s*"?da"?\s*[;,\t]/i.test(r) && /(azimut|metri|distanza)/i.test(r));
  if (iTesta < 0) throw new Error('Nel file non trovo la riga dei titoli (da;a;azimut;metri;…).');
  const testa = righe[iTesta], sep = [';', '\t', ','].sort((x, y) => testa.split(y).length - testa.split(x).length)[0];
  const campi = dividi(testa, sep).map((c) => CHIAVI[c.toLowerCase()] || null);
  const T = { nome: '', partenza: '08:30', quota0: '', tappe: [] };
  for (const r of righe.slice(0, iTesta)) {
    const [k, v = ''] = dividi(r, sep);
    if (/^uscita|^nome/i.test(k)) T.nome = v;
    else if (/^partenza|^ora/i.test(k) && /^\d{1,2}[:.]\d{2}$/.test(v)) T.partenza = v.replace('.', ':').padStart(5, '0');
    else if (/^quota/i.test(k)) T.quota0 = v;
  }
  for (const r of righe.slice(iTesta + 1)) {
    if (!r.trim()) continue;
    const v = dividi(r, sep), t = { da: '', a: '', az: '', m: '', su: '', giu: '', sosta: '', note: '' };
    campi.forEach((k, i) => { if (k) t[k] = v[i] ?? ''; });
    if (Object.values(t).some((x) => x !== '')) T.tappe.push(t);
  }
  if (!T.tappe.length) throw new Error('Il file ha i titoli ma nessuna tappa.');
  return T;
}

// fa scaricare un testo come file
export function scarica(nomeFile, testo, tipo = 'text/csv;charset=utf-8') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([testo], { type: tipo }));
  a.download = nomeFile;
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

// nome di file pulito: lettere, cifre, spazi, - e _
export const nomeFile = (nome, base) => `${(nome || '').replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/\s+/g, ' ') || base}`;

// apre il selettore di file e restituisce il testo del file scelto
export const scegliFile = (accetta = '.csv,text/csv,text/plain') => new Promise((ok) => {
  const i = document.createElement('input');
  i.type = 'file';
  i.accept = accetta;
  i.onchange = async () => ok(i.files[0] ? await i.files[0].text() : null);
  i.click();
});
