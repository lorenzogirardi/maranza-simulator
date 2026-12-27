// Anonymous usage figures and the page that shows them. No names, no addresses:
// a player is the random id the browser keeps, a game is what the engine already knows.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

// A longer pause between two requests means the game was left aside.
export const IDLE_MS = 5 * 60 * 1000;
const MAX_ENTRIES = 5000;
const MAX_DAYS = 400;

const romeDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' });
const romeTime = new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', dateStyle: 'short', timeStyle: 'short' });

function trim(object, max) {
  const keys = Object.keys(object);
  for (const key of keys.slice(0, Math.max(0, keys.length - max))) delete object[key];
}

export function createStats(file, now = Date.now) {
  let data = { since: now(), visitors: {}, games: {}, days: {} };
  try {
    data = JSON.parse(readFileSync(file, 'utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') console.warn(`Statistiche illeggibili, riparto da zero: ${err.message}`);
  }

  function save() {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(`${file}.tmp`, JSON.stringify(data));
    renameSync(`${file}.tmp`, file);
  }

  function today() {
    const key = romeDay.format(now());
    data.days[key] ??= { visits: 0, games: 0, moves: 0, ms: 0, players: [] };
    trim(data.days, MAX_DAYS);
    return [key, data.days[key]];
  }

  function visit() {
    today()[1].visits += 1;
    save();
  }

  // One API request on a game. `move` is false for loading a page already in progress.
  function record({ id, visitor, state, created = false, move = false }) {
    const at = now();
    const [key, day] = today();
    const known = data.games[id];
    const game = known ?? { visitor: null, created: at, last: at, ms: 0, moves: 0, days: [] };
    const gap = at - game.last;
    if (known && gap <= IDLE_MS) {
      game.ms += gap;
      day.ms += gap;
    }
    if (created) day.games += 1;
    if (move) {
      game.moves += 1;
      day.moves += 1;
    }
    game.visitor = visitor ?? game.visitor;
    game.last = at;
    Object.assign(game, {
      genere: state.genere,
      partner: state.partnerKind,
      eta: state.eta,
      chapter: state.chapter,
      day: state.day,
      ending: state.ending?.title ?? null,
    });
    if (!game.days.includes(key)) game.days.push(key);
    data.games[id] = game;
    trim(data.games, MAX_ENTRIES);

    // Without a browser id (old page, script) the game stands for the player.
    const player = game.visitor ?? id;
    const person = (data.visitors[player] ??= { first: at, days: [] });
    person.last = at;
    if (!person.days.includes(key)) person.days.push(key);
    trim(data.visitors, MAX_ENTRIES);
    if (!day.players.includes(player) && day.players.length < MAX_ENTRIES) day.players.push(player);
    save();
  }

  return { visit, record, summary: () => summarize(data, now()) };
}

function count(list, key) {
  const totals = new Map();
  for (const item of list) totals.set(key(item), (totals.get(key(item)) ?? 0) + 1);
  return [...totals].sort((a, b) => String(a[0]).localeCompare(String(b[0]), 'it', { numeric: true }));
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function summarize(data, at) {
  const games = Object.values(data.games);
  const people = Object.values(data.visitors);
  const played = games.filter((g) => g.moves > 0);
  const ms = games.reduce((sum, g) => sum + g.ms, 0);
  const days = Object.entries(data.days).sort(([a], [b]) => b.localeCompare(a));
  return {
    since: data.since,
    players: people.length,
    returning: people.filter((p) => p.days.length > 1).length,
    active24h: people.filter((p) => at - p.last < 24 * 3600 * 1000).length,
    visits: days.reduce((sum, [, d]) => sum + d.visits, 0),
    games: games.length,
    played: played.length,
    finished: games.filter((g) => g.ending).length,
    moves: games.reduce((sum, g) => sum + g.moves, 0),
    ms,
    meanMs: played.length ? ms / played.length : 0,
    medianMs: median(played.map((g) => g.ms)),
    perPlayerMs: people.length ? ms / people.length : 0,
    days: days.slice(0, 30).map(([date, d]) => ({ date, visits: d.visits, players: d.players.length, games: d.games, moves: d.moves, ms: d.ms })),
    chapters: count(played, (g) => g.chapter),
    endings: count(games.filter((g) => g.ending), (g) => g.ending),
    ages: count(games, (g) => g.eta),
    genders: count(games, (g) => (g.genere === 'f' ? 'Ragazza' : 'Ragazzo')),
    partners: count(games, (g) => (g.partner === 'tipa' ? 'La tipa' : 'Il tipo')),
    recent: [...games].sort((a, b) => b.last - a.last).slice(0, 20),
  };
}

const escape = (value) => String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function duration(ms) {
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ${seconds % 60} s`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

function table(title, head, rows) {
  const cells = (tag, row) => `<tr>${row.map((c) => `<${tag}>${c}</${tag}>`).join('')}</tr>`;
  const body = rows.length ? rows.map((r) => cells('td', r)).join('') : `<tr><td colspan="${head.length}">Ancora niente.</td></tr>`;
  return `<h2>${title}</h2><div class="scroll"><table><thead>${cells('th', head)}</thead><tbody>${body}</tbody></table></div>`;
}

function bars(title, entries) {
  const max = Math.max(1, ...entries.map(([, n]) => n));
  return table(title, ['Voce', 'Partite', ''], entries.map(([label, n]) => [escape(label), n, `<meter max="${max}" value="${n}"></meter>`]));
}

export function statsPage(s) {
  const cards = [
    ['Giocatori', s.players],
    ['Tornati un altro giorno', s.returning],
    ['Attivi nelle ultime 24 ore', s.active24h],
    ['Visite alla pagina', s.visits],
    ['Partite avviate', s.games],
    ['Partite con almeno una mossa', s.played],
    ['Partite finite', s.finished],
    ['Mosse', s.moves],
    ['Tempo di gioco totale', duration(s.ms)],
    ['Tempo medio per partita', duration(s.meanMs)],
    ['Tempo mediano per partita', duration(s.medianMs)],
    ['Tempo medio per giocatore', duration(s.perPlayerMs)],
  ];
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Maranza Simulator: statistiche</title>
<link rel="stylesheet" href="stats.css">
</head>
<body>
<h1>Statistiche</h1>
<p>Dati anonimi dal ${escape(romeTime.format(s.since))}. Il tempo conta solo le pause sotto i ${IDLE_MS / 60000} minuti.</p>
<dl>${cards.map(([label, value]) => `<div><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>
${table('Ultimi 30 giorni', ['Giorno', 'Visite', 'Giocatori', 'Nuove partite', 'Mosse', 'Tempo'], s.days.map((d) => [escape(d.date), d.visits, d.players, d.games, d.moves, duration(d.ms)]))}
${bars('Capitolo raggiunto', s.chapters.map(([c, n]) => [`Capitolo ${c}`, n]))}
${bars('Finali', s.endings)}
${bars('Età', s.ages)}
${bars('Protagonista', s.genders)}
${bars('Sta con', s.partners)}
${table('Ultime 20 partite', ['Ultima mossa', 'Tempo', 'Mosse', 'Capitolo', 'Giorno', 'Età', 'Finale'], s.recent.map((g) => [escape(romeTime.format(g.last)), duration(g.ms), g.moves, escape(g.chapter), escape(g.day), escape(g.eta), escape(g.ending ?? '-')]))}
</body>
</html>
`;
}
