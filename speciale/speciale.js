//usare campo
//usare missione
//usare caso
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


// creaCampo(r, {...}): il campo di 1 km × 1 km, diviso in quadretti da 100 m, con ostacoli (laghi,
//   rocce, rovi), punti di riferimento (campanile, torre…), partenza e bandiera.
// Gli altri, per ora non usati, serviranno per i nemici:
//   campoSvg(campo, {segni})              disegna la carta (i nemici si possono aggiungere come «segni»);
//   cammina(campo, pos, azimut, metri)    fa muovere qualcosa e si ferma contro gli ostacoli;
//   visibili(campo, pos)                  la lista di ciò che vede l'esploratore da pos;
//   dist(a, b), azimutTra(campo, a, b)    distanza in metri e azimut tra due punti.
// Tutte le posizioni sono in metri: {x, y}, con x verso est e y verso nord (0…1000).
// cartaNavigatore(el, campo, {...}): la carta del navigatore, con il goniometro e il segno 🧒.
// marciaEsploratore(el, campo, {...}): il paesaggio dell'esploratore con la bussola, la tastiera
//   dei metri, gli urti, il diario dei tratti e l'arrivo alla bandiera.

import { Lupo } from './Lupo.js';
import {Vipera} from './Vipera.js';
import { generatore, nuovoCodice } from '../js/motore/caso.js';
import { creaCampo, campoSvg, cammina, urtoIn, visibili, dist, azimutTra } from '../js/motore/campo.js';
import { cartaNavigatore, marciaEsploratore } from '../js/motore/missione.js';
import { cartaSvg } from '../js/motore/carta.js';
import { Orso } from './Orso.js';
// Il contenitore della pagina: <main id="speciale">...
// -------------------------------------------------------------------------------------
// 1. SCHERMATA INIZIALE: ruolo e codice partita
// -------------------------------------------------------------------------------------
// I due giocatori scelgono ognuno il proprio ruolo e scrivono lo STESSO codice a 3 cifre.
// Il codice è il «seme» di tutta la partita: stesso codice = stesso campo, stessi nemici.
const el = document.getElementById('speciale') ?? document.body;

el.innerHTML = `<h2>Missione speciale</h2>
  <p>Scegli il ruolo e scrivi lo stesso codice sui due telefoni.</p>
  <p><button class="btn" data-r="nav">🗺️ Navigatore</button> <button class="btn" data-r="esp">🧭 Esploratore</button></p>
  <p><input id="codice" inputmode="numeric" maxlength="3" value="${nuovoCodice()}"></p>`;

el.querySelectorAll('[data-r]').forEach((b) => {
  b.onclick = () => avvia(b.dataset.r, el.querySelector('#codice').value);
});

// -------------------------------------------------------------------------------------
// 2. LA PARTITA
// -------------------------------------------------------------------------------------
      
