// Le carte vere della sezione 20 «Dal disegno alla carta reale».
// Ogni carta è un'immagine (in /carte) più la sua descrizione qui sotto. Le immagini NON si scaricano con il
// sito: si scaricano solo quando si apre un livello che le usa, e chi gioca sceglie se tenerle offline.
// Come aggiungere una carta, passo per passo: carte/LEGGIMI.md
//
// Campi di una carta:
//   id            nome breve, senza spazi (es. 'marsica-forme')
//   nome          nome per chi gioca (es. 'Massa d'Albe e Forme')
//   file          percorso dell'immagine, dentro /carte (jpg, png o webp)
//   larghezza, altezza   dimensioni dell'immagine in pixel
//   metriPerPixel quanti metri sul terreno vale un pixel dell'immagine
//   scala         la scala della carta stampata (es. 25000 per 1:25 000): serve per i centimetri del righello
//   nord          di quanti gradi il nord vero è girato rispetto al lato alto dell'immagine (in senso orario; 0 se
//                 il nord è in alto)
//   declinazione  declinazione magnetica di oggi, in gradi (positiva se Est)
//   equidistanza  metri tra una curva di livello e la successiva
//   fonte         da dove viene l'immagine e con che licenza (si vede sotto la carta: va sempre scritto)
//   punti         i punti riconoscibili: {nome, x, y, quota, tipo, lontano}
//                   x, y    posizione in pixel sull'immagine (si prendono con la pagina #/calibra/<id>)
//                   quota   in metri (se si conosce)
//                   tipo    'cima' | 'paese' | 'chiesa' | 'rifugio' | 'sorgente' | 'incrocio' | 'altro'
//                   lontano true se si vede da lontano (cime, campanili, antenne): serve per la triangolazione
//                   stazione true se è un buon posto da cui guardare intorno (un belvedere, una cima, un colle)
//   disegni       (facoltativo) le soluzioni dell'allenamento «Dalla carta al disegno»: il reticolo e come vanno
//                 dipinti i quadretti. Non si scrivono a mano: si dipingono nella pagina #/calibra/<id>/disegno,
//                 che dà il codice da incollare. Spiegazione dei caratteri in js/motore/dipingi.js
//   prova         true per una carta inventata, solo per provare i livelli

export const CARTE = [
  // Carta di prova (inventata) per l'allenamento «Dalla carta al disegno», finché non ci sono le carte vere.
  {
    id: 'prova-semplifica',
    nome: 'Carta di prova (inventata)',
    file: 'carte/prova-semplifica.svg',
    larghezza: 1000, altezza: 1000,
    metriPerPixel: 1,
    scala: 10000,
    nord: 0,
    declinazione: 4,
    fonte: 'carta inventata per provare il gioco, Triangola! (CC BY-SA 4.0)',
    prova: true,
    disegni: [
      {
        nome: 'Bosco del Ceraso e Lago Pratillo',
        righe: 10, colonne: 10,
        soluzione: [
          '...SFF....',
          'bBbS?F?a?.',
          'bBSSbaAAa.',
          '?SSb??aTF.',
          'SSb??..TFF',
          '.SSSRrbTTF',
          '...SSrB?Tb',
          'bbb.?SbTb?',
          '?bb..S?Tb.',
          '.??..eEe..',
        ],
      },
    ],
  },
  // Esempio (da togliere il commento e completare quando c'è l'immagine):
  // {
  //   id: 'marsica-forme',
  //   nome: "Massa d'Albe, Forme e il Velino",
  //   file: 'carte/marsica-forme.jpg',
  //   larghezza: 2400, altezza: 1800,
  //   metriPerPixel: 2.5,
  //   scala: 25000,
  //   nord: 0,
  //   declinazione: 4,
  //   equidistanza: 25,
  //   fonte: '© ... (licenza ...)',
  //   punti: [
  //     { nome: "Massa d'Albe", x: 820, y: 1310, quota: 865, tipo: 'paese' },
  //     { nome: 'Monte Velino', x: 1490, y: 380, quota: 2486, tipo: 'cima', lontano: true },
  //   ],
  // },
];

export const carta = (id) => CARTE.find((c) => c.id === id);
