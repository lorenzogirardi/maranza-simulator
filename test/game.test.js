import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { ACTIONS, CHAPTERS, EVENTS, FINALES, ITEMS, MAX_DAYS } from '../game/data.js';
import { buy, caught, choose, doAction, GameError, newGame, stars, view } from '../game/engine.js';
import { blocked, findPath, GUARD_ROUTES, MARKET_DOOR, PLACES, SPOTS } from '../public/map.js';
import { createApp } from '../server.js';

const game = (options = {}, seed = 1) => newGame({ nome: 'Test', ...options }, seed);
const LOOKS = [['m', 'tipa'], ['m', 'tipo'], ['f', 'tipa'], ['f', 'tipo']];

const attempt = (fn) => {
  try {
    fn();
    return true;
  } catch (err) {
    if (!(err instanceof GameError)) throw err;
    return false;
  }
};

test('random games always end with stats in range and no unfilled text', () => {
  const ids = [...Object.keys(ACTIONS), 'storia'];
  for (let seed = 1; seed <= 400; seed += 1) {
    const [genere, partner] = LOOKS[seed % 4];
    const state = game({ genere, partner }, seed);
    for (let step = 0; step < 2000 && !state.ending; step += 1) {
      assert.doesNotMatch(JSON.stringify(view(state)), /\{[a-zA-Z]+\}/);
      if (state.event) choose(state, (seed + step) % view(state).event.options.length);
      else if (!attempt(() => doAction(state, ids[(seed * 7 + step * 13) % ids.length], (step % 5) / 4))) {
        attempt(() => doAction(state, 'carica'));
      }
    }
    assert.ok(state.ending, `seed ${seed} never ended`);
    assert.ok(state.euro >= 0 && state.merce >= 0);
    for (const key of ['aura', 'rispetto', 'partner', 'famiglia', 'fra', 'hype', 'voti', 'allarme', 'batteria']) {
      assert.ok(state[key] >= 0 && state[key] <= 100, `${key}=${state[key]}`);
    }
  }
});

// A sensible player: does the chapter mission when ready, otherwise works towards it.
function campaign(genere, partner, seed) {
  const state = game({ genere, partner }, seed);
  const plan = [
    ['piazzale', 'famiglia'],
    ['famiglia', 'ripetizioni', 'consegne', 'carica'],
    ['consegne', 'consegne', 'carica', 'uscita'],
    ['consegne', 'carica'],
    ['piazzale', 'carica'],
    ['ripetizioni', 'famiglia', 'replica'],
  ];
  for (let step = 0; step < 400 && !state.ending; step += 1) {
    if (state.event) {
      choose(state, 0);
      continue;
    }
    if (state.chapter >= 3 && !state.items.includes('monopattino')) attempt(() => buy(state, 'monopattino'));
    if (state.allarme > 40 && attempt(() => doAction(state, 'felpa'))) continue;
    if (state.batteria < 30 && attempt(() => doAction(state, 'carica'))) continue;
    if (!state.single && state.partner < 30 && attempt(() => doAction(state, 'ora'))) continue;
    if (attempt(() => doAction(state, 'storia', 0.8))) continue;
    const options = plan[state.chapter - 1];
    if (!attempt(() => doAction(state, options[step % options.length], 0.8))) attempt(() => doAction(state, 'consegne', 0.8));
  }
  return state;
}

test('the whole campaign can be finished, whoever you play', () => {
  for (const [genere, partner] of LOOKS) {
    let finished = 0;
    for (let seed = 1; seed <= 40; seed += 1) {
      const state = campaign(genere, partner, seed);
      if (state.chapter === CHAPTERS.length && state.day <= MAX_DAYS && state.ending) finished += 1;
    }
    assert.ok(finished >= 36, `${genere}/${partner}: only ${finished}/40 campaigns finished`);
  }
});

test('character choices are validated and shape the text', () => {
  for (const bad of [{ genere: 'x' }, { partner: 'x' }, { eta: 15 }, { eta: 22 }, { eta: '18' }]) {
    assert.throws(() => game(bad), GameError);
  }
  const name = (partner) => view(game({ partner })).actions.find((a) => a.id === 'chiama').name;
  assert.equal(name('tipa'), 'Chiama la tipa');
  assert.equal(name('tipo'), 'Chiama il tipo');
});

test('closed zones, the shop and invalid moves change nothing', () => {
  const state = game();
  const before = structuredClone(state);
  for (const fn of [
    () => doAction(state, 'toString'), () => doAction(state, 'raduno'), () => doAction(state, 'storia'),
    () => buy(state, 'cappello'), () => choose(state, 0), () => doAction(state, 'piazzale', 2),
    () => doAction(state, 'piazzale', NaN),
  ]) assert.throws(fn, GameError);
  assert.deepEqual(state, before);
});

