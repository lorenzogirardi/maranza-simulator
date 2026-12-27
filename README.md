# Maranza Simulator

Gioco satirico in dieci giorni: quartiere visto dall'alto, missioni a tocchi, ispirato per struttura a *Tabboz Simulator*. Codice, grafica e testi sono nuovi.

## Avvio

```sh
npm start        # http://127.0.0.1:3000
npm test
```

Nessuna dipendenza da installare. `PORT` e `HOST` cambiano porta e interfaccia.
Le partite sono salvate in `data/saves.json`.

## Struttura

- `BIBBIA.md`: estetica, slang, luoghi, tono, linee rosse
- `game/data.js`: azioni, negozio, eventi (modifica qui i contenuti)
- `game/engine.js`: regole, senza I/O
- `server.js`: HTTP e salvataggi
- `public/map.js`: mappa e percorsi
- `public/world.js`: camminata, missioni, pattuglia
- `public/minigames.js`: ritmo, memoria, tempismo

## Dal telefono

Sulla stessa rete Wi-Fi: `HOST=0.0.0.0 npm start`, poi dal telefono apri `http://<ip-del-computer>:3000`.
Il gioco non ha password: usalo così solo su reti fidate.
