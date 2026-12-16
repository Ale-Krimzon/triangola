// Sezione 17 · Allenamento «Prima di tutto fermati» (da soli): come comportarsi quando ci si accorge
// di essersi persi. Riferimenti: le raccomandazioni di CAI e Soccorso Alpino (CNSAS).
import {casuale} from "../motore/caso.js";
import {eseguiQuiz, domandaScelta} from "../motore/quiz.js";

const DOMANDE = [
  {testo: "Ti accorgi di non sapere più dove sei. Qual è la prima cosa da fare?", opzioni: [{t: "Fermarsi, stare calmi e pensare", ok: true}, {t: "Camminare più veloce per ritrovare la strada"}, {t: "Correre nella direzione che sembra giusta"}],
    spiega: "Camminare a caso porta solo più lontano. Fermati, respira, e pensa a dove sei passato."},
  {testo: "Siete in tre e vi siete persi. Che cosa fate?", opzioni: [{t: "Restiamo insieme", ok: true}, {t: "Ci dividiamo per cercare in più direzioni"}, {t: "Il più veloce va avanti da solo"}],
    spiega: "Il gruppo resta <b>sempre insieme</b>: dividersi vuol dire avere più persone perse invece di una."},
  {testo: "Hai il diario dei tratti e sai da dove sei passato. Che cosa conviene?", opzioni: [{t: "Tornare indietro fino all'ultimo punto sicuro che conosci", ok: true}, {t: "Andare avanti sperando di trovare qualcosa"}, {t: "Tagliare per il bosco verso valle"}],
    spiega: "L'ultimo punto che riconosci sulla carta è il più sicuro: ci torni con i tratti al contrario (il bianco nella casa) e da lì riparti."},
  {testo: "Per scendere più in fretta, conviene seguire un torrente o un canalone verso valle?", opzioni: [{t: "No: spesso finiscono su salti e pareti", ok: true}, {t: "Sì: l'acqua porta sempre in paese"}, {t: "Sì, ma solo di notte"}],
    spiega: "Torrenti e canaloni sembrano strade, ma possono finire su salti di roccia o cascate. Un torrente si usa come corrimano solo se sulla carta vedi che è sicuro."},
  {testo: "Sta facendo buio e non hai ritrovato il sentiero. Che cosa fai?", opzioni: [{t: "Mi fermo in un posto riparato e chiedo aiuto", ok: true}, {t: "Continuo a camminare con la torcia del telefono"}, {t: "Provo una scorciatoia"}],
    spiega: "Al buio non si vedono né il terreno né i punti di riferimento: ci si ferma, ci si copre e si chiede aiuto."},
  {testo: "Siete in difficoltà davvero (persi e al buio, o qualcuno si è fatto male). Quale numero chiamate?", opzioni: [{t: "Il 112", ok: true}, {t: "Nessuno, ce la caviamo da soli"}, {t: "Si aspetta di essere a casa"}],
    spiega: "Il <b>112</b> è il numero unico di emergenza. CAI e Soccorso Alpino ricordano di non esitare a chiamarlo quando la difficoltà è reale."},
  {testo: "Avete chiamato il 112. E adesso?", opzioni: [{t: "Restiamo dove siamo, raggiungibili al telefono, e ci facciamo vedere", ok: true}, {t: "Ci rimettiamo in cammino per andare incontro ai soccorsi"}, {t: "Spegniamo il telefono per risparmiare la batteria e partiamo"}],
    spiega: "Dopo la chiamata non ci si muove (se non te lo dicono loro), si tiene il telefono acceso e raggiungibile e ci si rende visibili: così i soccorritori vi trovano prima."},
];

export function avvia(el, api){
  const r = casuale();
  eseguiQuiz(el, api, {domande: DOMANDE.map(d => domandaScelta(r, d)), minimo: 6});
}
