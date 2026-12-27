import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { ACTIONS, CHAPTERS, EVENTS, FINALES, ITEMS, MAX_DAYS } from '../game/data.js';
import { buy, caught, choose, doAction, GameError, meet, newGame, stars, view } from '../game/engine.js';
import { blocked, BUILDINGS, findPath, GUARD_ROUTES, MARKET_DOOR, PLACES, SPOTS, STREETS_X, STREETS_Y, WORLD } from '../public/map.js';
import { createApp } from '../server.js';
import { createStats, IDLE_MS } from '../game/stats.js';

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
  const ids = [...Object.keys(ACTIONS), 'storia', 'aspetta'];
  for (let seed = 1; seed <= 400; seed += 1) {
    const [genere, partner] = LOOKS[seed % 4];
    const state = game({ genere, partner, eta: 16 + (seed % 6) }, seed);
    for (let step = 0; step < 2000 && !state.ending; step += 1) {
      assert.doesNotMatch(JSON.stringify(view(state)), /\{[a-zA-Z]+\}/);
      if (state.event) choose(state, (seed + step) % view(state).event.options.length);
      else if (!attempt(() => doAction(state, ids[(seed * 7 + step * 13) % ids.length], (step % 5) / 4))) {
        attempt(() => doAction(state, 'aspetta'));
      }
    }
    assert.ok(state.ending, `seed ${seed} never ended`);
    assert.ok(state.euro >= 0 && state.merce >= 0);
    for (const key of ['aura', 'rispetto', 'partner', 'famiglia', 'fra', 'hype', 'voti', 'guai', 'allarme', 'batteria', 'compagni', 'sette', 'quartiere']) {
      assert.ok(state[key] >= 0 && state[key] <= 100, `${key}=${state[key]}`);
    }
  }
});

// A sensible player: does the chapter mission when ready, otherwise works on the first open goal.
const RAISES = {
  fra: ['piazzale', 'bigia'], aura: ['zuffa', 'brutto', 'sfida', 'tiktok', 'piazzale'], rispetto: ['ripetizioni', 'replica', 'famiglia'],
  compagni: ['lez_italiano', 'lez_informatica', 'lez_fisica', 'lez_musica'], materie: ['lez_italiano', 'lez_informatica', 'lez_fisica', 'lez_musica'],
  quartiere: ['scarico', 'scusa', 'consegne'], sette: ['sfida', 'gara'], hype: ['traccia', 'tiktok', 'recita'], euro: ['consegne', 'scarico'],
};
const SHOPPING = ['borselloFake', 'piranhaFake', 'cappello', 'catenina', 'kaimano', 'smanicato', 'cassa', 'borsello', 'piranha'];

function campaign(genere, partner, seed, eta = 18, score = 0.8) {
  const state = game({ genere, partner, eta }, seed);
  for (let step = 0; step < 900 && !state.ending; step += 1) {
    if (state.event) {
      choose(state, 0);
      continue;
    }
    const goal = view(state).goals.find((g) => !g.done);
    const key = goal && Object.keys(RAISES).find((k) => goal.label === ({ fra: 'I fra', aura: 'Aura', rispetto: 'Rispetto', compagni: 'Compagni', materie: 'Livelli di materia', quartiere: 'Adulti del quartiere', sette: 'Quartiere 7', hype: 'Hype', euro: 'Soldi' })[k]);
    if (goal?.label === 'Monopattino' && !attempt(() => buy(state, 'monopattino'))) attempt(() => doAction(state, 'consegne', score));
    if (state.event) continue;
    if (key === 'aura') for (const id of SHOPPING) attempt(() => buy(state, id));
    if (state.band !== 3 && state.request && state.band !== (eta >= 19 ? 2 : 0) && attempt(() => meet(state))) continue;
    if (state.band === 3) {
      doAction(state, 'aspetta');
      continue;
    }
    if (view(state).school && attempt(() => doAction(state, RAISES.materie[step % 4], score))) continue;
    if (state.guai > 40 && attempt(() => doAction(state, 'felpa'))) continue;
    if (state.batteria < 30 && attempt(() => doAction(state, 'carica'))) continue;
    if (!state.single && state.partner < 30 && attempt(() => doAction(state, 'ora'))) continue;
    if (attempt(() => doAction(state, 'storia', score))) continue;
    if ((RAISES[key] ?? []).some((id) => attempt(() => doAction(state, id, score)))) continue;
    doAction(state, 'aspetta');
  }
  return state;
}

