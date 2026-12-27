# Maranza Simulator

Gioco satirico in sei capitoli: quartiere isometrico (`?2d` per la vista piatta dall'alto), missioni a tocchi, allarme TG a cinque stelle. Si sceglie ragazzo o ragazza, con la tipa o il tipo, età 16–21. Quattro fasce orarie al giorno, lezioni a tre livelli, Guai separati dall’Allarme TG, quattro gruppi, bus 91 come viaggio rapido. L’età cambia le regole (16–17, 18, 19–21). Ogni capitolo ha obiettivi e una durata minima; il look conta. Ispirato per struttura a *Tabboz Simulator*; codice, grafica e testi sono nuovi.

## Avvio

```sh
npm start        # http://127.0.0.1:3000
npm test
```

Nessuna dipendenza da installare. `PORT` e `HOST` cambiano porta e interfaccia.
Le partite sono salvate in `data/saves-v3.json` (le partite v2 non vengono caricate).

## Struttura

- `bibbia_v4.md`: riferimento attuale (personaggi, mappa, regole, linee rosse); `bibbia_v3.md`, `bibbia_v2.md` e `BIBBIA.md` sono le versioni precedenti
- `game/data.js`: azioni, negozio, capitoli, eventi (modifica qui i contenuti)
- `game/engine.js`: regole, senza I/O
- `game/lessons.js`: domande di italiano (diurno e serale)
- `server.js`: HTTP e salvataggi
- `public/map.js`: mappa e percorsi
- `public/world.js`: camminata, missioni, inseguitori
- `public/iso.js`: disegno isometrico; `public/sprites.js`: pezzi usati dai fogli
- `public/assets/`: grafica di Kenney, CC0 (vedi `LICENSE.txt`)
- `public/minigames.js`: ritmo, memoria, tempismo, zuffa

## Dal telefono

Sulla stessa rete Wi-Fi: `HOST=0.0.0.0 npm start`, poi dal telefono apri `http://<ip-del-computer>:3000`.
Il gioco non ha password: usalo così solo su reti fidate.
