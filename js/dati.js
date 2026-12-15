// Dati del percorso: le 13 sezioni, i loro livelli e i prerequisiti.
// Per aggiungere o modificare una sezione basta cambiare questo file.
//
// Campi di una sezione:
//   n             numero della sezione
//   titolo, breve titolo e descrizione in una riga
//   eta           "lupetti" | "reparto" | "clan"   (fascia consigliata)
//   fermataLupetti  true sulla sezione dove si consiglia ai lupetti di fermarsi
//   prima         sezioni da completare prima (solo consiglio: non blocca)
//   bloccata      true solo per la sezione speciale 13
//   apreCon       sezioni che sbloccano la sezione (solo se bloccata)
//   teoria        file della teoria in /teoria, o null se in preparazione
//   livelli       elenco di allenamenti (tipo "allenamento"), missioni (tipo "missione")
//                 e prova finale (tipo "prova")
//
// Campi di un livello:
//   id, titolo, tipo, durata (minuti), coppia (true = si gioca in due)
//   gioco         nome del modulo in js/livelli/ che gestisce il livello (registra da solo il risultato)
//   link          pagina esterna del gioco (per ora il prototipo)
//   richiede      solo nella sezione 13: id dei livelli o "sN" (sezione N completata)

const P = 'prototipo/index.html'; // il gioco del prototipo, finché le sezioni non hanno i loro giochi

export const ETA = {
  lupetti: { nome: 'Dai lupetti in su', breve: '8+ anni' },
  reparto: { nome: 'Reparto', breve: '11–16 anni' },
  clan: { nome: 'Reparto avanzato, noviziato e clan', breve: '15+ anni' },
};

