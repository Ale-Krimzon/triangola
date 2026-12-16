// La carta topografica della sezione 4 «La carta».
//
// Il territorio è descritto in METRI (x verso est, y verso nord, da 0 a LATO), poi viene
// disegnato in MILLIMETRI di carta a una certa scala: la stessa zona può comparire su carte
// diverse (1:25.000 intera, 1:10.000 solo una parte, più ingrandita).
// I simboli hanno sempre la stessa grandezza sulla carta, come sulle carte vere.
//
//   creaTerritorio(r)                          → territorio (vedi sotto)
//   cartaSvg(t, {scala, centro, mm, segni, ...}) → stringa SVG; 1 unità del disegno = 1 mm di carta
//   simboloSvg(tipo)                           → il simbolo da solo, per la legenda e i quiz
//   misuratore(svg, onMisura)                  → righello: due tocchi, misura in cm sulla carta
//   inMetri(svg, evento)                       → dove ha toccato chi gioca, in metri sul terreno
//   distanza(a, b)                             → metri

export const LATO = 2500;      // il territorio: 2,5 km per 2,5 km

export const SIMBOLI = {
  strada: "strada",
  sentiero: "sentiero",
  ferrovia: "ferrovia",
  fiume: "fiume",
  lago: "lago",
  bosco: "bosco",
  edificio: "edificio",
  chiesa: "chiesa",
  rifugio: "rifugio",
  sorgente: "sorgente",
  vetta: "vetta con la quota",
  ponte: "ponte",
};

export const distanza = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function distSegmento(p, a, b){
  const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)) : 0;
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}
export const distLinea = (p, linea) => Math.min(...linea.slice(1).map((b, i) => distSegmento(p, linea[i], b)));
function incrocio(l1, l2){
  for (let i = 1; i < l1.length; i++) for (let j = 1; j < l2.length; j++){
    const [a, b, c, d] = [l1[i - 1], l1[i], l2[j - 1], l2[j]];
    const den = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
    if (!den) continue;
    const t = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / den;
    const u = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / den;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return {x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y), ang: Math.atan2(b.y - a.y, b.x - a.x)};
  }
  return null;
}

