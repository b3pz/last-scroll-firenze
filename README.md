# L’ultimo scroll — Una notte a Firenze

Avventura narrativa web in italiano. Alla vigilia di Natale Lapo attraversa Firenze seguendo un messaggio misterioso. Il telefono rimane accessibile durante la storia.

[Gioca su GitHub Pages](https://b3pz.github.io/last-scroll-firenze/)

## I cinque capitoli

| Capitolo | Azione |
| --- | --- |
| Il video impossibile | Apri il video e leggi la notifica. Puoi rispondere a Sara. |
| Il ponte di cartone | Passa a papà i pezzi nell’ordine di montaggio. |
| A due passi | Incontra Teresa e Nico. Raccogli le arance nella borsa e scegli se prestare il telefono e avvia la chiamata. |
| La piazza futura | Osserva tre dettagli in Piazza della Signoria e scegli dove posare lo sguardo. |
| Un minuto per scegliere | Decidi come trascorrere la notte e, se scegli Sara, chiamala. Le azioni precedenti influenzano il finale. |

La storia usa scene illustrate a inquadratura guidata. Non è prevista la navigazione libera in 3D. Le azioni si eseguono con tocchi o clic. Per le arance è disponibile anche il trascinamento. Il salvataggio è locale al browser. La durata dipende dal ritmo di lettura e dalle scelte.

## Avvio locale

Serve Node.js 20 o successivo, senza dipendenze esterne.

```sh
npm run dev
npm test
npm run build
npm run preview
```

Il server di sviluppo è disponibile su http://127.0.0.1:5173. Il workflow in `.github/workflows/` pubblica la build su GitHub Pages da `main`.

## Struttura

- `src/story.js` contiene scene, scelte e finali.
- `src/main.js` gestisce interazioni, telefono e salvataggio.
- `src/phone.js` contiene feed e chat.
- `src/style.css` contiene l’interfaccia adattabile.
- `public/assets/` contiene illustrazioni e oggetti.
- `tests/` verifica collegamenti, finali e risorse.

La galleria iniziale permette di esaminare le risorse visive. Il comando Suono attiva l’audio ambientale sintetizzato nel browser.

## Sviluppo narrativo e nuove pose

La sceneggiatura estesa è in [design/sceneggiatura.md](design/sceneggiatura.md) e i dialoghi in [design/dialoghi.md](design/dialoghi.md). L’obiettivo è un’esperienza di 30–40 minuti, da misurare con partite reali.

Il catalogo delle 50 nuove pose trasparenti è in [design/sprite.md](design/sprite.md). Le pose sono disponibili anche dalla categoria **Pose** della galleria. La demo giocabile conserva il percorso precedente finché la nuova sceneggiatura non sarà integrata.
