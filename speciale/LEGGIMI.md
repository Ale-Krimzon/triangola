# Missione speciale: come si lavora

Si programma solo in `speciale/speciale.js` (e in altri file dentro `speciale/`, se servono).
Il resto del gioco non si tocca: se serve una modifica al motore, chiedila nella pull request.

## Pezzi del gioco che puoi usare (in `js/motore/`)

- `caso.js`: `generatore(seme)` → numeri casuali ripetibili: `r()`, `r.intero(n)`, `r.scegli(lista)`, `r.mescola(lista)`.
- `campo.js`: `creaCampo(r, {ruotata, densita, declinazione, rilievo})` crea il campo di 1 km con ostacoli
  e punti di riferimento; `campoSvg(campo, {segni})` disegna la carta; `cammina(campo, pos, azimut, metri)`;
  `visibili(campo, pos)` dice cosa vede l'esploratore; `dist`, `azimutTra`.
- `missione.js`: `cartaNavigatore(el, campo, {...})` (carta con goniometro e segni) e
  `marciaEsploratore(el, campo, {seme, onTratto, onArrivo, nebbia, errore, tappe, ...})` (paesaggio, bussola,
  passi). `onTratto` viene chiamato dopo ogni tratto: è il posto giusto per far muovere i nemici.
- `bussola.js`: `scenaConBussola(el, r, {oggetti, onTocca, gradi})` per un paesaggio con oggetti da toccare.

## La regola più importante: niente server

I due telefoni non si parlano. Tutto quello che entrambi devono vedere (dove sono i nemici, dove va il
traguardo) va calcolato dal **codice partita** e dal **numero del turno**, per esempio
`generatore(\`speciale-${codice}-turno-${n}\`)`. Così i due telefoni ottengono gli stessi numeri.
Quello che sa solo l'esploratore (dove si trova davvero) lo deve dire a voce, come nel resto del gioco.

## Regole del progetto

- Testi in italiano; niente librerie esterne né build: HTML, CSS e moduli JavaScript.
- Pull request verso `develop`, mai verso `main`. Licenze: codice MIT, testi CC BY-SA 4.0.
- Vedi anche CONTRIBUTING.md.