export function creaTerritorio(r){
  const L = LATO, tra = (a, b) => a + r() * (b - a);
  // fiume da nord a sud, con anse
  const fiume = [];
  let x = tra(.4, .6) * L;
  for (let y = L + 100; y >= -100; y -= 250){ fiume.push({x, y}); x = Math.max(.25 * L, Math.min(.75 * L, x + tra(-160, 160))); }
  const xFiume = y => { for (let i = 1; i < fiume.length; i++) if (fiume[i].y <= y) { const a = fiume[i - 1], b = fiume[i], t = (a.y - y) / (a.y - b.y); return a.x + t * (b.x - a.x); } return fiume[fiume.length - 1].x; };
  // strada principale da ovest a est
  const strada = [];
  let y = tra(.35, .6) * L;
  for (let xx = -100; xx <= L + 100; xx += 300){ strada.push({x: xx, y}); y = Math.max(.25 * L, Math.min(.7 * L, y + tra(-110, 110))); }
  const ponte = incrocio(strada, fiume);
  // il paese, su un lato del fiume
  const ovest = r() < .5;
  const xPaese = ovest ? tra(.12, .2) * L : tra(.8, .88) * L;
  const segStrada = xx => { for (let i = 1; i < strada.length; i++) if (strada[i].x >= xx) { const a = strada[i - 1], b = strada[i], t = (xx - a.x) / (b.x - a.x); return a.y + t * (b.y - a.y); } return strada[strada.length - 1].y; };
  const paese = {x: xPaese, y: segStrada(xPaese)};
  const edifici = [];
  for (let t = 0; t < 300 && edifici.length < 8; t++){
    const p = {x: paese.x + tra(-170, 170), y: paese.y + tra(-150, 150)};
    if (distLinea(p, strada) > 30 && edifici.every(e => distanza(e, p) > 55)) edifici.push(p);
  }
  let chiesa;
  for (let t = 0; t < 200; t++){
    const p = {x: paese.x + tra(-120, 120), y: paese.y + tra(-120, 120)};
    if (distLinea(p, strada) > 45 && edifici.every(e => distanza(e, p) > 60)){ chiesa = p; break; }
  }
  chiesa = chiesa || {x: paese.x, y: paese.y + 90};
  // seconda strada: dal paese verso nord o verso sud
  const versoNord = paese.y < L / 2;
  const strada2 = [{x: paese.x, y: paese.y}];
  for (let k = 1; k <= 5; k++){
    const p = strada2[k - 1];
    strada2.push({x: Math.max(.05 * L, Math.min(.95 * L, p.x + tra(-120, 120) + (ovest ? 30 : -30))), y: p.y + (versoNord ? 1 : -1) * L / 4});
  }
  // la cascina, lungo la seconda strada
  const pc = strada2[2], cascina = {x: pc.x + (r() < .5 ? -60 : 60), y: pc.y};
  // la vetta e il rifugio, dall'altra parte del fiume
  const lato2 = ovest ? [.72, .92] : [.08, .28];
  const vetta = {x: tra(...lato2) * L, y: (versoNord ? tra(.1, .25) : tra(.75, .9)) * L, quota: 1100 + r.intero(50) * 10};
  const rifugio = {x: vetta.x + (ovest ? -1 : 1) * tra(150, 260), y: vetta.y + (vetta.y > L / 2 ? -1 : 1) * tra(250, 380)};
  // sentiero: dalla strada principale (dopo il ponte) al rifugio e alla vetta
  const xPartenza = ovest ? Math.min(L * .95, (ponte ? ponte.x : L / 2) + tra(250, 450)) : Math.max(L * .05, (ponte ? ponte.x : L / 2) - tra(250, 450));
  const partenza = {x: xPartenza, y: segStrada(xPartenza)};
  const meta = {x: (partenza.x + rifugio.x) / 2 + tra(-150, 150), y: (partenza.y + rifugio.y) / 2};
  const sentiero = [partenza, meta, rifugio, {x: (rifugio.x + vetta.x) / 2 + tra(-60, 60), y: (rifugio.y + vetta.y) / 2}, vetta];
  // ferrovia: quasi dritta, lontano dal paese
  const yFer = (versoNord ? tra(.85, .93) : tra(.07, .15)) * L;
  const ferrovia = [{x: -100, y: yFer + tra(-60, 60)}, {x: L / 2, y: yFer}, {x: L + 100, y: yFer + tra(-60, 60)}];
  // lago e boschi lontani da tutto il resto
  const libero = (p, m) => distLinea(p, fiume) > m && distLinea(p, strada) > m && distLinea(p, strada2) > m * .7 && distLinea(p, sentiero) > m * .6 && distLinea(p, ferrovia) > m * .7 && distanza(p, paese) > 350 && distanza(p, vetta) > 200 && distanza(p, rifugio) > 150 && p.x > 150 && p.x < L - 150 && p.y > 150 && p.y < L - 150;
  let lago = null;
  for (let t = 0; t < 400 && !lago; t++){ const p = {x: tra(.1, .9) * L, y: tra(.1, .9) * L}; if (libero(p, 230)) lago = {x: p.x, y: p.y, rx: tra(110, 170), ry: tra(70, 110)}; }
  const boschi = [];
  for (let t = 0; t < 600 && boschi.length < 4; t++){
    const c = {x: tra(.08, .92) * L, y: tra(.08, .92) * L}, raggio = tra(130, 230);
    if (!libero(c, raggio * .8) || (lago && distanza(c, lago) < raggio + 220) || boschi.some(b => distanza(b, c) < b.raggio + raggio + 60)) continue;
    const punti = Array.from({length: 11}, (_, k) => { const a = k / 11 * Math.PI * 2, rr = raggio * tra(.7, 1.1); return {x: c.x + rr * Math.cos(a), y: c.y + rr * Math.sin(a)}; });
    boschi.push({x: c.x, y: c.y, raggio, punti});
  }
  // sorgente: al margine di un bosco, oppure da sola
  const b0 = boschi[0];
  const sorgente = b0 ? {x: b0.x + b0.raggio * 1.15, y: b0.y} : {x: L * .5, y: L * .2};

  const luoghi = [
    {id: "chiesa", tipo: "chiesa", nome: "la chiesa", ...chiesa},
    {id: "rifugio", tipo: "rifugio", nome: "il rifugio", ...rifugio},
    {id: "vetta", tipo: "vetta", nome: `la vetta (quota ${vetta.quota})`, ...vetta},
    {id: "cascina", tipo: "edificio", nome: "la cascina", ...cascina},
    {id: "sorgente", tipo: "sorgente", nome: "la sorgente", ...sorgente},
    ...(ponte ? [{id: "ponte", tipo: "ponte", nome: "il ponte", x: ponte.x, y: ponte.y}] : []),
    ...(lago ? [{id: "lago", tipo: "lago", nome: "il lago", x: lago.x, y: lago.y}] : []),
  ];
  return {lato: L, fiume, strada, strada2, sentiero, ferrovia, ponte, paese, edifici, chiesa, cascina, vetta, rifugio, sorgente, lago, boschi, luoghi, xFiume};
}

