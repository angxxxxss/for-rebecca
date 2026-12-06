# Il giardino incantato del nostro amore

Il sito è statico. Per vederlo in locale, avvia `python3 -m http.server 8000` dalla cartella del progetto e apri `http://localhost:8000`.

## Personalizza il regalo

Apri `config.js`. Qui trovi il nome di Rebecca, il titolo del sito, gli auguri, i paragrafi e la firma della lettera, la dedica musicale, la palette e i tempi delle animazioni in millisecondi.

- Carica la tua traccia audio autorizzata in `assets/music/song.mp3`. Aggiorna `music.file` se usi un nome o un formato diverso.
- Carica la copertina in `assets/images/cover.jpg` e imposta `music.cover` su `'assets/images/cover.jpg'`. Lascia il campo vuoto per mantenere l'etichetta con il cuore.
- Compila `music.title` e `music.artist`. Puoi anche impostare il volume (da 0 a 1) e la ripetizione iniziale.

La canzone parte con il pulsante Play e continua mentre si legge la lettera o con il lettore minimizzato. Il sito usa l'audio HTML5 e, quando disponibile, Web Audio per il visualizzatore e il controllo del livello.