function avvia(ruolo, codice) {
     
  const codicePulito = String(codice ?? '').trim() || '100';
  const r = generatore(`speciale-${codicePulito}`);
  const campo = creaCampo(r, { ruotata: false, densita: 0.15 });

  let turno = 0;
  let animali = animaliAlTurno(campo, codicePulito, turno);
  let intervallo;
  


  function fermatimer()
         {
         clearInterval(intervallo);
         intervallo=null;
          }



  if (ruolo === 'nav') {
    el.innerHTML = `
      <div class="controlli">
        <span id="turno">Turno: 0</span>
      </div>
      <div id="carta"></div>
    `;

    const cartaEl = document.getElementById('carta');
    let turnoEl = document.getElementById('turno');
  

    function disegnaAlTurno(animali, nTurno) {
      let posesp=campo.partenza;
     const raw = localStorage.getItem(`speciale-pos-${codicePulito}`);
       let dati;
     if(raw)
     {
      dati=JSON.parse(raw);
     }
    else
    {
      dati = posesp;
      
      }
      posesp={ x: dati.x, y: dati.y };
      if(turnoEl)
      {
      turnoEl.textContent = `Turno:${nTurno}`;
      }
      const segni = [...animali.map((l) => ({
        x: l.pos.x,
        y: l.pos.y,
        testo: l.icona,
       
      })),{
        x:posesp.x,
        y:posesp.y,
        testo: '🧒',
      }]
   
   
    

      // Protezione nel caso campo.boschi non sia un array nel motore
    

     const svg = campoSvg(campo, { segni });
      if (cartaEl) cartaEl.innerHTML = svg;
    }


    disegnaAlTurno(animali,0);
    intervallo=setInterval(function incrementaTurno(){
    turno++;
    animali=animaliAlTurno(campo, codicePulito, turno);
    disegnaAlTurno(animali,turno);
      },1000)
   


  } else {
    let turnoesp = 0;
    let fine = false;

    const avvisoEl = document.createElement('div');
    avvisoEl.className = 'msg avviso';
    avvisoEl.setAttribute('aria-live', 'polite');
    el.appendChild(avvisoEl);

      let ultimaPos = campo.partenza;
      let ultimiAnimali = animaliAlTurno(campo, codicePulito, 0, ultimaPos);


      
   
       function verificaPericolo(posGiocatore, animaliAttivi)
       {
        let minimo = Infinity;
        for (const a of animaliAttivi) {
          if (!a?.pos) continue;
          const d = dist(a.pos,posGiocatore);
          if (d < minimo) minimo = d;
        }

        if (minimo < 30) {
          fine = true;
          avvisoEl.setAttribute('aria-live', 'assertive');
          avvisoEl.textContent = '💀 Sei stato raggiunto da un predatore! Game over.';
          el.insertAdjacentHTML(
            'beforeend',
            `<div class="msg male">💀 Sei stato raggiunto da un predatore!</div>`,
          );
         fermatimer();
          return;
        }

        avvisoEl.setAttribute('aria-live', 'polite');
        if (minimo < 60) {
          avvisoEl.textContent = '🐾 Attento.';
        } else if (minimo < 90) {
          avvisoEl.textContent = '🐾 Ci sono dei movimenti.';
        } else {
          avvisoEl.textContent = 'Procedi tranquillamente.';
        }
      }

    marciaEsploratore(el, campo, {
      seme: `speciale-${codicePulito}`,
      onTratto: (stato) => {
        if (fine) return;
        turnoesp = stato?.tratti ?? turnoesp + 1;
        ultimaPos = stato?.pos ?? campo.partenza;
       localStorage.setItem(`speciale-pos-${codicePulito}`,JSON.stringify({ x: ultimaPos.x, y: ultimaPos.y, tratti: turnoesp }));
        ultimiAnimali = animaliAlTurno(campo, codicePulito, turnoesp, ultimaPos);
        verificaPericolo(ultimaPos, ultimiAnimali);
      },

      onArrivo: (stato) => {
        if (fine) return;
        fine = true;
          fermatimer();
        el.insertAdjacentHTML(
          'beforeend',
          `<div class="msg bene">🚩 Traguardo raggiunto in ${stato.tratti} tratti!</div>`,
        );
      },
  });
  }
}


function animaliAlTurno(campo, codice, n, bersaglio = null) {
  const r0 = generatore(`animali-init-${codice}`);
  const animali = [
    new Lupo(campo, puntoLibero(campo, r0), r0.intero(360)),
    new Lupo(campo, puntoLibero(campo, r0), r0.intero(360)),
    new Vipera(campo, puntoLibero(campo, r0), r0.intero(360)),
    new Vipera(campo, puntoLibero(campo, r0), r0.intero(360)),
    new Orso(campo, puntoLibero(campo, r0), r0.intero(360)),
    new Orso(campo, puntoLibero(campo, r0), r0.intero(360)),
  ];
  const soglia_inseguimento=200;
  for (let t = 1; t <= n; t++) {
    const rt = generatore(`animali-${codice}-t-${t}`);
    for (const a of animali) {
      let azimut = rt.intero(360);
      if (bersaglio && a?.pos && dist(a.pos, bersaglio)<soglia_inseguimento) {
        const verso = azimutTra(campo, a.pos, bersaglio);
        const errore = rt.intero(41)-20 ; 
        azimut = (verso + errore + 360) % 360;
      }
      a.Insegui(azimut, rt.intero(50) + 1);
    }
  }
  return animali;
}


function puntoLibero(campo, r) {
  for (let tentativi = 0; tentativi < 200; tentativi++) {
    const p = { x: 50 + r.intero(900), y: 50 + r.intero(900) };
    if (!urtoIn(campo, p, 20) && dist(p, campo.partenza) > 300) return p;
  }
  return { x: 500, y: 500 };
}

 
