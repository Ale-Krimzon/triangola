// Sezione 18 · Ritrovare il sentiero.
//   18.m1 «Il corrimano»: l'esploratore si è perso nella nebbia, a nord (o sud…) di un torrente lungo.
//         Il navigatore non sa dove sia: lo manda verso il torrente (una cosa lunga, che non si può
//         mancare), poi l'esploratore dice cosa vede lì e lo segue fino al ponte 🌉.
//   18.m2 «Mira di lato verso il sentiero» (17-mira.js) e 17.p (17-prova.js) usano la stessa scena.
// Sentieri e torrenti fermano il cammino quando li incontri.

import {missioneCampo} from "./campo-missione.js";
import {dist, vicinoLinea, urtoIn} from "../motore/campo.js";
import {lineaAttraverso, liberaSotto, lunghezza, puntoLungo, libero} from "../motore/scene.js";

const SEGNI = [{icona: "🛖", nome: "il mulino"}, {icona: "🌲", nome: "il grande abete"}, {icona: "⛲", nome: "la fontana"}, {icona: "🪵", nome: "la catasta di legna"}];

// prepara(campo, r): una linea (torrente o sentiero) che attraversa il campo, la meta su di essa,
// due segni riconoscibili lungo la linea e la partenza a distanza dalla linea.
export const scenaLinea = ({tipo, distanza = [250, 450], segni = 2, verso = null}) => (campo, r) => {
  const verticale = r() < .5;
  const l = {tipo, punti: lineaAttraverso(r, {verticale})};
  campo.linee = [l]; liberaSotto(campo, l);
  const L = lunghezza(l), meta = puntoLungo(l, L * (.25 + r() * .5));
  if (!libero(campo, meta, 12)) return false;
  campo.bandiera = meta;
  // segni lungo la linea, lontani dalla meta e tra loro
  const scelti = r.mescola(SEGNI).slice(0, segni);
  const usati = [meta];
  for (const [i, s] of scelti.entries()){
    let ok = false;
    for (let k = 0; k < 30 && !ok; k++){
      const p = puntoLungo(l, L * (.08 + r() * .84)), v = vicinoLinea(l, p);
      const q = {x: p.x + Math.cos(v.dir * Math.PI / 180) * 22, y: p.y - Math.sin(v.dir * Math.PI / 180) * 22};
      if (usati.some(u => dist(u, q) < 220) || urtoIn(campo, q, 6)) continue;
      campo.punti.push({id: `s${i}`, ...s, alto: false, ...q}); usati.push(q); ok = true;
    }
    if (!ok) return false;
  }
  // la partenza: lontana dalla linea
  for (let k = 0; k < 60; k++){
    const p = verso ? verso(meta, l, r) : {x: 80 + r() * 840, y: 80 + r() * 840};
    if (!p) continue;
    const d = vicinoLinea(l, p).d;
    if (d < distanza[0] || d > distanza[1] || !libero(campo, p, 15)) continue;
    campo.partenza = p;
    const v = vicinoLinea(l, p);
    const dx = p.x - v.p.x, dy = p.y - v.p.y;
    // da che parte della linea è (rispetto al nord vero, anche se la carta è ruotata)
    const az = ((Math.atan2(dx, dy) * 180 / Math.PI - campo.X) % 360 + 360) % 360;
    campo.lato = ["nord", "nord-est", "est", "sud-est", "sud", "sud-ovest", "ovest", "nord-ovest"][Math.round(az / 45) % 8];
    return true;
  }
  return false;
};

export const avvia = (el, api) => missioneCampo(el, api, {prefisso: "18.m1", ruotata: false, densita: .12, nascosta: true, titolo: "Il corrimano",
  prepara: scenaLinea({tipo: "torrente"}), arrivo: "Ponte raggiunto",
  esploratore: {nebbia: 70, errore: 3, raggio: 30, bandieraVista: 45, bandieraIcona: "🌉"},
  istruzioniNav: campo => `L'esploratore si è perso nella nebbia: sai solo che è <b>a ${campo.lato}</b> del torrente. Non puoi triangolare (non vede i punti alti). Mandalo verso il <b>torrente</b>, che è lungo e non si può mancare: quando lo trova, fatti dire che cosa vede lì e guidalo lungo il torrente fino al ponte 🌉.`,
  istruzioniEsp: "Ti sei perso nella nebbia e vedi solo a pochi metri. Ascolta il navigatore: prima trova il torrente, poi raccontagli cosa vedi e seguilo fino al ponte 🌉."});