test('the double standard only weighs on the girl', () => {
  const after = (genere) => {
    const state = game({ genere }, 4);
    doAction(state, 'tiktok', 0.5);
    return state.famiglia;
  };
  assert.equal(after('m') - after('f'), -ACTIONS.tiktok.female.effects.famiglia);
});

test('losing the partner is not game over', () => {
  const state = game();
  state.partner = 3;
  doAction(state, 'brutto', 0.5);
  state.event = null;
  state.partner = 0;
  doAction(state, 'carica');
  assert.equal(state.single, true);
  assert.equal(state.ending, null);
  state.event = null;
  assert.throws(() => doAction(state, 'chiama'), GameError);
});

test('clothes raise aura, never respect', () => {
  const state = game();
  state.chapter = 3;
  state.euro = 1000;
  const { rispetto, aura } = state;
  buy(state, 'piranhaFake');
  buy(state, 'piranha');
  assert.deepEqual(state.items, ['piranha']);
  assert.equal(state.aura, aura + ITEMS.piranha.aura);
  assert.equal(state.rispetto, rispetto);
});

test('TeleAllarme reports only when the alarm rises, and pursuit needs a star', () => {
  const state = game();
  assert.throws(() => caught(state), GameError);
  doAction(state, 'carica');
  assert.equal(state.tg, null);
  state.event = null;
  state.allarme = 40;
  doAction(state, 'brutto', 0.5);
  assert.equal(state.tg.n, 1);
  assert.ok(stars(state) >= 2);
  state.event = null;
  caught(state);
  assert.ok(state.allarme < 30);
});

test('every scene has options and every chapter a finale', () => {
  for (const scene of [...EVENTS, ...Object.values(FINALES)]) assert.ok(scene.options.length >= 2, scene.title);
  for (const chapter of CHAPTERS) assert.ok(FINALES[chapter.finale], chapter.title);
});

test('every place and mission target can be walked to', () => {
  const goals = [...PLACES.map((p) => p.door), MARKET_DOOR, ...SPOTS];
  for (const goal of goals) {
    assert.ok(!blocked(...goal), `${goal} is inside a wall`);
    const path = findPath(PLACES[0].door, goal);
    assert.deepEqual(path.at(-1) ?? PLACES[0].door, goal, `no route to ${goal}`);
    for (const point of path) assert.ok(!blocked(...point), `route to ${goal} crosses a wall`);
  }
  const places = new Set(PLACES.map((p) => p.id));
  for (const chapter of CHAPTERS) for (const id of [...chapter.opens, chapter.at]) assert.ok(places.has(id), id);
  for (const action of Object.values(ACTIONS)) assert.ok(places.has(action.at), action.at);
});

test('guards never walk through walls', () => {
  for (const [name, routes] of Object.entries(GUARD_ROUTES)) {
    for (const [[x1, y1], [x2, y2]] of routes) {
      for (let k = 0; k <= 1; k += 0.02) {
        assert.ok(!blocked(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, 0), `${name} crosses a wall`);
      }
    }
  }
});

test('HTTP API: new game, move, reload from disk, bad input', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'maranza-'));
  const saveFile = join(dir, 'saves.json');
  const servers = [];
  t.after(() => {
    servers.forEach((s) => s.close());
    rmSync(dir, { recursive: true, force: true });
  });
  const start = async () => {
    const server = createApp({ saveFile });
    servers.push(server);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    return `http://127.0.0.1:${server.address().port}`;
  };
  const post = (base, path, body, type = 'application/json') =>
    fetch(base + path, { method: 'POST', headers: { 'Content-Type': type }, body });

  const base = await start();
  assert.equal((await fetch(`${base}/`)).status, 200);
  assert.equal((await fetch(`${base}/server.js`)).status, 404);
  const { id } = await (await post(base, '/api/new', '{"nome":"Sam","genere":"f","partner":"tipo","eta":17}')).json();
  const moved = await (await post(base, '/api/action', JSON.stringify({ id, action: 'piazzale' }))).json();
  assert.equal(moved.state.fra, 42);
  assert.equal((await post(base, '/api/new', 'nope')).status, 400);
  assert.equal((await post(base, '/api/new', 'null')).status, 400);
  assert.equal((await post(base, '/api/new', '{}', 'text/plain')).status, 400);
  assert.equal((await post(base, '/api/new', '{"eta":99}')).status, 400);
  assert.equal((await post(base, '/api/load', '{"id":"__proto__"}')).status, 400);

  const reloaded = await (await post(await start(), '/api/load', JSON.stringify({ id }))).json();
  assert.equal(reloaded.state.fra, 42);
});
