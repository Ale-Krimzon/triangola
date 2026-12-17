// Lezione 19.8 · Allenamento «Cosa fai adesso?» (da soli): situazioni da escursione, passo dopo passo.
import {casuale} from "../motore/caso.js";
import {eseguiQuiz} from "../motore/quiz.js";
import {scelta} from "./19-comune.js";

const DOMANDE = r => [
  scelta(r, "Camminando vi accorgete che il sentiero non è quello della carta. Qual è la prima cosa da fare?", "Fermarsi tutti insieme e stare calmi",
    ["Camminare più veloce per recuperare", "Dividersi per cercare la strada", "Tornare indietro di corsa"],
    "Prima ci si <b>ferma</b>, insieme. Un errore fatto di corsa diventa due errori."),
  scelta(r, "Vi siete fermati. Come cominciate a capire dove siete?", "Pensando all'ultimo punto sicuro e a quanta strada avete fatto da lì",
    ["Chiedendo al GPS e basta", "Scegliendo il sentiero più bello", "Aspettando che passi qualcuno"],
    "Ultimo punto sicuro, tempo e velocità (sezione 15), direzione: così si stringe la zona dove potete essere."),
  scelta(r, "Vedete due cime che riconoscete sulla carta. Cosa fate?", "Una triangolazione: misurate gli azimut e tracciate le rette",
    ["Andate verso la più alta", "Le ignorate", "Fotografate e basta"], "Due o tre punti riconoscibili bastano per la triangolazione (sezione 8)."),
  scelta(r, "Non capite dove siete, ma sapete che a valle, verso est, corre una strada lunga. Cosa fate?", "Andate verso la strada mirando un po' di lato, poi la seguite",
    ["Tagliate dritti per il bosco verso il punto d'arrivo", "Salite in cima per vedere meglio, anche se è ripido", "Restate fermi per sempre"],
    "Una strada lunga è un <b>corrimano</b> sicuro: ci si arriva con la mira di lato (sezione 18) e si sa da che parte girare."),
  scelta(r, "Sta per fare buio, comincia la nebbia e un compagno ha freddo. Non sapete dove andare. Cosa fate?", "Chiamate il 112",
    ["Continuate a camminare al buio", "Aspettate domani senza dire niente a nessuno", "Mandate il più veloce a cercare aiuto da solo"],
    "Buio, nebbia, freddo e nessuna strada sicura: è il momento di chiamare il <b>112</b>. Il gruppo resta insieme."),
  scelta(r, "Al 112, cosa dite?", "Chi siete, quanti siete, cosa è successo e dove siete",
    ["Solo «aiuto»", "Il nome del capo e basta", "Niente: aspettate che vi trovino"],
    "Chi, quanti, cosa è successo, e dove: le coordinate del GPS o cosa vedete intorno. Poi restate dove siete e tenete il telefono acceso."),
  scelta(r, "Avete chiamato il 112 e vi hanno detto di aspettare i soccorsi. Cosa fate?", "Restiamo dove siamo, al riparo, e teniamo il telefono acceso risparmiando la batteria",
    ["Ci spostiamo per andargli incontro", "Spegniamo il telefono", "Ci separiamo per farci vedere meglio"],
    "Se vi spostate, i soccorsi vi cercano nel posto sbagliato. Restate fermi, insieme, al riparo, e raggiungibili."),
];

export function avvia(el, api){
  const r = casuale();
  const d = DOMANDE(r);
  eseguiQuiz(el, api, {domande: d, minimo: 5});
}
