# Una vigilia a Firenze

Avventura narrativa natalizia in italiano. Lapo ha promesso a Sara di raggiungerla prima di mezzanotte, nel primo Natale senza papà.

[Gioca su GitHub Pages](https://b3pz.github.io/last-scroll-firenze/)

## Percorso giocabile

1. **La casa di Lapo** — esplora l’appartamento, consulta chat e feed, osserva il ricordo di papà, prendi le chiavi e scegli se indossare il cappotto.
2. **Il Lungarno** — incontra Teresa e Nico. Puoi raccogliere le arance nello spazio di gioco, ascoltare, filmare o proseguire. Nico può chiederti il telefono.
3. **La visione e la porta** — osserva il futuro possibile lungo il percorso e scegli come rispondere a Sara. Le scelte precedenti influenzano il finale.

L’orologio segue i passaggi narrativi e lascia il tempo di esplorare. I progressi vengono conservati nel browser. La durata effettiva richiede playtest con persone reali.

## Comandi

- **WASD** per muoversi, **frecce** per ruotare e inclinare la visuale.
- **Spazio / E** per interagire. Nelle finestre usa le frecce per selezionare e Spazio per confermare.
- Trascina la scena o attiva **Mouse** per guardarti intorno.
- Su schermi tattili usa il joystick e trascina la scena. Tocca le etichette vicine.
- **Suono** attiva l’ambiente. **Esc** chiude una finestra o apre la pausa.

## Sviluppo

Node.js 20 o successivo.

```sh
npm run dev
npm test
npm run build
npm run preview
```

- `src/chap1-world.js` e `src/street-world.js` generano le geometrie.
- `src/chap1-render.js` gestisce WebGL, luci e materiali.
- `src/chap1.js` e `src/street-game.js` gestiscono i capitoli.
- `src/journey-state.js` contiene scelte, obiettivi e finali.
- `src/character-motion.js` e `src/spatial-character.js` gestiscono le pose multidirezionali.
- `src/lapo-body.js` gestisce il corpo e i gesti in prima persona.
- `tests/` verifica stati, geometria e controlli.

I sorgenti della precedente versione a scene illustrate rimangono in `src/adventure*` e `src/story.js`. Il percorso attivo parte da `src/main.js`.
