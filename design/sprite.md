# L’ultimo scroll — Catalogo sprite

Le immagini sono PNG con trasparenza, in public/assets/sprites/v2. Il manifest.json elenca i percorsi nell’ordine delle pose. Ogni file è una posa autonoma, con lato massimo di 512 pixel. Le pose sono illustrazioni di stato, non fotogrammi consecutivi di un ciclo di camminata.

| Soggetto | Pose |
| --- | --- |
| Lapo | neutro, telefono, offre telefono, ascolta |
| Sara | neutra, disegno, brindisi, ponte |
| Teresa | attesa, raccoglie, parla, cammina |
| Papà | cartone, indica, ride, arco |
| Il Tempo | ferma, indica, si gira, invita |
| Nico | attesa, numero, chiama, dolci |
| Lapo bambino | seduto, arco, regge, ride |
| Sara bambina | disegna, mostra, regge, ride |
| Madre | telefono, guarda figlio, guarda piazza, ripone |
| Bambino | mostra, attende, piega, conserva |
| Mani di Lapo | tiene, scorre, offre, aperte |
| Oggetti | base, archi, corrimano, telefono, foto, borsa |

La galleria del sito permette di selezionare la categoria Pose e aprire ogni immagine. Le dimensioni delle celle ritagliate variano tra i soggetti. Per il posizionamento usare un punto di ancoraggio per i piedi e verificare la scala rispetto allo scenario. Le pose vanno cambiate solo quando cambia l’azione. Per animazioni continue servono fotogrammi intermedi allineati e una verifica dedicata.

La nuova sceneggiatura è in design/sceneggiatura.md e design/dialoghi.md. La demo conserva per ora il percorso della versione precedente. L’integrazione delle nuove interazioni e delle pose nella storia richiede un passaggio successivo.