export const SEZIONI = [
  {
    n: 1,
    titolo: 'Nord, sud, est, ovest',
    breve: 'Punti cardinali, rosa dei venti, il giro di 360°',
    eta: 'lupetti',
    prima: [],
    teoria: '01.html',
    livelli: [
      { id: '1.a1', tipo: 'allenamento', titolo: "Dov'è il nord? Il sole e l'ombra", durata: 5, gioco: '1-nord' },
      { id: '1.a2', tipo: 'allenamento', titolo: 'Da direzione a gradi', durata: 5, gioco: '1-gradi' },
      {
        id: '1.m1',
        tipo: 'missione',
        titolo: 'Il castello è a est: trovalo',
        durata: 10,
        coppia: true,
        gioco: '1-trova',
      },
      { id: '1.p', tipo: 'prova', titolo: 'Descrivi il paesaggio', durata: 10, coppia: true, gioco: '1-descrivi' },
    ],
  },
  {
    n: 2,
    titolo: 'La bussola',
    breve: "Com'è fatta, come si tiene, le direzioni a lettere",
    eta: 'lupetti',
    fermataLupetti: true,
    prima: [1],
    teoria: '02.html',
    livelli: [
      { id: '2.a1', tipo: 'allenamento', titolo: 'Le parti della bussola', durata: 5, gioco: '2-parti' },
      { id: '2.a2', tipo: 'allenamento', titolo: 'Ti fidi della bussola?', durata: 5, gioco: '2-fidi' },
      { id: '2.a3', tipo: 'allenamento', titolo: 'Girati verso…', durata: 5, gioco: '2-girati' },
      { id: '2.a4', tipo: 'allenamento', titolo: 'Che direzione è?', durata: 5, gioco: '2-direzione' },
      { id: '2.m1', tipo: 'missione', titolo: 'Il messaggio segreto', durata: 10, coppia: true, gioco: '2-messaggio' },
      { id: '2.m2', tipo: 'missione', titolo: 'Descrivi il paesaggio, con la bussola', durata: 10, coppia: true, gioco: '2-descrivi' },
      { id: '2.p', tipo: 'prova', titolo: 'La patente della bussola', durata: 10, gioco: '2-patente' },
    ],
  },
  {
    n: 3,
    titolo: "L'azimut",
    breve: 'Leggere un azimut e dirlo con tre cifre',
    eta: 'reparto',
    prima: [2],
    teoria: null,
    livelli: [
      { id: '3.a1', tipo: 'allenamento', titolo: 'Punta e leggi', durata: 5 },
      { id: '3.m1', tipo: 'missione', titolo: 'Cosa vedi a 120°?', durata: 10, coppia: true },
      { id: '3.p', tipo: 'prova', titolo: 'Cinque rilevamenti precisi', durata: 10, coppia: true },
    ],
  },
  {
    n: 4,
    titolo: 'La carta',
    breve: 'Simboli, coordinate, scala, misurare distanze',
    eta: 'reparto',
    prima: [1],
    teoria: null,
    livelli: [
      { id: '4.a1', tipo: 'allenamento', titolo: 'Riconosci i simboli', durata: 5 },
      { id: '4.a2', tipo: 'allenamento', titolo: 'Misura con la scala', durata: 5 },
      { id: '4.m1', tipo: 'missione', titolo: 'Dettato di carta', durata: 10, coppia: true },
      { id: '4.p', tipo: 'prova', titolo: 'Dettato con scala variabile', durata: 15, coppia: true },
    ],
  },
  {
    n: 5,
    titolo: 'Orientare la carta',
    breve: 'La freccia del nord e la correzione degli angoli',
    eta: 'reparto',
    prima: [3, 4],
    teoria: null,
    livelli: [
      { id: '5.a1', tipo: 'allenamento', titolo: "Leggi la freccia e correggi l'angolo", durata: 5 },
      {
        id: '5.m1',
        tipo: 'missione',
        titolo: 'Missione superfacile (prototipo)',
        durata: 15,
        coppia: true,
        link: P + '?l=s&z=b',
      },
      {
        id: '5.m2',
        tipo: 'missione',
        titolo: 'Missione facile (prototipo)',
        durata: 15,
        coppia: true,
        link: P + '?l=f&z=b',
      },
      { id: '5.p', tipo: 'prova', titolo: 'Missione facile senza errori di orientamento', durata: 15, coppia: true },
    ],
  },
  {
    n: 6,
    titolo: "Marciare all'azimut",
    breve: 'Azimut e distanza, doppio passo, aggirare gli ostacoli',
    eta: 'reparto',
    prima: [5],
    teoria: null,
    livelli: [
      { id: '6.a1', tipo: 'allenamento', titolo: 'Passi e metri', durata: 5 },
      { id: '6.m1', tipo: 'missione', titolo: 'Partenza nota, percorso tra gli ostacoli', durata: 10, coppia: true },
      { id: '6.m2', tipo: 'missione', titolo: "Aggirare l'ostacolo", durata: 10, coppia: true },
      { id: '6.p', tipo: 'prova', titolo: 'Alla bandiera in meno di 4 tratti', durata: 15, coppia: true },
    ],
  },
  {
    n: 7,
    titolo: 'Dove sono? La triangolazione',
    breve: "Reciproco, intersezione inversa, triangolo d'errore",
    eta: 'reparto',
    prima: [5, 6],
    teoria: null,
    livelli: [
      { id: '7.a1', tipo: 'allenamento', titolo: 'Calcola i reciproci', durata: 5 },
      { id: '7.a2', tipo: 'allenamento', titolo: 'Traccia le rette', durata: 5 },
      {
        id: '7.m1',
        tipo: 'missione',
        titolo: 'Missione facile (prototipo)',
        durata: 15,
        coppia: true,
        link: P + '?l=f&z=b',
      },
      {
        id: '7.m2',
        tipo: 'missione',
        titolo: 'Missione intermedia (prototipo)',
        durata: 15,
        coppia: true,
        link: P + '?l=m&z=b',
      },
      { id: '7.p', tipo: 'prova', titolo: "Triangolo d'errore sotto i 10 m", durata: 15, coppia: true },
    ],
  },
  {
    n: 8,
    titolo: "Dov'è quella cosa? L'intersezione in avanti",
    breve: 'Trovare la bandiera da due posizioni',
    eta: 'reparto',
    prima: [7],
    teoria: null,
    livelli: [
      { id: '8.a1', tipo: 'allenamento', titolo: 'Quanto spostarsi?', durata: 5 },
      {
        id: '8.m1',
        tipo: 'missione',
        titolo: 'Caccia alla bandiera (prototipo, intermedio)',
        durata: 15,
        coppia: true,
        link: P + '?l=m&z=b',
      },
      { id: '8.p', tipo: 'prova', titolo: 'La bandiera con due soli azimut', durata: 15, coppia: true },
    ],
  },
  {
    n: 9,
    titolo: 'Missione completa',
    breve: 'Tutto insieme: prima persona, scala variabile',
    eta: 'reparto',
    prima: [5, 6, 7, 8],
    teoria: null,
    livelli: [
      {
        id: '9.m1',
        tipo: 'missione',
        titolo: 'Missione difficile breve (prototipo)',
        durata: 20,
        coppia: true,
        link: P + '?l=d&z=b',
      },
      {
        id: '9.m2',
        tipo: 'missione',
        titolo: 'Missione difficile lunga (prototipo)',
        durata: 30,
        coppia: true,
        link: P + '?l=d&z=l',
      },
      { id: '9.p', tipo: 'prova', titolo: 'Missione difficile entro il tempo', durata: 30, coppia: true },
    ],
  },
  {
    n: 10,
    titolo: 'Altimetria',
    breve: 'Quote, curve di livello, pendenze e profili',
    eta: 'clan',
    prima: [4, 6],
    teoria: null,
    livelli: [
      { id: '10.a1', tipo: 'allenamento', titolo: 'Sali o scendi?', durata: 5 },
      { id: '10.a2', tipo: 'allenamento', titolo: 'Disegna il profilo', durata: 10 },
      { id: '10.m1', tipo: 'missione', titolo: 'Marcia in salita', durata: 15, coppia: true },
      { id: '10.p', tipo: 'prova', titolo: 'Missione con il rilievo', durata: 20, coppia: true },
    ],
  },
  {
    n: 11,
    titolo: 'Tecniche da esperti',
    breve: "Corrimano, mira di lato, punto d'attacco",
    eta: 'clan',
    prima: [9, 10],
    teoria: null,
    livelli: [
      { id: '11.m1', tipo: 'missione', titolo: 'La strada breve non è la più sicura', durata: 20, coppia: true },
      { id: '11.m2', tipo: 'missione', titolo: 'Nebbia', durata: 20, coppia: true },
      { id: '11.p', tipo: 'prova', titolo: 'Il traguardo nascosto', durata: 20, coppia: true },
    ],
  },
  {
    n: 12,
    titolo: "Preparare un'uscita",
    breve: 'Tabella di marcia, tempi di percorrenza, alternative',
    eta: 'clan',
    prima: [9, 10],
    teoria: null,
    livelli: [
      { id: '12.a1', tipo: 'allenamento', titolo: 'Calcola i tempi', durata: 10 },
      { id: '12.m1', tipo: 'missione', titolo: 'Prepara e percorri la tabella di marcia', durata: 30, coppia: true },
      { id: '12.p', tipo: 'prova', titolo: 'Uscita a più tappe', durata: 30, coppia: true },
    ],
  },
  {
    n: 13,
    titolo: 'Approfondimento',
    breve: 'Declinazione reale, coordinate, UTM, datum, GPS e carta',
    eta: 'clan',
    bloccata: true,
    apreCon: [9],
    prima: [9],
    teoria: null,
    livelli: [
      {
        id: '13.1',
        tipo: 'missione',
        titolo: 'Il nord vero e la declinazione reale',
        durata: 15,
        coppia: true,
        richiede: ['s5', 's9'],
      },
      {
        id: '13.2',
        tipo: 'missione',
        titolo: 'Coordinate geografiche',
        durata: 15,
        coppia: true,
        richiede: ['s4', '13.1'],
      },
      {
        id: '13.3',
        tipo: 'missione',
        titolo: 'Proiezioni cartografiche',
        durata: 15,
        coppia: true,
        richiede: ['13.2'],
      },
      {
        id: '13.4',
        tipo: 'missione',
        titolo: 'Il reticolato chilometrico e le coordinate UTM',
        durata: 20,
        coppia: true,
        richiede: ['13.3'],
      },
      {
        id: '13.5',
        tipo: 'missione',
        titolo: 'Datum e sistemi di riferimento',
        durata: 20,
        coppia: true,
        richiede: ['13.4'],
      },
      { id: '13.6', tipo: 'missione', titolo: 'GPS e carta', durata: 20, coppia: true, richiede: ['13.5'] },
      { id: '13.p', tipo: 'prova', titolo: 'Dal GPS alla carta', durata: 30, coppia: true, richiede: ['13.6'] },
    ],
  },
];

export const TIPO = {
  allenamento: { nome: 'Allenamento', icona: '🎯' },
  missione: { nome: 'Missione', icona: '🧭' },
  prova: { nome: 'Prova finale', icona: '🏅' },
};

export const sezione = (n) => SEZIONI.find((s) => s.n === Number(n));
