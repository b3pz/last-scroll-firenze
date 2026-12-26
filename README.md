# Una vigilia a Firenze

Avventura narrativa natalizia in italiano. Lapo ha un’ora prima del brindisi di mezzanotte con Sara. Il giocatore esplora Firenze e i ricordi della famiglia in prima persona.

[Gioca su GitHub Pages](https://b3pz.github.io/last-scroll-firenze/)

## Capitolo I — La casa di Lapo

Il percorso principale apre un appartamento modellato in 3D con collisioni, luci e arredi. Il capitolo termina sul pianerottolo. Il seguito sul Lungarno resta da sviluppare con lo stesso sistema.

- **W/S** per camminare, **A/D** per spostarsi lateralmente.
- Trascina per guardare oppure attiva **Mouse**. **E** interagisce con l’oggetto al centro.
- Su telefono usa il joystick e trascina la visuale. Tocca le etichette degli oggetti vicini.
- Esplora la chat e il feed, osserva la fotografia, raccogli le chiavi e scegli se prendere il cappotto.
- **Suono** attiva l’ambiente. Il menu permette di salvare e riprendere sul dispositivo.

La demo narrativa precedente rimane nei sorgenti per riferimento. La durata del capitolo richiede un playtest con utenti reali.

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
- `src/spatial.js` gestisce prospettiva WebGL, proiezione delle illustrazioni e movimento.
- `src/adventure-ui.js` gestisce movimento, telefono e interazioni.
- `src/depth.css` adatta la scena a desktop e telefono.
- `public/assets/depth/` contiene i livelli di primo piano e gli epiloghi.
- `public/assets/sprites/v2/` contiene le 50 pose trasparenti.
- `design/` contiene sceneggiatura, dialoghi e catalogo delle pose.
- `tests/` verifica collegamenti, condizioni, risorse e limiti della camera.

La galleria iniziale permette di esaminare le pose e gli altri asset. Il suono ambientale si attiva dal comando Suono.
