// Pezzi comuni agli allenamenti dell'Approfondimento (sezione 19).
import {domandaScelta} from "../motore/quiz.js";

// Una domanda a scelta con le opzioni sbagliate tutte diverse tra loro e dalla giusta
export function scelta(r, testo, giusta, sbagliate, spiega, figura = ""){
  const altre = [...new Set(sbagliate.map(String))].filter(t => t !== String(giusta)).slice(0, 3);
  return domandaScelta(r, {testo, figura, opzioni: [{t: String(giusta), ok: true}, ...altre.map(t => ({t}))], spiega});
}
export const tre = g => String(((Math.round(g) % 360) + 360) % 360).padStart(3, "0");
// angoli in gradi e primi: 4.1666 → «4°10'»
export function gp(gradi){
  const s = gradi < 0 ? "−" : "", t = Math.round(Math.abs(gradi) * 60);
  return `${s}${Math.floor(t / 60)}°${String(t % 60).padStart(2, "0")}'`;
}
// numeri grandi con lo spazio tra le migliaia, come sulle carte: 4655300 → «4 655 300»
export const mil = v => Math.round(v).toLocaleString("it-IT").replace(/\./g, " ");
