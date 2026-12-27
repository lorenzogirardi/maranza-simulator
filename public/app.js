import { PLACES } from './map.js';
import { MINIGAMES } from './minigames.js';
import { createWorld } from './world.js';

const STORE = 'maranza-id';
const HINTS = 'maranza-hints';
const BARS = [['aura', 'Rispetto'], ['fra', 'I fra'], ['hype', 'Hype'], ['voti', 'Voti'], ['mamma', 'Mamma'], ['guai', 'Guai'], ['allarme', 'Allarme TG'], ['batteria', 'Batteria']];
const LABELS = { euro: '€', aura: 'rispetto', fra: 'fra', hype: 'hype', voti: 'voti', mamma: 'mamma', guai: 'guai', allarme: 'allarme', batteria: 'batteria' };
const BAD = new Set(['guai', 'allarme']);
const HOW_TO = {
  giro: 'Tocca la mappa e raggiungi tutti i segnali prima che scada il tempo.',
  furtivo: 'Raggiungi il segnale senza farti vedere: stai fuori dai coni gialli.',
  ritmo: 'Tocca la corsia quando la freccia arriva sulla linea.',
  memoria: 'Guarda la sequenza e ripetila.',
  mira: 'Tocca ORA quando la tacca è nella zona verde.',
};

const $ = (selector) => document.querySelector(selector);
let id = localStorage.getItem(STORE);
let state = null;
let catalog;
let busy = false;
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
  onMissionEnd: (score, actionId) => {
    $('#mission').hidden = true;
    send('/api/action', { action: actionId, score });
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
  const stars = Math.floor(state.guai / 20);
  $('#hud').hidden = false;
  $('#clock').textContent = `Giorno ${state.day}/${state.days} ${'●'.repeat(state.moves)}${'○'.repeat(3 - state.moves)}`;
  $('#money').textContent = `${state.euro} €`;
  $('#stars').textContent = stars ? '★'.repeat(Math.min(5, stars)) : '';
  $('#stats').replaceChildren(...BARS.map(([key, label]) => {
    const row = el('div', undefined, { className: BAD.has(key) && state[key] >= 60 ? 'stat warn' : 'stat' });
    row.append(el('span', label), el('progress', undefined, { max: 100, value: state[key] }), el('span', state[key]));
    return row;
  }));
  const items = new Set(catalog.items.filter((i) => state.items.includes(i.id)).map((i) => i.slot));
  world.setLook({ items, stars, movesLeft: state.moves });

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
  openSheet(
    'MARANZA SIMULATOR',
    el('p', 'Dieci giorni per diventare qualcuno nel quartiere. Tocca e cammina.'),
    name,
    button('Inizia', () => send('/api/new', { nome: name.value }), { className: 'primary' }),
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
  const main = Object.entries(action.effects)
    .filter(([key]) => key !== 'batteria')
    .map(([key, n]) => `${n > 0 ? '+' : ''}${n} ${LABELS[key]}`)
    .join(' · ');
  return `${main || 'Ricarica'}${action.risk ? ' · rischioso' : ''}`;
}

function openPlace(placeId) {
  if (!state || state.event || state.ending) return;
  const place = PLACES.find((p) => p.id === placeId);
  const choices = catalog.actions.filter((a) => a.at === placeId).map((action) => {
    const missing = Object.entries(action.needs ?? {}).find(([key, min]) => state[key] < min);
    const node = button(action.name, () => prepare(action), { disabled: Boolean(missing) });
    node.append(el('small', missing
      ? (missing[0] === 'euro' ? `Servono ${missing[1]} €` : 'Telefono scarico: carica a casa')
      : summary(action)));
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
    node.append(el('small', owned ? 'Addosso' : `${item.price} € · +${item.aura} rispetto`));
    return node;
  }));
  $('#close').hidden = false;
}

function prepare(action) {
  const { mission } = action;
  if (!mission) return send('/api/action', { action: action.id });
  openSheet(
    action.name,
    el('p', mission.hint),
    el('p', HOW_TO[mission.type], { className: 'dim' }),
    button('VIA!', () => start(action), { className: 'primary' }),
    button('Salta (risultato normale)', () => send('/api/action', { action: action.id })),
  );
  $('#close').hidden = false;
  return undefined;
}

async function start({ id: actionId, name, mission }) {
  if (mission.type in MINIGAMES) {
    const stage = el('div', undefined, { className: 'stage' });
    openSheet(name, stage);
    $('#close').hidden = true;
    const score = await MINIGAMES[mission.type](stage, { beep, icons: mission.icons });
    await send('/api/action', { action: actionId, score });
  } else {
    closeSheet();
    $('#mission').hidden = false;
    world.startMission(actionId, mission);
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
$('#places').replaceChildren(...PLACES.map((p) => button(p.icon, () => {
  if (!world.status) world.walkToPlace(p.id);
}, { title: p.name, ariaLabel: p.name })));

catalog = await api('/api/catalog');
if (id) await send('/api/load', {});
else showStart();
if (state) showHints();
new MutationObserver(() => { if (!$('#hud').hidden && $('#sheet').hidden) showHints(); })
  .observe($('#sheet'), { attributes: true });
