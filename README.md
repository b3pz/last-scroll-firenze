# L’ultimo scroll — Una notte a Firenze

Avventura narrativa web in italiano. Alla vigilia di Natale Lapo alterna il feed social alla scoperta della città.

[Gioca alla demo](https://b3pz.github.io/last-scroll-firenze/)

## Prova locale

Serve Node.js 20 o successivo, senza dipendenze esterne.

```sh
npm run dev
```

Apri http://127.0.0.1:5173. Per la versione compilata esegui `npm run build` e `npm run preview`.

## Comandi

Trascina sulla scena per orientare la visuale. Usa i pulsanti Avanti e Indietro per avvicinarti e allontanarti. Su tastiera funzionano anche WASD e le frecce. Tocca i punti sulla scena per interagire. Nel telefono scorri con il dito o la rotella, oppure premi Scorri.

## Pubblicazione

Il workflow GitHub Pages compila e pubblica il sito da `main`. Nelle impostazioni Pages della repository selezionare GitHub Actions come sorgente.

## Stato

Capitolo iniziale giocabile con casa, Lungarno, feed, ricordo, incontro e chiamata. La visuale usa scenari dipinti e sprite 2D con zoom e panoramica. La città percorribile in 3D, l’audio e la storia completa di 15 minuti restano da sviluppare.

## Struttura

- `src/world.js` visuale e punti interattivi
- `src/main.js` storia e interfaccia del telefono
- `public/assets/` concept illustrati originali
