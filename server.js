import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buy, catalog, caught, choose, doAction, escaped, GameError, meet, newGame, ride, VERSION, view } from './game/engine.js';
import { createStats, statsPage } from './game/stats.js';

const root = dirname(fileURLToPath(import.meta.url));
const MAX_BODY = 1024;
const MAX_GAMES = 500;
const MAX_FAILURES = 5;
const LOCK_MS = 15 * 60 * 1000;

// Explicit list: nothing else on disk is reachable.
const STATIC = {
  '/': ['index.html', 'text/html'],
  '/app.js': ['app.js', 'text/javascript'],
  '/map.js': ['map.js', 'text/javascript'],
  '/world.js': ['world.js', 'text/javascript'],
  '/minigames.js': ['minigames.js', 'text/javascript'],
  '/style.css': ['style.css', 'text/css'],
  '/stats.css': ['stats.css', 'text/css'],
  '/iso.js': ['iso.js', 'text/javascript'],
  '/sprites.js': ['sprites.js', 'text/javascript'],
  '/assets/buildings.png': ['assets/buildings.png', 'image/png'],
  '/assets/cars.png': ['assets/cars.png', 'image/png'],
  '/assets/details.png': ['assets/details.png', 'image/png'],
  '/assets/LICENSE.txt': ['assets/LICENSE.txt', 'text/plain'],
};

const HEADERS = {
  'Content-Security-Policy': "default-src 'self'",
  'X-Content-Type-Options': 'nosniff',
  // The game changes often: a phone must never run yesterday's files.
  'Cache-Control': 'no-store',
};

function loadGames(file) {
  try {
    const saved = Object.entries(JSON.parse(readFileSync(file, 'utf8')));
    // A character was renamed: games saved in the middle of her scenes must still open.
    const renamed = { miri: 'jess', miricommenti: 'jesscommenti' };
    for (const [, state] of saved) {
      for (const key of ['event', 'lastEvent']) {
        if (Object.hasOwn(renamed, state[key])) state[key] = renamed[state[key]];
      }
    }
    return new Map(saved.filter(([, state]) => state.v === VERSION));
  } catch (err) {
    if (err.code !== 'ENOENT') console.warn(`Salvataggi illeggibili, riparto da zero: ${err.message}`);
    return new Map();
  }
}

function send(res, status, body, type = 'application/json') {
  res.writeHead(status, { ...HEADERS, 'Content-Type': type.startsWith('image/') ? type : `${type}; charset=utf-8` });
  res.end(type === 'application/json' ? JSON.stringify(body) : body);
}

async function readJson(req) {
  // A JSON content type forces a CORS preflight, so other sites cannot post here.
  if (!req.headers['content-type']?.startsWith('application/json')) {
    throw new GameError('Serve JSON.');
  }
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > MAX_BODY) throw new GameError('Richiesta troppo grande.');
  }
  try {
    const body = JSON.parse(raw);
    if (body && typeof body === 'object') return body;
  } catch {
    // handled below
  }
  throw new GameError('JSON non valido.');
}

// HTTP Basic for the statistics page: any user name, one password, a pause after repeated misses.
function createGate(password) {
  const digest = (text) => createHash('sha256').update(text).digest();
  const expected = digest(password);
  const failures = new Map();
  return (req) => {
    const who = req.headers['cf-connecting-ip'] ?? req.socket.remoteAddress;
    const miss = failures.get(who);
    if (miss && Date.now() - miss.at > LOCK_MS) failures.delete(who);
    else if (miss?.count >= MAX_FAILURES) return 429;
    const [scheme, encoded = ''] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Basic') return 401;
    const sent = Buffer.from(encoded, 'base64').toString('utf8');
    if (timingSafeEqual(digest(sent.slice(sent.indexOf(':') + 1)), expected)) {
      failures.delete(who);
      return 200;
    }
    failures.set(who, { count: (failures.get(who)?.count ?? 0) + 1, at: Date.now() });
    if (failures.size > 1000) failures.delete(failures.keys().next().value);
    return 401;
  };
}

