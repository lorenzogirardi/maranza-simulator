import { PLACES } from './map.js';
import { MINIGAMES } from './minigames.js';
import { createWorld } from './world.js';

const STORE = 'maranza-id';
const HINTS = 'maranza-hints';
const BARS = [['aura', 'Aura'], ['rispetto', 'Rispetto'], ['partner', 'Partner'], ['famiglia', 'Famiglia'], ['fra', 'I fra'], ['hype', 'Hype'], ['voti', 'Voti'], ['allarme', 'Allarme TG'], ['batteria', 'Batteria']];
const LABELS = { euro: '€', merce: 'merce', aura: 'aura', rispetto: 'rispetto', partner: 'partner', famiglia: 'famiglia', fra: 'fra', hype: 'hype', voti: 'voti', allarme: 'allarme', batteria: 'batteria' };
const BAD = new Set(['allarme']);
const HOW_TO = {
  giro: 'Tocca la mappa e raggiungi tutti i segnali prima che scada il tempo.',
  furtivo: 'Raggiungi il segnale senza farti vedere: stai fuori dai coni gialli.',
  ritmo: 'Tocca la corsia quando la freccia arriva sulla linea.',
  memoria: 'Guarda la sequenza e ripetila.',
  mira: 'Tocca ORA quando la tacca è nella zona verde.',
  zuffa: 'Tocca SPINGI più veloce che puoi.',
};

const $ = (selector) => document.querySelector(selector);
let id = localStorage.getItem(STORE);
let state = null;
let catalog;
let busy = false;
let run = null; // the mission being played: its stages and scores
let seenTg = 0;
let muted = false;
let audio;

function beep(frequency, seconds = 0.08) {
  if (muted) return;
  audio ??= new AudioContext();
  audio.resume();
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'square';
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.05, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + seconds);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(audio.currentTime + seconds);
}

// textContent only: the player name never becomes markup.
function el(tag, content, props = {}) {
  const node = Object.assign(document.createElement(tag), props);
  if (content !== undefined) node.textContent = content;
  return node;
}

const button = (label, onclick, props = {}) => el('button', label, { type: 'button', onclick, ...props });

export const world = createWorld($('#world'), {
  onArrive: openPlace,
  onCaught: () => send('/api/caught', {}),
  onMissionEnd: (score) => {
    $('#mission').hidden = true;
    stageDone(score);
  },
});

function closeSheet() {
  $('#sheet').hidden = true;
  world.setPaused(false);
}

function openSheet(title, ...content) {
  world.setPaused(true);
  $('#sheet-title').textContent = title;
  $('#sheet-body').replaceChildren(...content);
  $('#sheet').hidden = false;
}

