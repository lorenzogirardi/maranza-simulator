import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { ACTIONS, DAYS, ITEMS } from '../game/data.js';
import { buy, catalog, caught, choose, doAction, GameError, newGame, view } from '../game/engine.js';
import { blocked, findPath, GUARD_ROUTES, MARKET_DOOR, PLACES, SPOTS } from '../public/map.js';
import { createApp } from '../server.js';

// Plays one game. `pickAction` returns the next action id.
function playOut(seed, pickAction) {
  const state = newGame('Test', seed);
  for (let step = 0; step < 1000 && !state.ending; step += 1) {
    if (state.event) {
      choose(state, (seed + step) % view(state).event.options.length);
      continue;
    }
    try {
      doAction(state, pickAction(state, step));
    } catch (err) {
      if (!(err instanceof GameError)) throw err;
      doAction(state, 'carica');
    }
  }
  return state;
}

test('random games always end with stats in range', () => {
  const ids = Object.keys(ACTIONS);
  for (let seed = 1; seed <= 500; seed += 1) {
    const state = playOut(seed, (s, step) => ids[(seed * 7 + step * 13 + s.day) % ids.length]);
    assert.ok(state.ending, `seed ${seed} never ended`);
    assert.ok(state.euro >= 0);
    for (const key of ['aura', 'fra', 'hype', 'voti', 'mamma', 'guai', 'allarme', 'batteria']) {
      assert.ok(state[key] >= 0 && state[key] <= 100, `${key}=${state[key]}`);
    }
  }
});

test('focused strategies can reach their endings', () => {
  const reached = (strategy) => new Set(
    Array.from({ length: 50 }, (_, i) => playOut(i + 1, strategy).ending.title),
  );
  const cycle = (...list) => (_, step) => list[step % list.length];
  assert.ok(reached(cycle('scuola', 'scuola', 'mamma')).has('Il colpo di scena'));
  assert.ok(reached(cycle('tiktok', 'carica', 'volantini', 'traccia', 'mamma')).has('Disco di latta'));
  // Respect mostly comes from the shop: earn, then dress up.
  const shopper = (state, step) => {
    for (const item of ['piranha', 'borsello', 'kaimano', 'smanicato', 'cassa', 'catenina', 'cappello']) {
      if (!state.items.includes(item) && state.euro >= ITEMS[item].price) buy(state, item);
    }
    return cycle('consegne', 'brutto', 'carica', 'consegne', 'mamma', 'carica')(state, step);
  };
  assert.ok(reached(shopper).has('Re del Piazzale'));
  assert.ok(reached(cycle('raduno', 'volantini', 'carica')).has('Emergenza nazionale'));
  assert.ok(reached(cycle('recita', 'carica')).has('Emergenza nazionale'));
  assert.ok(reached(cycle('tarocchi', 'brutto', 'mamma')).has('Vieni a prenderlo, signora'));
  assert.ok(reached(cycle('piazzale', 'mamma', 'scuola', 'piazzale', 'carica')).has('Fratello di tutti'));
});

test('invalid moves are refused and change nothing', () => {
  const state = newGame('  x  ', 1);
  const before = structuredClone(state);
  assert.throws(() => doAction(state, 'toString'), GameError);
  assert.throws(() => buy(state, 'borsello'), GameError);
  assert.throws(() => choose(state, 0), GameError);
  assert.deepEqual(state, before);
});

test('upgrading a fake replaces it and adds only the difference', () => {
  const state = newGame('x', 1);
  state.euro = 500;
  buy(state, 'piranhaFake');
  buy(state, 'piranha');
  assert.deepEqual(state.items, ['piranha']);
  assert.equal(state.aura, 10 + ITEMS.piranha.aura);
  assert.throws(() => buy(state, 'piranhaFake'), GameError);
});

test('view hides internals and caps the day', () => {
  const state = newGame('x', 1);
  state.day = DAYS + 1;
  assert.equal(view(state).day, DAYS);
  assert.equal(view(state).seed, undefined);
});

test('mission score changes rewards, not costs', () => {
  const play = (score) => {
    const state = newGame('x', 3);
    doAction(state, 'volantini', score);
    return state;
  };
  assert.equal(play(undefined).euro, 60 + 28);
  assert.equal(play(1).euro, 60 + 42);
  assert.equal(play(0).euro, 60 + 14);
  assert.equal(play(0).aura, play(1).aura);
  for (const bad of [2, -1, '1', NaN, null]) assert.throws(() => play(bad), GameError);
});

test('the patrol only catches wanted players', () => {
  const state = newGame('x', 1);
  assert.throws(() => caught(state), GameError);
  state.guai = 60;
  caught(state);
  assert.equal(state.guai, 35);
  assert.equal(state.euro, 40);
  assert.equal(state.moves, 3);
});

test('every place and mission target can be walked to', () => {
  const goals = [...PLACES.map((p) => p.door), MARKET_DOOR, ...SPOTS];
  for (const goal of goals) {
    assert.ok(!blocked(...goal), `${goal} is inside a wall`);
    const path = findPath(PLACES[0].door, goal);
    assert.deepEqual(path.at(-1) ?? PLACES[0].door, goal, `no route to ${goal}`);
    for (const point of path) assert.ok(!blocked(...point), `route to ${goal} crosses a wall`);
  }
  for (const action of catalog().actions) assert.ok(PLACES.some((p) => p.id === action.at), action.id);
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
  const { id } = await (await post(base, '/api/new', '{"nome":"Sam"}')).json();
  const moved = await (await post(base, '/api/action', JSON.stringify({ id, action: 'scuola' }))).json();
  assert.equal(moved.state.voti, 59);
  assert.equal((await post(base, '/api/new', 'nope')).status, 400);
  assert.equal((await post(base, '/api/new', 'null')).status, 400);
  assert.equal((await post(base, '/api/new', '{}', 'text/plain')).status, 400);
  assert.equal((await post(base, '/api/load', '{"id":"__proto__"}')).status, 400);

  const reloaded = await (await post(await start(), '/api/load', JSON.stringify({ id }))).json();
  assert.equal(reloaded.state.voti, 59);
});
