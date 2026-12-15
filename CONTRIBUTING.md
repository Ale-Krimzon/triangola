# Contribuire a Triangola!

Grazie se vuoi dare una mano! Triangola! è un progetto aperto, fatto da capi scout volontari: ogni correzione, idea o livello nuovo è benvenuto.

## Il modo più semplice: dirci la tua

Non serve saper programmare né avere un account. Sul sito c'è il pulsante **💬 Dicci la tua**, che apre un modulo **anonimo**: segnalazioni di errori, idee, cose che non si capiscono.

**Ragazzi e ragazze:** usate il modulo. Per iscriversi a GitHub bisogna avere almeno 13 anni, e su GitHub il proprio nome utente resta visibile a tutti. Le vostre idee le portano dentro i capi.

## Correggere un testo (senza installare niente)

Hai trovato un errore in una teoria?

1. Apri il file su GitHub, per esempio [`teoria/01.html`](teoria/01.html).
2. Premi la **matita ✏️** in alto a destra.
3. Correggi e premi **Commit changes… → Propose changes**.
4. Nella pagina della pull request, **cambia la base in `develop`** (vedi sotto) e premi **Create pull request**.

GitHub crea da solo la tua copia del progetto (il *fork*).

## Contribuire con il codice

### 1. Fork e ramo

1. Premi **Fork** in alto a destra: avrai una copia del progetto sul tuo account.
2. Clona il tuo fork in VS Code.
3. Crea un ramo per il tuo lavoro partendo da `develop`, con un nome che dica cosa fai:

   ```
   git switch develop
   git switch -c teoria-sezione-3
   ```

### 2. Provare sul computer

Serve un piccolo server locale (aprire `index.html` con doppio clic non funziona):

- **VS Code**: estensione *Live Server* → tasto destro su `index.html` → *Open with Live Server*;
- **oppure** da terminale: `python -m http.server 8000` e apri `http://localhost:8000`.

In locale il service worker è spento: vedi sempre i file appena salvati.

### 3. La pull request va verso `develop`, non `main`

Questo è importante. `main` è il sito pubblicato: ci si arriva solo da `develop`, quando esce una nuova versione.

Quando apri la pull request, GitHub propone **`base: main`**: cambialo in **`base: develop`** dal menu a tendina. Puoi anche partire da questo link, che ha già `develop` come base:

**https://github.com/triangola-scout/triangola/compare/develop...**

poi premi *compare across forks* e scegli il tuo fork e il tuo ramo.

Lascia spuntata la casella **«Allow edits by maintainers»**: così, se serve un piccolo ritocco, possiamo farlo direttamente senza disturbarti.

Se hai sbagliato base, niente paura: la sistemiamo noi.

## Prima di aprire la pull request

- [ ] Il sito funziona con Live Server e la console del browser (F12) non mostra errori.
- [ ] Ogni **file nuovo** (teoria, livello, immagine, suono) è nell'elenco `FILE` di **`sw.js`**, altrimenti offline non funziona.
- [ ] Una **teoria nuova** è collegata in **`js/dati.js`** (campo `teoria` della sezione).
- [ ] Un **livello nuovo** è in `js/livelli/` ed è elencato nella sezione giusta di `js/dati.js`.
- [ ] Non hai cambiato `versione.js` e `CHANGELOG.md`: li aggiorniamo noi quando esce la versione.

## Come scriviamo

- **Tutto in italiano**: testi, nomi di file, variabili, funzioni e classi CSS (`ricorda`, `larga`, `paginaTeoria`…).
- **Niente build e niente librerie** senza parlarne prima: il sito è HTML, CSS e JavaScript (moduli ES) che il browser legge così come sono.
- **Riusa quello che c'è**: le classi di `css/stile.css`, i colori in `:root`, i pezzi comuni in `js/motore/`.
- **Teoria**: breve e concreta, termini standard, adatta alla fascia d'età della sezione. Il file contiene solo il testo (niente `<html>`, `<head>`, `<script>`): la cornice la mette il sito.
- **Niente servizi esterni** (font, librerie da CDN, statistiche, pubblicità): il sito è usato da minori e deve funzionare offline. Se serve davvero qualcosa online (per esempio un video), parliamone prima.

## Immagini, suoni e altri materiali

- Usa **solo materiale tuo** o con una **licenza compatibile** con CC BY-SA 4.0 (per esempio CC0, CC BY, CC BY-SA). Niente immagini trovate su internet senza licenza, né foto di archivio a pagamento.
- Indica sempre **autore e licenza** nella pull request.
- **Niente foto di persone**, soprattutto di ragazzi, e niente dati personali.
- Preferisci disegni **SVG**; immagini e suoni devono essere leggeri (vanno nella memoria del telefono).
- Loghi di associazioni (per esempio AGESCI) solo con permesso scritto.

## Licenze

Contribuendo accetti che il tuo lavoro sia rilasciato con le licenze del progetto:

- **codice** con licenza [MIT](LICENSE);
- **teoria, testi e disegni** con licenza [CC BY-SA 4.0](LICENSE-CONTENUTI.md).

## Privacy nei commit

Ogni commit mostra pubblicamente nome ed email impostati in git. Se preferisci non mostrare i tuoi:

```
git config user.name "il tuo nome utente GitHub"
git config user.email "ID+utente@users.noreply.github.com"
```

L'indirizzo *noreply* lo trovi su GitHub in **Settings → Emails**, attivando «Keep my email addresses private».

## Dopo la pull request

Leggiamo ogni proposta. Potremmo chiederti qualche modifica oppure sistemarla noi. Quando è pronta la uniamo a `develop`, e uscirà con la versione successiva del sito.