export function createApp({
  saveFile = join(root, 'data', 'saves-v3.json'),
  statsFile = join(dirname(saveFile), 'stats.json'),
  statsPassword = process.env.STATS_PASSWORD ?? '',
} = {}) {
  const games = loadGames(saveFile);
  const stats = createStats(statsFile);
  const gate = statsPassword ? createGate(statsPassword) : null;

  // Counting must never break the game.
  function count(task) {
    try {
      task();
    } catch (err) {
      console.warn(`Statistiche non salvate: ${err.message}`);
    }
  }

  function persist() {
    mkdirSync(dirname(saveFile), { recursive: true });
    writeFileSync(`${saveFile}.tmp`, JSON.stringify(Object.fromEntries(games)));
    renameSync(`${saveFile}.tmp`, saveFile);
  }

  function find(id) {
    const state = games.get(id);
    if (!state) throw new GameError('Partita non trovata.');
    return state;
  }

  const routes = {
    '/api/new': (body) => {
      const id = randomUUID();
      games.set(id, newGame(body));
      while (games.size > MAX_GAMES) games.delete(games.keys().next().value);
      return { id, state: view(games.get(id)) };
    },
    '/api/load': ({ id }) => ({ id, state: view(find(id)) }),
    '/api/action': ({ id, action, score }) => ({ id, state: view(doAction(find(id), action, score)) }),
    '/api/caught': ({ id }) => ({ id, state: view(caught(find(id))) }),
    '/api/escaped': ({ id }) => ({ id, state: view(escaped(find(id))) }),
    '/api/meet': ({ id, go }) => ({ id, state: view(meet(find(id), go !== false)) }),
    '/api/ride': ({ id, to }) => ({ id, state: view(ride(find(id), to)) }),
    '/api/buy': ({ id, item }) => ({ id, state: view(buy(find(id), item)) }),
    '/api/choose': ({ id, option }) => ({ id, state: view(choose(find(id), option)) }),
  };

  return createServer(async (req, res) => {
    try {
      const path = req.url.split('?')[0];
      if (req.method === 'GET' && path === '/favicon.ico') return res.writeHead(204).end();
      if (req.method === 'GET' && path === '/api/catalog') return send(res, 200, catalog());
      if (req.method === 'GET' && path === '/stats' && gate) {
        const status = gate(req);
        if (status === 200) return send(res, 200, statsPage(stats.summary()), 'text/html');
        if (status === 401) res.setHeader('WWW-Authenticate', 'Basic realm="statistiche", charset="UTF-8"');
        return send(res, status, { error: status === 429 ? 'Troppi tentativi. Riprova tra un quarto d’ora.' : 'Serve la password.' });
      }
      if (req.method === 'GET' && Object.hasOwn(STATIC, path)) {
        const [file, type] = STATIC[path];
        if (path === '/') count(() => stats.visit());
        return send(res, 200, await readFile(join(root, 'public', file)), type);
      }
      if (req.method === 'POST' && Object.hasOwn(routes, path)) {
        const result = routes[path](await readJson(req));
        if (path !== '/api/load') persist();
        const header = req.headers['x-visitor'];
        count(() => stats.record({
          id: result.id,
          visitor: /^[\w-]{8,64}$/.test(header ?? '') ? header : undefined,
          state: games.get(result.id),
          created: path === '/api/new',
          move: path !== '/api/new' && path !== '/api/load',
        }));
        return send(res, 200, result);
      }
      send(res, 404, { error: 'Non trovato.' });
    } catch (err) {
      if (err instanceof GameError) return send(res, 400, { error: err.message });
      console.error(err);
      send(res, 500, { error: 'Errore del server.' });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || '127.0.0.1';
  createApp().listen(port, host, () => console.log(`Maranza Simulator: http://${host}:${port}`));
  // As PID 1 in a container Node ignores SIGTERM. Saves are written synchronously, so just leave.
  process.on('SIGTERM', () => process.exit(0));
}
