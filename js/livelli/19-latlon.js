// Lezione 19.2 · Allenamento «Latitudine e longitudine» (da soli)
import {casuale} from "../motore/caso.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {scelta} from "./19-comune.js";

const DOMANDE = r => [
  scelta(r, "Che cosa dice la <b>latitudine</b>?", "Quanto sei a nord o a sud dell'equatore",
    ["Quanto sei a est o a ovest di Greenwich", "A che quota sei", "Quanto sei lontano dal polo magnetico"],
    "La latitudine va da 0° (equatore) a 90° (poli), Nord o Sud. Si legge sui paralleli."),
  scelta(r, "Che cosa dice la <b>longitudine</b>?", "Quanto sei a est o a ovest del meridiano di Greenwich",
    ["Quanto sei a nord dell'equatore", "Quanto è lungo il sentiero", "L'ora del posto"],
    "La longitudine va da 0° a 180°, Est o Ovest, a partire dal meridiano di Greenwich (Londra). Si legge sui meridiani."),
  scelta(r, "Avezzano è a circa 42°02' N e 13°26' E. Quale numero è la latitudine?", "42°02' N",
    ["13°26' E", "Tutti e due", "Nessuno dei due"], "Prima si dice la latitudine (Nord o Sud), poi la longitudine (Est o Ovest)."),
  scelta(r, "Più o meno, tra che latitudini sta l'Italia?", "Tra circa 36° e 47° Nord",
    ["Tra circa 6° e 19° Nord", "Tra circa 60° e 70° Nord", "Tra circa 36° e 47° Sud"],
    "L'Italia va da circa 36° N (Lampedusa) a 47° N (Alto Adige). La longitudine invece è tra circa 6° e 19° Est."),
  scelta(r, "Ti sposti di un grado di longitudine verso est, in Italia centrale. Quanta strada fai, più o meno?", "Circa 83 km",
    ["Circa 111 km", "Circa 1,85 km", "Circa 360 km"],
    "I gradi di longitudine si accorciano verso i poli: all'equatore sono circa 111 km, a 42° di latitudine circa <b>83 km</b>."),
  scelta(r, "Sali verso nord di un grado di latitudine. Quanta strada fai?", "Circa 111 km",
    ["Circa 83 km", "Circa 1 km", "Dipende dalla longitudine"], "Un grado di latitudine è sempre circa <b>111 km</b>."),
];

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: r.mescola(DOMANDE(r)), minimo: 4});
}
