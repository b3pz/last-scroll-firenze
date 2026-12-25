# L’ultimo scroll — Una notte a Firenze

Avventura narrativa web in italiano. Alla vigilia di Natale Lapo alterna il feed social alla scoperta della città.

[Gioca alla demo](https://b3pz.github.io/last-scroll-firenze/)

## Prova locale

Serve Node.js 20 o successivo, senza dipendenze esterne.

```sh
npm run dev
```

Apri http://127.0.0.1:5173. Per la versione compilata esegui `npm run build` e `npm run preview`. Per i controlli narrativi esegui `npm test`.

## Come giocare

Segui le scelte nella storia. Nei momenti esplorabili trascina per orientare la visuale, usa Avanti e Indietro per lo zoom o WASD e le frecce su tastiera. Tocca i punti sulla scena per osservare dettagli. Nel feed puoi scorrere e lasciare un cuore. Il menu permette di riprendere la partita salvata sul dispositivo. Puoi tornare alla scelta precedente.

## Contenuti

Cinque capitoli, 26 scene e quattro esiti narrativi. La durata dipende dal ritmo di lettura e dall’esplorazione. Gli scenari sono illustrazioni 2D con panoramica e sprite. Audio ambientale sintetizzato localmente, attivabile dal comando Suono, con volume regolabile. Animazioni articolate dei personaggi e ambienti 3D percorribili restano da sviluppare.

## Struttura

- `src/story.js` scene, scelte e finali
- `src/world.js` visuale e punti interattivi
- `src/main.js` interfaccia e salvataggio locale
- `public/assets/` concept illustrati originali
- `tests/` verifica dei collegamenti e degli esiti

## Pubblicazione

Il workflow GitHub Pages compila e pubblica il sito da `main` con GitHub Actions.

## Archivio visivo

Dalla schermata iniziale apri **Galleria asset** per esaminare personaggi, oggetti, fotografie e scenari. Il catalogo è in `src/assets.js`. Le immagini trasparenti sono in `public/assets/characters/` e `public/assets/objects/`. I ritratti compaiono anche nelle scene narrative.
