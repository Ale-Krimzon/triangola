// Lezione 19.3 · Allenamento «Dalla Terra al foglio» (da soli)
import {casuale} from "../motore/caso.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {scelta} from "./19-comune.js";

const DOMANDE = r => [
  scelta(r, "Perché nessuna carta può essere perfetta?", "Perché una superficie curva non si stende su un foglio piatto senza deformarla",
    ["Perché la Terra si muove", "Perché i satelliti sbagliano", "Perché la carta si restringe con l'umidità"],
    "Come la buccia di un'arancia: per stenderla piatta bisogna strapparla o allargarla. Ogni proiezione sceglie cosa deformare."),
  scelta(r, "Per camminare con carta e bussola, che proiezione serve?", "Conforme: tiene giusti gli angoli",
    ["Equivalente: tiene giuste le aree", "Una qualsiasi", "Nessuna: si usa il globo"],
    "Con la bussola si misurano angoli: serve una proiezione <b>conforme</b>, come la UTM delle carte topografiche."),
  scelta(r, "Perché la Terra, nella proiezione UTM, è divisa in fusi?", "Per tenere piccole le deformazioni: lontano dal meridiano centrale crescono",
    ["Per i fusi orari", "Perché le carte sono stampate a strisce", "Per separare le nazioni"],
    "Il cilindro tocca la Terra lungo un meridiano: lì la carta è quasi perfetta, lontano si deforma. Per questo si usano fusi larghi 6°."),
  scelta(r, "In che fuso UTM è la Marsica?", "33", ["32", "34", "12"], "L'Italia è nei fusi 32, 33 e 34. La Marsica (circa 13°30' E) è nel fuso <b>33</b>, che va da 12° a 18° Est."),
  scelta(r, "Su una carta 1:25 000 di una valle, le deformazioni della proiezione…", "Sono così piccole che non contano per camminare",
    ["Spostano gli azimut di 10°", "Raddoppiano le distanze", "Cambiano le quote"],
    "Su un pezzo piccolo di terreno la deformazione è piccolissima: angoli e distanze si misurano sulla carta senza pensarci."),
];

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: r.mescola(DOMANDE(r)), minimo: 3});
}
