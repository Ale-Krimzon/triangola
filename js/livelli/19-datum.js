// Lezione 19.5 · Allenamento «Che datum ha la mia carta?» (da soli)
import {casuale} from "../motore/caso.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {scelta} from "./19-comune.js";

const DOMANDE = r => [
  scelta(r, "Che cos'è il datum di una carta?", "Il sistema di riferimento rispetto a cui sono misurate le coordinate",
    ["La data in cui è stata stampata", "La scala della carta", "La declinazione magnetica"],
    "Il datum dice che forma si usa per la Terra (l'ellissoide) e come è appoggiata sulla Terra vera. Le coordinate valgono solo con il loro datum."),
  scelta(r, "Sulla carta le coordinate sono in <b>UTM-ED50</b>; il GPS è impostato su <b>WGS84</b>. Cosa può succedere?", "Il punto può finire spostato anche di un centinaio di metri",
    ["Niente: sono uguali", "Il punto finisce in un altro continente", "Cambia solo la quota"],
    "Tra ED50 e WGS84, in Italia, lo stesso punto ha numeri diversi: lo spostamento può arrivare a un centinaio di metri e più. Bisogna usare lo stesso datum."),
  scelta(r, "Che sistema usa il GPS del telefono?", "WGS84", ["Roma40", "ED50", "Gauss-Boaga"], "GPS e mappe del telefono usano il <b>WGS84</b>."),
  scelta(r, "Qual è oggi il sistema di riferimento ufficiale italiano?", "ETRF2000 (RDN2008)", ["Roma40", "ED50", "Bessel su Genova"],
    "Dal 2011 è l'<b>ETRF2000</b>, detto anche RDN2008. Per chi cammina coincide con il WGS84 (meno di un metro di differenza)."),
  scelta(r, "Le coordinate <b>Gauss-Boaga</b> che datum usano?", "Roma40", ["WGS84", "ED50", "ETRF2000"],
    "Gauss-Boaga è la rappresentazione del vecchio sistema nazionale <b>Roma40</b>, usato da molte carte IGM e regionali."),
  scelta(r, "Dove guardi per sapere il datum della tua carta?", "Nelle scritte a margine della carta",
    ["Sulla bussola", "Nella legenda dei sentieri", "Non si può sapere"], "A margine delle carte topografiche c'è scritto il sistema di riferimento (il datum) e il tipo di coordinate."),
];

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: r.mescola(DOMANDE(r)), minimo: 4});
}
