// =====================================================================================
// MISSIONE SPECIALE «Sopravvivi!» — foglio bianco
// =====================================================================================
// È una pagina a parte (speciale/index.html), fuori dal percorso delle sezioni.
// Si gioca in coppia come le altre missioni: un telefono fa il NAVIGATORE (ha la carta),
// l'altro l'ESPLORATORE (vede il paesaggio e cammina con la bussola).
//
// L'idea da realizzare: animali che si muovono sul campo (i «nemici») e un traguardo che
// cambia posto durante la partita. Per sopravvivere si usano le tecniche del percorso.
//
// Per ora il file fa solo tre cose:
//   1. chiede il ruolo e il codice partita;
//   2. crea il campo (uguale sui due telefoni, grazie al codice);
//   3. mostra la carta al navigatore e il paesaggio all'esploratore.
// Tutto il resto è da scrivere: lo trovi segnato con TODO.
// =====================================================================================

// -------------------------------------------------------------------------------------
// IMPORT: i pezzi del gioco che si possono usare (stanno in js/motore/)
// -------------------------------------------------------------------------------------
// generatore(seme): numeri casuali RIPETIBILI. Con lo stesso seme dà sempre gli stessi numeri:
//   è il trucco che permette ai due telefoni (che non si parlano) di vedere la stessa scena.
//   r() → numero tra 0 e 1;  r.intero(n) → intero da 0 a n-1;
//   r.scegli(lista) → un elemento a caso;  r.mescola(lista) → la lista mescolata.
// nuovoCodice(): un codice partita a caso di 3 cifre (da 100 a 999), da proporre all'inizio.
import { generatore, nuovoCodice } from '../js/motore/caso.js';

// creaCampo(r, {...}): il campo di 1 km × 1 km, diviso in quadretti da 100 m, con ostacoli (laghi,
//   rocce, rovi), punti di riferimento (campanile, torre…), partenza e bandiera.
// Gli altri, per ora non usati, serviranno per i nemici:
//   campoSvg(campo, {segni})              disegna la carta (i nemici si possono aggiungere come «segni»);
//   cammina(campo, pos, azimut, metri)    fa muovere qualcosa e si ferma contro gli ostacoli;
//   visibili(campo, pos)                  la lista di ciò che vede l'esploratore da pos;
//   dist(a, b), azimutTra(campo, a, b)    distanza in metri e azimut tra due punti.
// Tutte le posizioni sono in metri: {x, y}, con x verso est e y verso nord (0…1000).
import { creaCampo, campoSvg, cammina, visibili, dist, azimutTra } from '../js/motore/campo.js';
// cartaNavigatore(el, campo, {...}): la carta del navigatore, con il goniometro e il segno 🧒.
// marciaEsploratore(el, campo, {...}): il paesaggio dell'esploratore con la bussola, la tastiera
//   dei metri, gli urti, il diario dei tratti e l'arrivo alla bandiera.
import { cartaNavigatore, marciaEsploratore } from '../js/motore/missione.js';

import { urtoIn } from '../js/motore/campo.js';

const el=document.querySelector("#speciale")
// Il contenitore della pagina: <main id="speciale">...
// -------------------------------------------------------------------------------------
// 1. SCHERMATA INIZIALE: ruolo e codice partita
// -------------------------------------------------------------------------------------
// I due giocatori scelgono ognuno il proprio ruolo e scrivono lo STESSO codice a 3 cifre.
// Il codice è il «seme» di tutta la partita: stesso codice = stesso campo, stessi nemici.
el.innerHTML = `<h2>Missione speciale</h2>
  <p>Scegli il ruolo e scrivi lo stesso codice sui due telefoni.</p>
  <p><button class="btn" data-r="nav">🗺️ Navigatore</button> <button class="btn" data-r="esp">🧭 Esploratore</button></p>
  <p><input id="codice" inputmode="numeric" maxlength="3" value="${nuovoCodice()}"></p>`;

// Ogni pulsante ha data-r="nav" o data-r="esp": cliccandolo parte avvia() con ruolo e codice.
// (TODO: controllare che il codice sia di 3 cifre prima di partire.)
el.querySelectorAll('[data-r]').forEach(
  (b) => (b.onclick = () => avvia(b.dataset.r, el.querySelector('#codice').value)),
);