test('the whole campaign can be finished, whoever you play', () => {
  for (const [genere, partner] of LOOKS) {
    for (const eta of [16, 18, 20]) {
      let finished = 0;
      for (let seed = 1; seed <= 40; seed += 1) {
        const state = campaign(genere, partner, seed, eta);
        if (state.chapter === CHAPTERS.length && state.day <= MAX_DAYS && state.ending) finished += 1;
      }
      assert.ok(finished >= 36, `${genere}/${partner}/${eta}: only ${finished}/40 campaigns finished`);
    }
  }
  // Skipping every minigame is poor, never a dead end.
  assert.ok([1, 2, 3, 4, 5].every((seed) => campaign('f', 'tipo', seed, 18, 0.4).chapter === CHAPTERS.length));
});

test('character choices are validated and shape the text', () => {
  for (const bad of [{ genere: 'x' }, { partner: 'x' }, { eta: 15 }, { eta: 22 }, { eta: '18' }]) {
    assert.throws(() => game(bad), GameError);
  }
  const name = (partner) => view(game({ partner })).actions.find((a) => a.id === 'chiama').name;
  assert.equal(name('tipa'), 'Chiama Fede');
  assert.equal(name('tipo'), 'Chiama il tipo');
});

test('closed zones, the shop and invalid moves change nothing', () => {
  const state = game();
  const before = structuredClone(state);
  for (const fn of [
    () => doAction(state, 'toString'), () => doAction(state, 'raduno'), () => doAction(state, 'storia'),
    () => buy(state, 'piranha'), () => choose(state, 0), () => doAction(state, 'piazzale', 2),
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

test('a chapter cannot be rushed, and skipping pays little', () => {
  const state = Object.assign(game(), { fra: 90, aura: 90 });
  assert.throws(() => doAction(state, 'storia', 1), /Giorni nel capitolo/);
  state.day = 2;
  doAction(state, 'storia', 1);
  const fra = (score) => {
    const fresh = game({}, 3);
    doAction(fresh, 'piazzale', score);
    return fresh.fra;
  };
  assert.ok(fra(0.35) < fra(0.5) && fra(0.5) < fra(1));
});

test('the stall sells from chapter one, and the outfit is a floor for aura', () => {
  const state = game({}, 5);
  assert.throws(() => buy(state, 'piranha'), GameError);
  buy(state, 'borselloFake');
  Object.assign(state, { aura: 15, band: 3 });
  doAction(state, 'aspetta');
  assert.equal(state.aura, 14);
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
  state.guai = 40;
  doAction(state, 'brutto', 0.5);
  assert.equal(state.tg.n, 1);
  assert.ok(stars(state) >= 2);
  state.event = null;
  caught(state);
  assert.ok(state.guai < 18);
});

test('age changes timetable, money, curfew and contracts', () => {
  const at = (eta, band, chapter = 2) => Object.assign(game({ eta }, 9), { band, chapter });
  const lesson = (state) => view(state).actions.find((a) => a.id === 'lez_italiano');
  assert.equal(lesson(at(17, 0)).missing, null);
  assert.equal(lesson(at(17, 2)).missing, 'Solo: mattina');
  assert.equal(lesson(at(20, 2)).missing, null);
  assert.equal(lesson(at(20, 0)).missing, 'Solo: sera');
  assert.notDeepEqual(lesson(at(17, 0)).stages[0].questions, lesson(at(20, 2)).stages[0].questions);

  const absent = (eta) => {
    const state = at(eta, eta >= 19 ? 2 : 0);
    doAction(state, 'aspetta');
    return [state.famiglia, state.voti, state.guai];
  };
  assert.deepEqual(absent(16), [54, 46, 3]);
  assert.deepEqual(absent(18), [58, 45, 0]);
  assert.deepEqual(absent(20), [60, 45, 0]);

  const night = (eta) => {
    const state = at(eta, 3, 1);
    doAction(state, 'piazzale');
    return state.famiglia;
  };
  assert.ok(night(16) < night(18) && night(18) < night(20));

  const fine = (eta) => {
    const state = Object.assign(at(eta, 1, 1), { guai: 60 });
    caught(state);
    return 60 - state.euro;
  };
  assert.deepEqual([fine(16), fine(18), fine(20)], [10, 20, 40]);

  const pay = (eta) => view(at(eta, 1)).actions.find((a) => a.id === 'consegne').effects.euro;
  assert.deepEqual([pay(16), pay(18), pay(20)], [32, 40, 52]);
  assert.ok(EVENTS.find((e) => e.id === 'agenzia').ages.every((group) => group !== 'minori'));
});

test('lessons raise levels up to three, then close', () => {
  const state = Object.assign(game({}, 2), { chapter: 2 });
  for (let level = 1; level <= 3; level += 1) {
    Object.assign(state, { band: 0, event: null });
    doAction(state, 'lez_musica', 1);
    assert.equal(state.materie.musica, level);
  }
  Object.assign(state, { band: 0, event: null });
  assert.throws(() => doAction(state, 'lez_musica', 1), GameError);
});

test('a friend waits a few bands, then it is a no-show', () => {
  const ask = () => Object.assign(game({}, 6), { request: { id: 'beat', until: 3 } });
  assert.equal(view(ask()).request.at, 'piazzale');
  assert.ok(view(ask()).people.find((p) => p.id === 'jess').urgent);
  const there = ask();
  meet(there);
  assert.deepEqual([there.fra, there.band, there.request], [35, 1, null]);
  const no = ask();
  meet(no, false);
  assert.deepEqual([no.fra, no.band], [26, 0]);
  const gone = Object.assign(ask(), { band: 2 });
  doAction(gone, 'aspetta');
  assert.equal(gone.fra, 22);
  assert.throws(() => meet(game()), GameError);
});

test('choices come back days later', () => {
  const state = Object.assign(game({}, 8), { event: 'colletta' });
  choose(state, 0);
  assert.deepEqual(state.pending, [{ id: 'demaRende', day: 4 }]);
  Object.assign(state, { day: 4, event: null });
  doAction(state, 'aspetta');
  assert.equal(state.event, 'demaRende');
  assert.deepEqual(state.pending, []);
  const followUps = EVENTS.flatMap((e) => e.options.map((o) => o.later?.id).filter(Boolean));
  for (const id of followUps) assert.ok(EVENTS.find((e) => e.id === id)?.chained, id);
  assert.equal(followUps.length, EVENTS.filter((e) => e.chained).length);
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

test('buildings stay inside the neighbourhood and off the streets', () => {
  const clear = (from, size, streets) => streets.every(([start, width]) => from + size <= start || from >= start + width);
  for (const { name, label, rect: [x, y, w, h] } of [...PLACES, ...BUILDINGS]) {
    assert.ok(x >= 0 && y >= 0 && x + w <= WORLD.w && y + h <= WORLD.h, `${name ?? label} is outside the map`);
    assert.ok(clear(x, w, STREETS_X) && clear(y, h, STREETS_Y), `${name ?? label} stands on a street`);
  }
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
  for (const path of ['/iso.js', '/sprites.js', '/assets/buildings.png', '/assets/cars.png', '/assets/details.png']) {
    assert.equal((await fetch(base + path)).status, 200, path);
  }
  const { id } = await (await post(base, '/api/new', '{"nome":"Sam","genere":"f","partner":"tipo","eta":17}')).json();
  const moved = await (await post(base, '/api/action', JSON.stringify({ id, action: 'piazzale' }))).json();
  assert.equal(moved.state.fra, 42);
  assert.equal((await post(base, '/api/new', 'nope')).status, 400);
  assert.equal((await post(base, '/api/new', 'null')).status, 400);
  assert.equal((await post(base, '/api/new', '{}', 'text/plain')).status, 400);
  assert.equal((await post(base, '/api/new', '{"eta":99}')).status, 400);
  assert.equal((await post(base, '/api/load', '{"id":"__proto__"}')).status, 400);
  assert.equal((await post(base, '/api/ride', JSON.stringify({ id, to: 'casa' }))).status, 400);
  assert.equal((await post(base, '/api/escaped', JSON.stringify({ id }))).status, 400);

  const reloaded = await (await post(await start(), '/api/load', JSON.stringify({ id }))).json();
  assert.equal(reloaded.state.fra, 42);
});

test('statistics page: off without password, protected with it, counts players and time', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'maranza-'));
  const serve = async (options) => {
    const server = createApp({ saveFile: join(dir, 'saves.json'), ...options });
    await new Promise((done) => server.listen(0, '127.0.0.1', done));
    return [server, `http://127.0.0.1:${server.address().port}`];
  };
  const basic = (password) => ({ Authorization: `Basic ${Buffer.from(`x:${password}`).toString('base64')}` });
  const [off, offBase] = await serve({ statsPassword: '' });
  const [on, base] = await serve({ statsPassword: 'prova-solo-nei-test' });
  try {
    assert.equal((await fetch(`${offBase}/stats`)).status, 404);
    assert.equal((await fetch(`${base}/stats`)).status, 401);
    await fetch(`${base}/`);
    const post = (path, body) => fetch(base + path, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Visitor': 'visitatore-1' }, body: JSON.stringify(body),
    }).then((r) => r.json());
    const { id } = await post('/api/new', { nome: 'NomeSegreto' });
    await post('/api/new', {});
    await post('/api/action', { id, action: 'aspetta' });
    const page = await fetch(`${base}/stats`, { headers: basic('prova-solo-nei-test') });
    assert.equal(page.status, 200);
    const html = await page.text();
    assert.match(html, /<dt>Giocatori<\/dt><dd>1<\/dd>/);
    assert.match(html, /<dt>Partite avviate<\/dt><dd>2<\/dd>/);
    assert.match(html, /<dt>Partite con almeno una mossa<\/dt><dd>1<\/dd>/);
    assert.ok(!html.includes('NomeSegreto') && !html.includes('visitatore-1'));
    for (let i = 0; i < 5; i += 1) assert.equal((await fetch(`${base}/stats`, { headers: basic('sbagliata') })).status, 401);
    assert.equal((await fetch(`${base}/stats`, { headers: basic('prova-solo-nei-test') })).status, 429);
  } finally {
    off.close();
    on.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('play time ignores long pauses', () => {
  const dir = mkdtempSync(join(tmpdir(), 'maranza-'));
  let time = Date.parse('2026-12-27T12:00:00Z');
  const stats = createStats(join(dir, 'stats.json'), () => time);
  const state = newGame();
  stats.record({ id: 'a', state, created: true });
  time += 60_000;
  stats.record({ id: 'a', state, move: true });
  time += IDLE_MS + 1;
  stats.record({ id: 'a', state, move: true });
  assert.equal(stats.summary().ms, 60_000);
  assert.equal(stats.summary().moves, 2);
  rmSync(dir, { recursive: true, force: true });
});