// ---------- disegno ----------
const f = v => Math.round(v * 100) / 100;

function simbolo(tipo, X, Y, extra = {}){
  switch (tipo){
    case "chiesa": return `<g><circle cx="${f(X)}" cy="${f(Y)}" r="1.1" fill="#fff" stroke="#111" stroke-width=".35"/><line x1="${f(X)}" y1="${f(Y - 1.1)}" x2="${f(X)}" y2="${f(Y - 3.4)}" stroke="#111" stroke-width=".35"/><line x1="${f(X - .8)}" y1="${f(Y - 2.6)}" x2="${f(X + .8)}" y2="${f(Y - 2.6)}" stroke="#111" stroke-width=".35"/></g>`;
    case "edificio": return `<rect x="${f(X - .8)}" y="${f(Y - .8)}" width="1.6" height="1.6" fill="#111"/>`;
    case "rifugio": return `<polygon points="${f(X - 1.3)},${f(Y + 1)} ${f(X - 1.3)},${f(Y - .3)} ${f(X)},${f(Y - 1.5)} ${f(X + 1.3)},${f(Y - .3)} ${f(X + 1.3)},${f(Y + 1)}" fill="#d32f2f" stroke="#111" stroke-width=".3"/>`;
    case "sorgente": return `<g><circle cx="${f(X)}" cy="${f(Y)}" r=".85" fill="#1f78c8"/><path d="M${f(X + .8)} ${f(Y)} q.8 -.6 1.6 0 t1.6 0" fill="none" stroke="#1f78c8" stroke-width=".35"/></g>`;
    case "vetta": return `<g><polygon points="${f(X)},${f(Y - 1.3)} ${f(X + 1.2)},${f(Y + .8)} ${f(X - 1.2)},${f(Y + .8)}" fill="#111"/><text x="${f(X + 1.8)}" y="${f(Y + .9)}" font-size="2.4" fill="#111">${extra.quota ?? ""}</text></g>`;
    case "ponte": { const a = (extra.ang ?? 0) * 180 / Math.PI; return `<g transform="rotate(${f(-a)} ${f(X)} ${f(Y)})"><path d="M${f(X - 1.8)} ${f(Y - 1.5)} l.5 .5 h2.6 l.5 -.5 M${f(X - 1.8)} ${f(Y + 1.5)} l.5 -.5 h2.6 l.5 .5" fill="none" stroke="#111" stroke-width=".35"/></g>`; }
    default: return "";
  }
}

