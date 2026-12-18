// Zoom e spostamento di un'immagine con le dita (carte della sezione 20, Bussola da carta).
//   - due dita: allargare/stringere per lo zoom, trascinare per spostare (sempre);
//   - un dito: trascinare sposta la carta, toccare senza muoversi è un «tocco» (onTocco), doppio tocco ingrandisce;
//     se lasciaUnDito(e) dice true, il dito è lasciato a chi sta sotto (per esempio la bussola in modo «Lavora»);
//   - rotellina del mouse sul computer; pulsanti + − e «Adatta».
// Il contenuto (un elemento) si ingrandisce con una trasformazione CSS: chi sta dentro calcola le coordinate con
// getScreenCTM() (per gli SVG) e resta giusto a qualsiasi zoom.
//
//   const zp = zoomPan(contenitore, contenuto, {onTocco(e), lasciaUnDito(e), onCambia(scala)});
//   zp.scala, zp.pizzico (true mentre ci sono due dita), zp.adatta(), zp.centro() → {x, y} in pixel del contenitore

export function zoomPan(box, dentro, { onTocco = null, lasciaUnDito = () => false, onCambia = () => {}, max = 8 } = {}) {
  box.classList.add('zp-box');
  dentro.classList.add('zp-dentro');
  const tasti = document.createElement('div');
  tasti.className = 'zp-tasti';
  tasti.innerHTML = `<button class="btn piccolo" data-z="in" aria-label="Ingrandisci">+</button><button class="btn piccolo" data-z="out" aria-label="Rimpicciolisci">−</button><button class="btn piccolo" data-z="fit" aria-label="Adatta: vedi tutta la carta">⤢</button>`;
  box.append(tasti);

  let s = 1, tx = 0, ty = 0;
  const applica = () => {
    // il contenuto non esce mai del tutto: i bordi restano dentro il contenitore
    const W = box.clientWidth, H = box.clientHeight;
    tx = Math.min(0, Math.max(W - W * s, tx));
    ty = Math.min(0, Math.max(H - H * s, ty));
    dentro.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
    zp.scala = s;
    onCambia(s);
  };
  const zoomA = (nuova, cx, cy) => {
    nuova = Math.min(max, Math.max(1, nuova));
    // il punto sotto (cx, cy) resta fermo
    tx = cx - ((cx - tx) * nuova) / s;
    ty = cy - ((cy - ty) * nuova) / s;
    s = nuova;
    applica();
  };
  const locale = (e) => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  const dita = new Map();
  let pinch = null, uno = null, ultimoTocco = 0, primoTocco = null;
  box.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.zp-tasti')) return;
    dita.set(e.pointerId, locale(e));
    if (dita.size === 2) {
      const [a, b] = [...dita.values()];
      pinch = { d: Math.hypot(b.x - a.x, b.y - a.y) || 1, s, m: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, tx, ty };
      zp.pizzico = true;
      uno = null;
    } else if (dita.size === 1) {
      if (lasciaUnDito(e)) { uno = null; return; }
      uno = { p: locale(e), tx, ty, mosso: false, t: Date.now(), e };
      try { box.setPointerCapture(e.pointerId); } catch (err) { /* niente */ }
    }
  });
  box.addEventListener('pointermove', (e) => {
    if (!dita.has(e.pointerId)) return;
    dita.set(e.pointerId, locale(e));
    if (pinch && dita.size >= 2) {
      const [a, b] = [...dita.values()];
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const nuova = Math.min(max, Math.max(1, (pinch.s * d) / pinch.d));
      // zoom attorno al centro delle dita di partenza, più lo spostamento del centro
      tx = m.x - ((pinch.m.x - pinch.tx) * nuova) / pinch.s;
      ty = m.y - ((pinch.m.y - pinch.ty) * nuova) / pinch.s;
      s = nuova;
      applica();
      e.preventDefault();
    } else if (uno) {
      const p = locale(e), dx = p.x - uno.p.x, dy = p.y - uno.p.y;
      if (!uno.mosso && Math.hypot(dx, dy) < 8) return;
      uno.mosso = true;
      tx = uno.tx + dx;
      ty = uno.ty + dy;
      applica();
    }
  });
  const fine = (e) => {
    if (!dita.has(e.pointerId)) return;
    dita.delete(e.pointerId);
    if (dita.size < 2 && pinch) {
      pinch = null;
      // il pizzico finisce quando si alzano tutte le dita
      if (!dita.size) setTimeout(() => (zp.pizzico = false), 0);
      uno = null;
      return;
    }
    if (uno && !uno.mosso && e.type === 'pointerup') {
      // doppio tocco = ingrandisci, ma solo se il secondo tocco è vicino al primo (due punti diversi non contano)
      const ora = Date.now(), vicino = primoTocco && Math.hypot(uno.p.x - primoTocco.x, uno.p.y - primoTocco.y) < 30;
      if (ora - ultimoTocco < 300 && vicino) { zoomA(s * 2, uno.p.x, uno.p.y); ultimoTocco = 0; }
      else { ultimoTocco = ora; primoTocco = uno.p; if (onTocco) onTocco(e); }
    }
    uno = null;
    if (!dita.size) zp.pizzico = false;
  };
  box.addEventListener('pointerup', fine);
  box.addEventListener('pointercancel', fine);
  box.addEventListener('wheel', (e) => { e.preventDefault(); const p = locale(e); zoomA(s * (e.deltaY < 0 ? 1.2 : 1 / 1.2), p.x, p.y); }, { passive: false });
  tasti.addEventListener('click', (e) => {
    const z = e.target.closest('[data-z]')?.dataset.z;
    const W = box.clientWidth, H = box.clientHeight;
    if (z === 'in') zoomA(s * 1.5, W / 2, H / 2);
    if (z === 'out') zoomA(s / 1.5, W / 2, H / 2);
    if (z === 'fit') zp.adatta();
  });

  const zp = {
    scala: 1,
    pizzico: false,
    adatta: () => { s = 1; tx = 0; ty = 0; applica(); },
    // il centro di quello che si vede, in coordinate del contenuto non ingrandito (pixel del contenitore)
    centro: () => ({ x: (box.clientWidth / 2 - tx) / s, y: (box.clientHeight / 2 - ty) / s }),
  };
  applica();
  return zp;
}
