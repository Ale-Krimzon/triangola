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
import { generatore, nuovoCodice } from '../js/motore/caso.js';
import { creaCampo, campoSvg, cammina, urtoIn, visibili, dist, azimutTra } from '../js/motore/campo.js';
import { cartaNavigatore, marciaEsploratore } from '../js/motore/missione.js';
import { cartaSvg } from '../js/motore/carta.js';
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
  const rngLupi = generatore(`lupo-${codicePulito}`);
  const campo = creaCampo(r, { ruotata: false, densita: 0.15 });

  let turno = 0;
  let lupiAlTurno = animaliAlTurno(campo, codicePulito, turno, rngLupi);

  if (ruolo === 'nav') {
    el.innerHTML = `
      <div class="controlli">
        <span id="turno">Turno: 0</span>
        <button id="avanti" type="button">Turno successivo</button>
      </div>
      <div id="carta"></div>
    `;

    const cartaEl = document.getElementById('carta');
    const turnoEl = document.getElementById('turno');
    const avantiBtn = document.getElementById('avanti');

    function disegnaAlTurno(lupi, nTurno, campoCorrente) {
      const segni = lupi.map((l) => ({
        x: l.pos.x,
        y: l.pos.y,
        testo: l.icona,
      }));

      // Protezione nel caso campo.boschi non sia un array nel motore
    

     const svg = campoSvg(campo, { segni });
      if (cartaEl) cartaEl.innerHTML = svg;
      if (turnoEl) turnoEl.textContent = `Turno: ${nTurno}`;
    }

    disegnaAlTurno(lupiAlTurno, turno, campo);

    avantiBtn?.addEventListener('click', () => {
      turno++;
      lupiAlTurno = animaliAlTurno(campo, codicePulito, turno, rngLupi);
      disegnaAlTurno(lupiAlTurno, turno, campo);
    });
  } else {
  
    let active = animaliAlTurno(campo, codicePulito, turno, rngLupi);
    let turnoesp=0;
    let fine=false;

    
    const avvisoEl = document.createElement('div');
    avvisoEl.className = 'msg avviso';
    avvisoEl.setAttribute('aria-live', 'polite');
    el.appendChild(avvisoEl); 


    marciaEsploratore(el, campo, {
      seme: `speciale-${codicePulito}`,
      onTratto: (stato) => {
        
    let minimo=Infinity;
    let distanza=0;
    for(const l of active)
    {
      if (l.pos!=null)
      {
       distanza=dist(l.pos,stato.pos);
       if(distanza<minimo)
       {
        minimo=distanza;
       }
    }
    if(minimo<30)
    {
       avvisoEl.setAttribute('aria-live', 'assertive');
       avvisoEl.textContent = '🐺 Sei stato raggiunto da un lupo! Game over.';
       fine=true;
    }
    else if( minimo<60)
    {
        avvisoEl.setAttribute('aria-live', 'polite');
       avvisoEl.textContent = '🐺 Attento.';
    }
      else if( minimo<90)
    {
       avvisoEl.setAttribute('aria-live', 'polite');
       avvisoEl.textContent = '🐺 Si sentono ululati.';
    }
       else 
    {
       avvisoEl.setAttribute('aria-live', 'polite');
       avvisoEl.textContent = ' Procedi tranquillamente.';
    }


  }

        if(fine)
        {
          return;
        }
        turnoesp++;
        active = animaliAlTurno(campo, codicePulito, turnoesp, rngLupi);
       

        const preso = active.some((lupo) => lupo?.pos && dist(stato.pos, lupo.pos) < 30);
        if (preso) {
          fine=true;
          el.insertAdjacentHTML(
            'beforeend',
            `<div class="msg male">🐺 Sei stato raggiunto da un lupo!</div>`,
          );
        }
      },
      onArrivo: (stato) => {
         if(fine)
        {
          return;
        }
        fine=true;
        el.insertAdjacentHTML(
          'beforeend',
          `<div class="msg bene">🚩 Traguardo raggiunto in ${stato.tratti} tratti!</div>`,
        );
      },
    });
  }
}

function animaliAlTurno(campo, codice, n, rngBase) {
  const lupi = [new Lupo(campo, puntoLibero(campo, rngBase), rngBase.intero(360)),new Lupo(campo, puntoLibero(campo, rngBase), rngBase.intero(360)),new Lupo(campo, puntoLibero(campo, rngBase), rngBase.intero(360)),new Lupo(campo, puntoLibero(campo, rngBase), rngBase.intero(360))];
  for (let t = 1; t <= n; t++) {
    const rt = generatore(`lupo-${codice}-t-${t}`);
    for (const lupo of lupi) {
      lupo.Insegui(rt.intero(360), rt.intero(9) + 1);
    }
  }
  return lupi;
}

function MoveAnimals(campo, active) {
  for (const predatore of active) {
    if (!predatore?.pos) continue;
    const metri = predatore.metri || 1;
    const ris = cammina(campo, predatore.pos, predatore.azimut, metri);
    if (ris?.pos) {
      predatore.pos = ris.pos;
    }
  }
}

function puntoLibero(campo, r) {
  for (let tentativi = 0; tentativi < 200; tentativi++) {
    const p = { x: 50 + r.intero(900), y: 50 + r.intero(900) };
    if (!urtoIn(campo, p, 20) && dist(p, campo.partenza) > 300) return p;
  }
  return { x: 500, y: 500 };
}

