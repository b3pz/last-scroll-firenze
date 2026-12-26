# L’ultimo scroll — Firenze

Avventura narrativa natalizia in italiano. Lapo ha un’ora prima del brindisi di mezzanotte con Sara. Il giocatore esplora Firenze e i ricordi della famiglia in prima persona.

[Gioca su GitHub Pages](https://b3pz.github.io/last-scroll-firenze/)

## Come giocare

- Trascina la scena per guardarti intorno.
- Usa **Avanti** e **Indietro** per avvicinarti e allontanarti. Sono disponibili anche le frecce e WASD.
- Seleziona un punto luminoso per osservare un oggetto, parlare o cambiare inquadratura.
- **Punti della scena** mostra tutte le interazioni, comprese quelle fuori dall’inquadratura.
- Apri il **Telefono** per leggere la chat, scorrere il feed e seguire la notifica.
- Il menu permette di riprendere la partita salvata nel browser. **Scelta precedente** ripristina lo stato narrativo precedente.

## Percorso

Prologo, presenza, ponte di papà, Lungarno, piazza futura ed epilogo. Le azioni con Teresa e Nico modificano il finale. Il ponte, le arance e la piazza hanno interazioni dedicate.

La visuale usa piani illustrati, sprite e una camera limitata con parallasse. Non è una città 3D percorribile liberamente. Le pose cambiano con l’azione e non sono cicli completi di camminata. La durata desiderata è 30–40 minuti, da verificare con partite reali.

## Sviluppo

Serve Node.js 20 o successivo.

```sh
npm run dev
npm test
npm run build
npm run preview
```

Il server di sviluppo risponde su http://127.0.0.1:5173. Il workflow pubblica la build su GitHub Pages da main.

- `src/adventure.js` contiene stati, scene, scelte e conseguenze.
- `src/projection.js` calcola la camera 2.5D e i suoi limiti.
- `src/adventure-ui.js` gestisce movimento, telefono e interazioni.
- `src/depth.css` adatta la scena a desktop e telefono.
- `public/assets/depth/` contiene i livelli di primo piano e gli epiloghi.
- `public/assets/sprites/v2/` contiene le 50 pose trasparenti.
- `design/` contiene sceneggiatura, dialoghi e catalogo delle pose.
- `tests/` verifica collegamenti, condizioni, risorse e limiti della camera.

La galleria iniziale permette di esaminare le pose e gli altri asset. Il suono ambientale si attiva dal comando Suono.
