# Maranza Simulator

A satirical browser game about growing up in an Italian neighbourhood, built for phones. The game is in Italian.

Six chapters, one small isometric city, and a reputation to build without losing the people who matter. Its structure is inspired by *Tabboz Simulator*; code, art direction and text are original.

No framework and no npm dependencies: plain Node.js on the server, ES modules and canvas in the browser.

## The game

- **Who you are:** a boy or a girl, with a girlfriend (Fede) or a boyfriend, aged 16 to 21.
- **Age changes the rules**, not only the timetable: school, curfew, pay, fines and pocket money differ for 16–17, 18 and 19–21.
- **Four time slots a day.** Every choice spends one: home, friends, school, work, the night out.
- **Six chapters**, each with its own goals, a minimum length and a finale.
- **Tap to move and play.** Missions, chases and short minigames: rhythm, memory, timing, brawl, sentences, matching pairs.
- **Friends in the street.** Jess, Dema, Tito and your partner ask to meet within a few time slots, and notice if you don't.
- **Choices come back** days later.
- **Two kinds of trouble:** what you actually did (*Guai*) and what the TV says you did (*Allarme TG*, up to five stars).
- **Your look matters:** clothes and gear, original or knock-off, move your aura.

The satire is aimed at the system (TV news, brands, the algorithm, the adults), not at the kids. There are no weapons, no muggings, no harassment, no real people or brands, and nothing about the player's origin, religion or skin colour.

## Run it

Requires Node.js 20 or later. There is nothing to install.

```sh
npm start        # http://127.0.0.1:3000
npm test
```

To play from a phone on the same Wi-Fi, run `HOST=0.0.0.0 npm start` and open `http://<computer-ip>:3000`.

Add `?2d` to the address for the flat top-down view instead of the isometric one.

### Configuration

| Variable | Default | Meaning |
|----------|---------|---------|
| `PORT` | `3000` | Listening port |
| `HOST` | `127.0.0.1` | Listening address |
| `STATS_PASSWORD` | unset | Turns on the statistics page |

### Docker

```sh
docker build -t maranza-simulator .
docker run --rm -p 3000:3000 -v maranza-data:/app/data maranza-simulator
```

The build runs the tests. The runtime image is distroless (`lgirardi/lg-node`) and runs as a non-root user; only `/app/data` needs to be writable.

The game uses relative paths, so it also works behind a reverse proxy under a sub-path, provided the proxy strips the prefix and the address ends with `/`.

## Statistics

With `STATS_PASSWORD` set, `/stats` shows players, returning players, play time, daily activity, chapters and endings reached. The browser asks for a user name and a password: any user name is accepted. Five wrong passwords block the client for 15 minutes. Without the variable the page does not exist.

The figures are anonymous: a random identifier kept in the browser, never a name or an IP address. Use it only over HTTPS, because HTTP Basic sends the password in clear.

## Data and security

- Saved games are in `data/saves-v3.json`, at most 500; the oldest is dropped. Version 2 saves are not loaded.
- Statistics are in `data/stats.json`.
- The game itself has no accounts and no rate limit: a game is reached only through its random identifier. If you expose it to the internet, limit requests at the proxy.

## Layout

| Path | Content |
|------|---------|
| `game/data.js` | Actions, shop, chapters, events, friends: **edit content here** |
| `game/engine.js` | Rules, no I/O, seeded randomness |
| `game/lessons.js` | Italian lesson questions |
| `game/stats.js` | Usage figures and the statistics page |
| `server.js` | HTTP API, static files, saves |
| `public/app.js` | Interface |
| `public/world.js` | Walking, missions, chasers |
| `public/map.js` | Map and paths |
| `public/iso.js`, `public/sprites.js` | Isometric drawing and sprite positions |
| `public/minigames.js` | Minigames |
| `test/` | `node --test` suite |

The design documents ("bibles") are in Italian. [`bibbia_v4.md`](bibbia_v4.md) is the current one: characters, map, rules and limits. `bibbia_v3.md`, `bibbia_v2.md` and `BIBBIA.md` are earlier versions.

## Credits

Graphics in `public/assets/` are by [Kenney](https://kenney.nl), released under CC0 (see [`LICENSE.txt`](public/assets/LICENSE.txt)).

The repository has no licence for the code and text yet.
