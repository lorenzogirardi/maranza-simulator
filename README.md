# Maranza Simulator

Gioco satirico in sei capitoli: quartiere visto dall'alto, missioni a tocchi, allarme TG a cinque stelle. Si sceglie ragazzo o ragazza, con la tipa o il tipo, età 16–21. Ispirato per struttura a *Tabboz Simulator*; codice, grafica e testi sono nuovi.

## Avvio

```sh
npm start        # http://127.0.0.1:3000
npm test
```

Nessuna dipendenza da installare. `PORT` e `HOST` cambiano porta e interfaccia.
Le partite sono salvate in `data/saves-v2.json`.

## Struttura

- `bibbia_v2.md`: riferimento attuale (personaggi, mappa, regole, linee rosse); `BIBBIA.md` è la prima versione
- `game/data.js`: azioni, negozio, capitoli, eventi (modifica qui i contenuti)
- `game/engine.js`: regole, senza I/O
- `server.js`: HTTP e salvataggi
- `public/map.js`: mappa e percorsi
- `public/world.js`: camminata, missioni, inseguitori
- `public/minigames.js`: ritmo, memoria, tempismo, zuffa

## Dal telefono

Sulla stessa rete Wi-Fi: `HOST=0.0.0.0 npm start`, poi dal telefono apri `http://<ip-del-computer>:3000`.
Il gioco non ha password: usalo così solo su reti fidate.