async function api(path, body) {
  const res = await fetch(path, body && {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

function toast(message) {
  const node = el('p', message);
  $('#toasts').append(node);
  setTimeout(() => node.remove(), 4500);
}

function showChanges(before, after) {
  const changes = Object.keys(LABELS)
    .map((key) => [key, after[key] - before[key]])
    .filter(([key, delta]) => delta && key !== 'batteria');
  if (!changes.length) return;
  const row = el('p', undefined, { className: 'deltas' });
  for (const [key, delta] of changes) {
    const good = BAD.has(key) ? delta < 0 : delta > 0;
    row.append(el('span', `${delta > 0 ? '+' : ''}${delta} ${LABELS[key]}`, { className: good ? 'up' : 'down' }));
  }
  $('#toasts').append(row);
  setTimeout(() => row.remove(), 4500);
  beep(changes.some(([key, delta]) => (BAD.has(key) ? delta > 0 : delta < 0)) ? 180 : 660, 0.15);
}

async function send(path, body) {
  if (busy) return;
  busy = true;
  world.setPaused(true);
  try {
    const before = state;
    const data = await api(path, path === '/api/new' ? body : { id, ...body });
    ({ id, state } = data);
    // A broadcast already there when a game is loaded is old news.
    if (path === '/api/load') seenTg = state.tg?.n ?? 0;
    if (path === '/api/new') seenTg = 0;
    localStorage.setItem(STORE, id);
    $('#sheet').hidden = true;
    if (before && path !== '/api/load') {
      if (state.log[0] !== before.log[0]) toast(state.log[0]);
      showChanges(before, state);
    }
    render();
  } catch (err) {
    toast(err.message);
    if (!state) showStart();
    else closeSheet();
  } finally {
    busy = false;
  }
}

function render() {
  const { stars } = state;
  $('#hud').hidden = false;
  $('#clock').textContent = `Cap ${state.chapter} · G ${state.day} ${'●'.repeat(state.moves)}${'○'.repeat(3 - state.moves)}`;
  $('#money').textContent = `${state.euro} €`;
  $('#stars').textContent = '★'.repeat(stars);
  $('#stats').replaceChildren(...BARS.map(([key, label]) => {
    const row = el('div', undefined, { className: BAD.has(key) && state[key] >= 60 ? 'stat warn' : 'stat' });
    row.append(el('span', label), el('progress', undefined, { max: 100, value: state[key] }), el('span', state[key]));
    return row;
  }));
  const items = new Set(catalog.items.filter((i) => state.items.includes(i.id)).map((i) => i.slot));
  const speed = Math.max(1, ...catalog.items.filter((i) => state.items.includes(i.id)).map((i) => i.speed ?? 1));
  world.setLook({ items, stars, movesLeft: state.moves, speed, girl: state.genere === 'f', places: state.places });
  $('#places').replaceChildren(...PLACES.filter((p) => state.places.includes(p.id)).map((p) => button(p.icon, () => {
    if (!world.status) world.walkToPlace(p.id);
  }, { title: p.name, ariaLabel: p.name })));
  showScreen();
}

function showScreen() {
  if (state.tg && state.tg.n > seenTg) {
    openSheet('📱 Il fatto e il TG',
      el('p', 'Cosa è successo', { className: 'dim' }), el('p', state.tg.fatto, { className: 'box' }),
      el('p', 'Cosa dice TeleAllarme', { className: 'dim' }), el('p', state.tg.titolo, { className: 'box tg' }),
      button('Ok', () => { seenTg = state.tg.n; showScreen(); }, { className: 'primary' }));
    $('#close').hidden = true;
    return;
  }

  if (state.ending) {
    openSheet(state.ending.title, el('p', state.ending.text), button('Gioca ancora', restart, { className: 'primary' }));
    $('#close').hidden = true;
  } else if (state.event) {
    openSheet(state.event.title, el('p', state.event.text), ...state.event.options.map((label, option) =>
      button(label, () => send('/api/choose', { option }))));
    $('#close').hidden = true;
  } else {
    closeSheet();
  }
}

function showStart() {
  const name = el('input', undefined, { id: 'nome', maxLength: 20, placeholder: 'Come ti chiamano, fra?', autocomplete: 'off' });
  const choice = { genere: 'm', partner: 'tipa', eta: 18 };
  const row = (label, key, options) => {
    const node = el('div', undefined, { className: 'choice' });
    const buttons = options.map(([value, text]) => button(text, () => {
      choice[key] = value;
      buttons.forEach((b, i) => b.classList.toggle('on', options[i][0] === value));
    }, { className: choice[key] === value ? 'on' : '' }));
    node.append(el('span', label), ...buttons);
    return node;
  };
  openSheet(
    'MARANZA SIMULATOR',
    el('p', 'Sei capitoli per farti un nome, senza perdere chi conta.'),
    name,
    row('Sei', 'genere', [['m', 'Ragazzo'], ['f', 'Ragazza']]),
    row('Stai con', 'partner', [['tipa', 'La tipa'], ['tipo', 'Il tipo']]),
    row('Età', 'eta', [16, 17, 18, 19, 20, 21].map((n) => [n, String(n)])),
    button('Inizia', () => send('/api/new', { nome: name.value, ...choice }), { className: 'primary' }),
  );
  $('#close').hidden = true;
}

function restart() {
  localStorage.removeItem(STORE);
  id = state = null;
  $('#hud').hidden = true;
  showStart();
}

function summary(action) {
  if (action.main) return `Missione del capitolo: ${state.chapterTitle}`;
  const main = Object.entries(action.effects)
    .filter(([key]) => key !== 'batteria')
    .map(([key, n]) => `${n > 0 ? '+' : ''}${n} ${LABELS[key]}`)
    .join(' · ');
  return `${main || 'Ricarica'}${action.risk ? ' · rischioso' : ''}`;
}

function openPlace(placeId) {
  if (!state || state.event || state.ending) return;
  const place = PLACES.find((p) => p.id === placeId);
  if (!state.places.includes(placeId)) {
    toast(`🔒 ${place.name}: si apre più avanti nella storia`);
    return;
  }
  const choices = state.actions.filter((a) => a.at === placeId).map((action) => {
    const node = button(`${action.main ? '⭐ ' : ''}${action.name}`, () => prepare(action),
      { disabled: Boolean(action.missing), className: action.main ? 'main' : '' });
    node.append(el('small', action.missing ? `${action.main ? 'Missione del capitolo · ' : ''}${action.missing}` : summary(action)));
    return node;
  });
  if (placeId === 'ciambella') choices.push(button('🛒 Negozio', openShop, { className: 'primary' }));
  openSheet(`${place.icon} ${place.name}`, ...choices);
  $('#close').hidden = false;
}

function openShop() {
  openSheet(`🛒 Hai ${state.euro} €`, ...catalog.items.map((item) => {
    const owned = state.items.includes(item.id);
    const node = button(item.name, async () => {
      await send('/api/buy', { item: item.id });
      if (!state.event && !state.ending) openShop();
    }, { disabled: owned || state.euro < item.price });
    node.append(el('small', owned ? 'Tuo' : `${item.price} € · +${item.aura} aura${item.speed ? ' · più veloce' : ''}`));
    return node;
  }));
  $('#close').hidden = false;
}

function prepare(action) {
  if (!action.stages.length) {
    send('/api/action', { action: action.id });
    return;
  }
  run = { action, scores: [] };
  briefing();
}

function briefing() {
  const { action, scores } = run;
  const stage = action.stages[scores.length];
  const count = action.stages.length > 1 ? ` (${scores.length + 1}/${action.stages.length})` : '';
  openSheet(
    `${action.name}${count}`,
    el('p', stage.hint),
    el('p', HOW_TO[stage.type], { className: 'dim' }),
    button('VIA!', () => play(stage), { className: 'primary' }),
    button('Salta (risultato normale)', () => stageDone(0.5)),
  );
  $('#close').hidden = scores.length > 0;
}

// The score of a mission is the average of its stages; a failed stage ends it.
function stageDone(score) {
  const { action, scores } = run;
  scores.push(score);
  if (scores.length < action.stages.length && score > 0.2) {
    briefing();
    return;
  }
  const average = scores.reduce((a, b) => a + b, 0) / action.stages.length;
  run = null;
  send('/api/action', { action: action.id, score: average });
}

async function play(stage) {
  if (stage.type in MINIGAMES) {
    const box = el('div', undefined, { className: 'stage' });
    openSheet(run.action.name, box);
    $('#close').hidden = true;
    // A strong aura helps in challenges.
    const bonus = state.aura >= 50 ? 0.1 : 0;
    const score = await MINIGAMES[stage.type](box, { beep, icons: stage.icons });
    stageDone(Math.min(1, score + bonus));
  } else {
    closeSheet();
    $('#mission').hidden = false;
    world.startMission(run.action.id, stage);
  }
}

function showHints() {
  if (localStorage.getItem(HINTS)) return;
  localStorage.setItem(HINTS, '1');
  toast('👆 Tocca un punto della mappa per camminare');
  setTimeout(() => toast('🟢 Tocca un luogo per entrare e scegliere cosa fare'), 2500);
  setTimeout(() => toast('● Ogni attività usa una mossa: ne hai 3 al giorno'), 5000);
}

setInterval(() => {
  const status = world.status;
  if (status) $('#mission-info').textContent = `⏱ ${status.left}s · ${status.done}/${status.total}`;
}, 200);

$('#close').addEventListener('click', closeSheet);
$('#abort').addEventListener('click', () => world.abortMission());
$('#toggle-stats').addEventListener('click', () => { $('#stats').hidden = !$('#stats').hidden; });
$('#mute').addEventListener('click', () => {
  muted = !muted;
  $('#mute').textContent = muted ? '🔇' : '🔊';
});
catalog = await api('/api/catalog');
if (id) await send('/api/load', {});
else showStart();
if (state) showHints();
new MutationObserver(() => { if (!$('#hud').hidden && $('#sheet').hidden) showHints(); })
  .observe($('#sheet'), { attributes: true });
