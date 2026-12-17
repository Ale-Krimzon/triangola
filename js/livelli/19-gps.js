// Lezione 19.6 · Allenamento «Il GPS dice, la carta mostra» (da soli)
import {casuale} from "../motore/caso.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {scelta} from "./19-comune.js";

const DOMANDE = r => [
  scelta(r, "Il GPS del telefono, all'aperto e con il cielo libero, di quanto sbaglia di solito?", "Di qualche metro",
    ["Di qualche centimetro", "Di qualche chilometro", "Non sbaglia mai"],
    "All'aperto l'errore è di qualche metro. Sotto gli alberi fitti, in una valle stretta o vicino alle pareti può diventare di decine di metri."),
  scelta(r, "Il GPS ti dice dove sei. Cosa NON ti dice?", "Se tra te e la meta c'è un burrone o un torrente",
    ["La tua posizione", "Le tue coordinate", "In che direzione ti stai muovendo, se cammini"],
    "Il GPS dà un numero; il terreno lo mostra la carta. Per questo si usa <b>insieme</b> a carta e bussola."),
  scelta(r, "Vuoi riportare sulla carta la posizione del GPS. Cosa imposti prima nel GPS?", "Coordinate UTM con lo stesso datum della carta",
    ["La lingua italiana", "Il nord magnetico", "La massima luminosità"],
    "UTM e lo stesso datum della carta: così Est e Nord si leggono direttamente sul reticolato chilometrico."),
  scelta(r, "Il GPS ti mette dall'altra parte del torrente, ma tu vedi bene il ponte proprio davanti. Di cosa ti fidi?", "Di quello che vedi: e ricontrolli il datum e il segnale",
    ["Del GPS, sempre", "Di nessuno dei due: torni a casa", "Del primo passante"],
    "Se il GPS non torna con il terreno, fidati prima di ciò che vedi, poi cerca l'errore (datum, segnale debole)."),
  scelta(r, "In montagna non c'è rete. Il GPS funziona?", "Sì: il GPS ascolta i satelliti, non la rete del telefono",
    ["No, mai", "Solo con il Wi-Fi", "Solo di notte"],
    "Il GPS funziona anche senza rete. Quello che non funziona sono le mappe da scaricare: scaricale prima di partire."),
  scelta(r, "Il telefono è al 15% e siete ancora lontani. Cosa fai?", "Spengo il GPS quando non serve e segno sulla carta dove sono",
    ["Lo lascio acceso per sicurezza", "Ascolto musica per stare tranquillo", "Non serve fare niente"],
    "Il GPS consuma tanto. Segna la posizione sulla carta ogni tanto e tieni la batteria per le emergenze."),
];

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: r.mescola(DOMANDE(r)), minimo: 4});
}