let contatore = 0;
// opzioni:
//   scala      25000 = 1:25.000
//   centro     {x, y} in metri (default il centro del territorio)
//   mm         lato della carta in mm (default 100)
//   segni      [{x, y, testo}] emoji sopra la carta, in metri
//   scalaGrafica  true: barretta della scala sotto la carta (default true)
//   scritta    true: «Scala 1:25.000» sotto la carta (default true)
export function cartaSvg(t, {scala = 25000, centro = {x: LATO / 2, y: LATO / 2}, mm = 100, segni = [], scalaGrafica = true, scritta = true} = {}){
  const k = 1000 / scala, x0 = centro.x - mm / 2 / k, y1 = centro.y + mm / 2 / k;
  const X = x => (x - x0) * k, Y = y => (y1 - y) * k;
  const linea = l => l.map((p, i) => `${i ? "L" : "M"}${f(X(p.x))} ${f(Y(p.y))}`).join("");
  const id = `clip${++contatore}`, piede = scalaGrafica || scritta ? 13 : 0;
  let s = `<svg viewBox="0 0 ${mm} ${mm + piede}" class="carta-svg" role="img" aria-label="Carta topografica in scala 1:${scala.toLocaleString("it-IT")}" data-scala="${scala}" data-x0="${f(x0)}" data-y1="${f(y1)}" font-family="system-ui, sans-serif">`;
  s += `<defs><clipPath id="${id}"><rect x="0" y="0" width="${mm}" height="${mm}"/></clipPath></defs>`;
  s += `<rect x="0" y="0" width="${mm}" height="${mm}" fill="#fbf8ef"/><g clip-path="url(#${id})">`;
  for (const b of t.boschi){
    s += `<path d="${linea([...b.punti, b.punti[0]])}Z" fill="#cfe6c2" stroke="#7fb36b" stroke-width=".25"/>`;
    for (let i = 0; i < 9; i++){ const a = i * 2.4, rr = b.raggio * (.25 + .5 * ((i * 7) % 5) / 5); s += `<circle cx="${f(X(b.x + rr * Math.cos(a)))}" cy="${f(Y(b.y + rr * Math.sin(a)))}" r=".55" fill="none" stroke="#5c9a4a" stroke-width=".25"/>`; }
  }
  if (t.lago) s += `<ellipse cx="${f(X(t.lago.x))}" cy="${f(Y(t.lago.y))}" rx="${f(t.lago.rx * k)}" ry="${f(t.lago.ry * k)}" fill="#a9d6f0" stroke="#1f78c8" stroke-width=".3"/>`;
  s += `<path d="${linea(t.fiume)}" fill="none" stroke="#1f78c8" stroke-width=".9" stroke-linejoin="round"/>`;
  s += `<path d="${linea(t.ferrovia)}" fill="none" stroke="#111" stroke-width=".8"/><path d="${linea(t.ferrovia)}" fill="none" stroke="#fff" stroke-width=".35" stroke-dasharray="1.6 1.6"/>`;
  s += `<path d="${linea(t.sentiero)}" fill="none" stroke="#111" stroke-width=".35" stroke-dasharray="1.2 .8" stroke-linejoin="round"/>`;
  for (const l of [t.strada2, t.strada]) s += `<path d="${linea(l)}" fill="none" stroke="#111" stroke-width="1.3" stroke-linejoin="round"/><path d="${linea(l)}" fill="none" stroke="#f6d36a" stroke-width=".75" stroke-linejoin="round"/>`;
  if (t.ponte) s += simbolo("ponte", X(t.ponte.x), Y(t.ponte.y), {ang: t.ponte.ang});
  for (const e of t.edifici) s += simbolo("edificio", X(e.x), Y(e.y));
  s += simbolo("edificio", X(t.cascina.x), Y(t.cascina.y));
  s += simbolo("chiesa", X(t.chiesa.x), Y(t.chiesa.y));
  s += simbolo("rifugio", X(t.rifugio.x), Y(t.rifugio.y));
  s += simbolo("sorgente", X(t.sorgente.x), Y(t.sorgente.y));
  s += simbolo("vetta", X(t.vetta.x), Y(t.vetta.y), {quota: t.vetta.quota});
  for (const g of segni) s += `<text x="${f(X(g.x))}" y="${f(Y(g.y) + 2)}" font-size="${g.grande ? 7 : 5}" text-anchor="middle">${g.testo}</text>`;
  s += `<g class="misura"></g></g>`;
  s += `<rect x="0" y="0" width="${mm}" height="${mm}" fill="none" stroke="#26241f" stroke-width=".5"/>`;
  // nord
  s += `<g transform="translate(${mm - 5} 6)"><polygon points="0,-4 2.2,2 0,.8 -2.2,2" fill="#c62828"/><text x="0" y="6" font-size="3" font-weight="700" text-anchor="middle" fill="#c62828">N</text></g>`;
  if (scalaGrafica){
    const passo = {10000: 100, 25000: 250, 50000: 500}[scala] || scala / 100;   // metri in 1 cm
    const y = mm + 5;
    for (let i = 0; i < 4; i++) s += `<rect x="${2 + i * 10}" y="${y}" width="10" height="1.6" fill="${i % 2 ? "#fff" : "#26241f"}" stroke="#26241f" stroke-width=".25"/>`;
    for (let i = 0; i <= 4; i += 2) s += `<text x="${2 + i * 10}" y="${y + 5}" font-size="2.6" text-anchor="middle" fill="#26241f">${i * passo >= 1000 ? (i * passo / 1000).toLocaleString("it-IT") + " km" : i * passo + (i === 4 ? " m" : "")}</text>`;
  }
  if (scritta) s += `<text x="${mm - 1}" y="${mm + 8}" font-size="3.2" font-weight="700" text-anchor="end" fill="#26241f">Scala 1:${scala.toLocaleString("it-IT")}</text>`;
  return s + `</svg>`;
}

