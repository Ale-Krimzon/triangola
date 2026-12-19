// Service worker: salva i file del sito per farlo funzionare anche offline.
// Il numero di versione sta in versione.js: cambiandolo, i dispositivi scaricano i file nuovi.
importScripts('versione.js');
const VERSIONE = 'triangola-' + self.TRIANGOLA_VERSIONE;
const FILE = [
  './',
  'index.html',
  'versione.js',
  'manifest.webmanifest',
  'css/stile.css',
  'js/app.js',
  'js/test.js',
  'js/strumenti.js',
  'js/ricerca.js',
  'js/strumento-bussola.js',
  'js/strumenti-piccoli.js',
  'js/strumenti-pagine.js',
  'guide/bussola-da-carta.html',
  'js/carte.js',
  'js/motore/cartareale.js',
  'js/motore/zoompan.js',
  'js/motore/wmm.js',
  'js/csv.js',
  'js/strumento-diario.js',
  'js/strumento-altimetro.js',
  'js/livelli/19-comune.js',
  'js/livelli/19-declinazione.js',
  'js/livelli/19-tre-nord.js',
  'js/livelli/19-gradi-primi.js',
  'js/livelli/19-latlon.js',
  'js/livelli/19-proiezioni.js',
  'js/livelli/19-utm-leggi.js',
  'js/livelli/19-datum.js',
  'js/livelli/19-gps.js',
  'js/livelli/19-aggira-conti.js',
  'js/livelli/19-aggira-missione.js',
  'js/livelli/19-perso.js',
  'js/livelli/19-coordinate.js',
  'js/livelli/19-gps-bandiera.js',
  'js/livelli/19-prova.js',
  'js/livelli/20-comune.js',
  'js/livelli/20-legenda.js',
  'js/livelli/20-disegno.js',
  'js/livelli/20-scala.js',
  'js/livelli/20-quote.js',
  'js/livelli/20-triangola.js',
  'teoria/19-1.html',
  'teoria/19-2.html',
  'teoria/19-3.html',
  'teoria/19-4.html',
  'teoria/19-5.html',
  'teoria/19-6.html',
  'teoria/19-7.html',
  'teoria/19-8.html',
  'teoria/20.html',
  'js/dati.js',
  'js/progressi.js',
  'js/feedback.js',
  'js/gioco.js',
  'js/installa.js',
  'js/sviluppo.js',
  'js/motore/caso.js',
  'js/motore/direzioni.js',
  'js/motore/panorama.js',
  'js/motore/rosa.js',
  'js/motore/bussola.js',
  'js/motore/quiz.js',
  'js/motore/reticolo.js',
  'js/motore/tasti.js',
  'js/motore/carta.js',
  'js/motore/campo.js',
  'js/motore/righello.js',
  'js/motore/montagne.js',
  'js/motore/missione.js',
  'js/livelli/1-nord.js',
  'js/livelli/1-gradi.js',
  'js/livelli/1-trova.js',
  'js/livelli/1-descrivi.js',
  'js/livelli/2-parti.js',
  'js/livelli/2-fidi.js',
  'js/livelli/2-girati.js',
  'js/livelli/2-direzione.js',
  'js/livelli/2-messaggio.js',
  'js/livelli/2-descrivi.js',
  'js/livelli/2-patente.js',
  'js/livelli/3-ghiera.js',
  'js/livelli/3-lettere.js',
  'js/livelli/3-rilievi.js',
  'js/livelli/3-punta.js',
  'js/livelli/3-prova.js',
  'js/livelli/3-cosavedi.js',
  'js/livelli/4-simboli.js',
  'js/livelli/4-cardinali.js',
  'js/livelli/6-cardinali.js',
  'js/livelli/4-scala.js',
  'js/livelli/4-dettato.js',
  'js/livelli/4-variabile.js',
  'js/livelli/campo-missione.js',
  'js/motore/sentieri.js',
  'js/livelli/9-spostarsi.js',
  'js/livelli/9-caccia.js',
  'js/livelli/9-prova.js',
  'js/livelli/10-missione.js',
  'js/livelli/10-lunga.js',
  'js/livelli/10-prova.js',
  'js/livelli/11-quale.js',
  'js/livelli/11-aggiungi.js',
  'js/livelli/11-trascurare.js',
  'js/livelli/11-missione.js',
  'js/livelli/11-prova.js',
  'js/livelli/12-azimut.js',
  'js/livelli/12-lungo.js',
  'js/livelli/12-bivio.js',
  'js/livelli/12-sentiero.js',
  'js/livelli/12-prova.js',
  'teoria/09.html',
  'teoria/10.html',
  'teoria/11.html',
  'teoria/12.html',
  'js/motore/rilievo.js',
  'js/motore/scene.js',
  'js/livelli/13-cima.js',
  'js/livelli/13-costruisci.js',
  'js/livelli/13-forme.js',
  'js/livelli/13-profilo.js',
  'js/livelli/13-prova.js',
  'js/livelli/13-sali.js',
  'js/livelli/13-salita.js',
  'js/livelli/14-gradi.js',
  'js/livelli/14-passaggio.js',
  'js/livelli/14-pendenza.js',
  'js/livelli/14-prova.js',
  'js/livelli/14-reale.js',
  'js/livelli/15-dove.js',
  'js/livelli/15-prova.js',
  'js/livelli/15-quota.js',
  'js/livelli/15-strada.js',
  'js/livelli/15-velocita.js',
  'js/livelli/16-breve.js',
  'js/livelli/16-nebbia.js',
  'js/livelli/16-prova.js',
  'js/livelli/17-prova.js',
  'js/livelli/17-tabella.js',
  'js/livelli/17-tempi.js',
  'js/livelli/18-corrimano.js',
  'js/livelli/18-fermati.js',
  'js/livelli/18-indietro.js',
  'js/livelli/18-mira.js',
  'js/livelli/18-prova.js',
  'teoria/13.html',
  'teoria/14.html',
  'teoria/15.html',
  'teoria/16.html',
  'teoria/17.html',
  'teoria/18.html',
  'js/livelli/6-freccia.js',
  'js/livelli/6-orienta.js',
  'js/livelli/6-nordalto.js',
  'js/livelli/6-ruotata.js',
  'js/livelli/6-prova.js',
  'js/livelli/7-passi.js',
  'js/livelli/7-indietro.js',
  'js/livelli/7-ostacoli.js',
  'js/livelli/7-aggira.js',
  'js/livelli/7-prova.js',
  'js/livelli/8-reciproco.js',
  'js/livelli/8-rette.js',
  'js/livelli/8-prova.js',
  'js/livelli/8-facile.js',
  'js/livelli/8-ruotata.js',
  'js/livelli/5-leggi.js',
  'js/livelli/5-cammina.js',
  'js/livelli/5-daquiala.js',
  'js/livelli/5-battaglia.js',
  'js/livelli/5-percorso.js',
  'js/livelli/5-patente.js',
  'teoria/01.html',
  'teoria/02.html',
  'teoria/03.html',
  'teoria/04.html',
  'teoria/05.html',
  'teoria/06.html',
  'teoria/07.html',
  'teoria/08.html',
  'assets/icona.svg',
  'assets/icona-192.png',
  'assets/icona-512.png',
  'assets/teoria/terra-campo-magnetico.svg',
  'assets/teoria/bussola-rosso-fuori.svg',
  'assets/teoria/bussola-rosso-nella-casa.svg',
  'assets/teoria/reticolo-esempio.svg',
  'assets/teoria/bussola-gradi.svg',
  'assets/teoria/lente-062.svg',
  'assets/teoria/legenda.svg',
  'assets/teoria/carta-25000.svg',
  'assets/teoria/carta-10000.svg',
  'assets/teoria/freccia-320.svg',
  'prototipo/index.html',
  'speciale/index.html',
  'speciale/speciale.js',
  'js/livelli/13-abbina.js',
  'js/livelli/13-trascina.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(VERSIONE)
      // cache: 'reload' = sempre dalla rete, mai dalla cache HTTP del browser (GitHub Pages la tiene
      // 10 minuti): altrimenti la versione nuova potrebbe salvare file vecchi
      .then((c) => c.addAll(FILE.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});
// Le carte vere (cartella carte/) non fanno parte del sito: stanno in una cache a parte, solo se chi gioca
// sceglie «Tienila sul telefono», e non si cancellano quando arriva una versione nuova.
const CARTE = 'triangola-carte';
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSIONE && k !== CARTE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
// Prima la copia salvata (pagine istantanee, anche offline); intanto si scarica in sottofondo
// la versione nuova, che si vedrà alla visita successiva.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // carte vere: dal telefono se sono state tenute offline, altrimenti dalla rete (senza salvarle)
  if (new URL(e.request.url).pathname.includes('/carte/')) {
    e.respondWith(caches.open(CARTE).then(async (c) => (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)));
    return;
  }
  e.respondWith(
    caches.open(VERSIONE).then(async (cache) => {
      const salvata = await cache.match(e.request, { ignoreSearch: true });
      const dallaRete = fetch(e.request, { cache: 'no-cache' }).then((r) => {
        if (r.ok) cache.put(e.request, r.clone());
        return r;
      });
      if (salvata) {
        e.waitUntil(dallaRete.catch(() => {}));
        return salvata;
      }
      return dallaRete;
    }),
  );
});