// -------------------------------------------------------------------------------------
// 2. LA PARTITA
// -------------------------------------------------------------------------------------
function avvia(ruolo, codice) {
  // Il generatore della partita: il seme contiene il codice, quindi i due telefoni
  // ottengono gli stessi numeri e quindi lo stesso campo.
  const r = generatore(`speciale-${codice}`);
  // Il campo: nord in alto (ruotata: false) e circa il 15% di ostacoli (densita: .15).
  // Altre opzioni possibili: declinazione: true, rilievo: true (colline e curve di livello).
  const campo = creaCampo(r, { ruotata: false, densita: 0.15 });
  const PREDATORI = [{nome:"lupo",icona:"🐺",x:r.intero(1000),y:r.intero(1000),azimut:r.intero(360) , metri:r.intero(10),stato:'segui'}]
  // TODO — I NEMICI E IL TRAGUARDO CHE CAMBIA.
  // Regola d'oro: i telefoni NON si parlano. Dove sono i nemici al turno n deve potersi
  // calcolare su entrambi solo da codice e numero del turno, per esempio:
  function animaliAlTurno(campo, codice, n) {
  const r0 = generatore(`speciale-${codice}-animali`);
  const animali = PREDATORI.map(p => ({ ...p, posizione: puntoLibero(campo, r0) }));
  for (let t = 1; t <= n; t++) {
    const rt = generatore(`speciale-${codice}-turno-${t}`);
    for (const a of animali) {
      a.posizione = cammina(campo, a.posizione, rt.intero(360), 20 + rt.intero(60)).pos;
    }
  }
  return animali;
}
  // Quello che sa solo l'esploratore (dove si trova davvero) se lo dicono a voce.
  // SFIDA, può essere che anche solo uno dei due ruoli ha gli animali che si spostano davvero
  // lo deve comunicare all'altro che aggiorna. (Difficile)

  if (ruolo === 'nav') {
    // NAVIGATORE: la carta del campo, con goniometro e segno 🧒.
    // Sostituisce tutto il contenuto di el (la schermata iniziale sparisce).
    // TODO: disegnare i nemici e il traguardo del turno in corso; un pulsante «turno successivo».
    cartaNavigatore(el, campo, {});
    let turno=0;
    let animali;
    let fasebandiera=0;
    let bandierax;
    let bandieray;
    let seme;
    let g;
    function aggiornacarta()
    {
    const svg = el.querySelector('svg');
    g=svg.querySelector('#overlay-nav');
    if (!svg) return;
    if(!g)
    {
    g='[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)';
    svg.appendChild(g);
    g.id = 'overlay-nav';
    }
    g.innerHTML = '';
    animali=animaliAlTurno(campo,codice,turno);
    for(const a of animali)
    {
     const c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('cx', a.x);
    c.setAttribute('cy', a.y);
    c.setAttribute('r', '10');
    c.setAttribute('fill', '#e53935');
    c.setAttribute('class', 'marcatore-animale');
    g.appendChild(c);

    }
    if(fasebandiera==0)
    {
     bandierax=campo.bandiera.x;
     bandieray=campo.bandiera.y;
    }
    else if(fasebandiera>0)
    {
    seme=generatore(`speciale-${codice}-fasebandiera-${fasebandiera}`);
    let punto=puntoLibero(campo,seme);
    bandierax=punto.x;
    bandieray=punto.y;
    }
    }
  } else {
    // ESPLORATORE: il paesaggio con la bussola e la tastiera dei metri.
    // seme: deve contenere il codice, così il paesaggio è uguale per tutti con quel codice.
    marciaEsploratore(el, campo, {
      seme: `speciale-${codice}`,

      // onTratto: viene chiamato dopo OGNI tratto camminato, con
      //   {pos, ris, tratti, urti, metri}: posizione attuale, esito del tratto
      //   (ris.urto dice contro cosa si è sbattuto), quanti tratti, urti e metri finora.
      // TODO: è il posto giusto per far muovere i nemici di un turno e controllare se
      //   l'esploratore è stato raggiunto (per esempio dist(pos, nemico) < 30).
      onTratto: (stato) => {
        let a=animaliAlTurno(campo,codice,stato.tratti);
        if ((dist(stato.pos, a.x) < 30)&&(dist(stato.pos, a.y) < 30)) 
        { console.log("PRESO!") 
        /* TODO: turno dei nemici */
      }},
      // onArrivo: viene chiamato quando l'esploratore arriva alla bandiera (entro 25 m),
      //   con {tratti, urti, metri, percorso}. È OBBLIGATORIO: senza, la pagina va in errore.
      // TODO: qui il traguardo può spostarsi (nuova bandiera) oppure la partita finisce.
      onArrivo: (stato) => {
        el.insertAdjacentHTML(
          'beforeend',
          `<div class="msg bene">🚩 Traguardo raggiunto in ${stato.tratti} tratti!</div>`,
        );
      },
    });
  }
}



function puntoLibero(campo, r) {
  for (;;) {
    const p = { x: 50 + r.intero(900), y: 50 + r.intero(900) };
    if (!urtoIn(campo, p, 20) && dist(p, campo.partenza) > 300) return p;
  }
}