// Il simbolo da solo, in un riquadro (per la legenda e per i quiz)
export function simboloSvg(tipo){
  let s = `<svg viewBox="0 0 16 10" class="simbolo-svg" role="img" aria-label="Simbolo">`;
  s += `<rect width="16" height="10" fill="#fbf8ef"/>`;
  const riga = "M1 5 H15";
  switch (tipo){
    case "strada": s += `<path d="${riga}" stroke="#111" stroke-width="1.3"/><path d="${riga}" stroke="#f6d36a" stroke-width=".75"/>`; break;
    case "sentiero": s += `<path d="${riga}" stroke="#111" stroke-width=".35" stroke-dasharray="1.2 .8"/>`; break;
    case "ferrovia": s += `<path d="${riga}" stroke="#111" stroke-width=".8"/><path d="${riga}" stroke="#fff" stroke-width=".35" stroke-dasharray="1.6 1.6"/>`; break;
    case "fiume": s += `<path d="M1 6 C5 3 9 8 15 4" fill="none" stroke="#1f78c8" stroke-width=".9"/>`; break;
    case "lago": s += `<ellipse cx="8" cy="5" rx="5.5" ry="3" fill="#a9d6f0" stroke="#1f78c8" stroke-width=".3"/>`; break;
    case "bosco": s += `<path d="M2 3 Q8 0 14 3 Q15.5 7 12 8.5 Q6 10 2.5 8 Q.5 5 2 3Z" fill="#cfe6c2" stroke="#7fb36b" stroke-width=".25"/><circle cx="5" cy="5" r=".55" fill="none" stroke="#5c9a4a" stroke-width=".25"/><circle cx="8.5" cy="4" r=".55" fill="none" stroke="#5c9a4a" stroke-width=".25"/><circle cx="11" cy="6.3" r=".55" fill="none" stroke="#5c9a4a" stroke-width=".25"/>`; break;
    case "ponte": s += `<path d="M1 5 H15" stroke="#111" stroke-width="1.3"/><path d="M1 5 H15" stroke="#f6d36a" stroke-width=".75"/><path d="M8 0 V10" stroke="#1f78c8" stroke-width=".9"/>` + simbolo("ponte", 8, 5, {ang: 0}); break;
    default: s += simbolo(tipo, 8, 5.5, {quota: 1240});
  }
  return s + `</svg>`;
}

// Dove ha toccato chi gioca, in metri sul terreno
export function inMetri(svg, e){
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const p = pt.matrixTransform(svg.getScreenCTM().inverse());
  const k = 1000 / Number(svg.dataset.scala);
  return {x: Number(svg.dataset.x0) + p.x / k, y: Number(svg.dataset.y1) - p.y / k, mmX: p.x, mmY: p.y};
}

// Righello: primo tocco = inizio, secondo tocco = fine; mostra la lunghezza in cm di carta.
// Un terzo tocco ricomincia. onMisura(cm) dopo ogni misura.
export function misuratore(svg, onMisura = () => {}){
  const g = svg.querySelector(".misura");
  let a = null, attivo = true;
  const segno = (x, y) => `<circle cx="${f(x)}" cy="${f(y)}" r=".9" fill="#c9581f" stroke="#fff" stroke-width=".3"/>`;
  svg.addEventListener("click", e => {
    if (!attivo) return;
    const p = inMetri(svg, e);
    if (!a || a.fatto){ a = {x: p.mmX, y: p.mmY}; g.innerHTML = segno(a.x, a.y); return; }
    const cm = Math.hypot(p.mmX - a.x, p.mmY - a.y) / 10;
    const ang = Math.atan2(p.mmY - a.y, p.mmX - a.x);
    let tacche = "";
    for (let mm = 0; mm <= cm * 10; mm++){
      const tx = a.x + Math.cos(ang) * mm, ty = a.y + Math.sin(ang) * mm, l = mm % 10 === 0 ? 1.6 : mm % 5 === 0 ? 1.1 : .6;
      tacche += `<line x1="${f(tx)}" y1="${f(ty)}" x2="${f(tx - Math.sin(ang) * l)}" y2="${f(ty + Math.cos(ang) * l)}" stroke="#c9581f" stroke-width=".2"/>`;
    }
    g.innerHTML = `<line x1="${f(a.x)}" y1="${f(a.y)}" x2="${f(p.mmX)}" y2="${f(p.mmY)}" stroke="#c9581f" stroke-width=".45"/>${tacche}${segno(a.x, a.y)}${segno(p.mmX, p.mmY)}`;
    a.fatto = true;
    onMisura(cm);
  });
  return {attiva(v){ attivo = v; if (!v){ g.innerHTML = ""; a = null; } }, pulisci(){ g.innerHTML = ""; a = null; }};
}

export const cm = v => v.toLocaleString("it-IT", {minimumFractionDigits: 1, maximumFractionDigits: 1});
export const metriPerCm = scala => scala / 100;
