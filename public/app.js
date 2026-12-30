import { BUILDINGS, PLACES, STREETS_X, STREETS_Y, WORLD } from './map.js';
import { MINIGAMES } from './minigames.js';
import { createWorld } from './world.js';

const STORE = 'maranza-id';
// A random id, only to count players in the statistics. Plain http has no randomUUID.
const VISITOR = 'maranza-visitor';
if (!localStorage.getItem(VISITOR)) {
  localStorage.setItem(VISITOR, Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(''));
}
const HINTS = 'maranza-hints';
const BARS = [['aura', 'Aura'], ['rispetto', 'Rispetto'], ['partner', 'Partner'], ['famiglia', 'Famiglia'], ['hype', 'Hype'], ['voti', 'Voti'], ['guai', 'Guai'], ['allarme', 'Allarme TG'], ['batteria', 'Batteria']];
const MAIN_BARS = new Set(['aura', 'rispetto', 'famiglia', 'guai']); // the rest is one tap away
const GROUPS = [['fra', 'I fra'], ['compagni', 'Compagni'], ['sette', 'Quartiere 7'], ['quartiere', 'Adulti']];
const BAND_ICONS = ['🌅', '☀️', '🌆', '🌙'];
const LABELS = { euro: '€', merce: 'merce', aura: 'aura', rispetto: 'rispetto', partner: 'partner', famiglia: 'famiglia', fra: 'fra', hype: 'hype', voti: 'voti', guai: 'guai', allarme: 'allarme', compagni: 'compagni', sette: 'sette', quartiere: 'adulti', batteria: 'batteria' };
const BAD = new Set(['guai', 'allarme']);
const HOW_TO = {
  giro: 'Tocca la mappa e raggiungi tutti i segnali prima che scada il tempo.',
  furtivo: 'Raggiungi il segnale senza farti vedere: stai fuori dai coni gialli.',
  ritmo: 'Tocca la corsia quando la freccia arriva sulla linea.',
  memoria: 'Guarda la sequenza e ripetila.',
  mira: 'Tocca ORA quando la tacca è nella zona verde.',
  zuffa: 'Tocca SPINGI più veloce che puoi.',
  frase: 'Leggi e tocca la risposta migliore.',
  abbina: 'Gira due carte alla volta.',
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
  onEscaped: () => send('/api/escaped', {}),
  onTalk: (person) => toast(`${person.name}: ${person.lines[Math.floor(Math.random() * person.lines.length)]}`),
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
  const res = await fetch(`.${path}`, body && {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Visitor': localStorage.getItem(VISITOR) },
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
    // Say why the map goes dark, also when a saved game opens at night.
    if (state.night && (path === '/api/load' || !before?.night)) toast('🌙 È notte: tocca l’orologio per andare a dormire');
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
  $('#clock').textContent = `C${state.chapter}·G${state.day} ${BAND_ICONS[state.band]}${state.school ? '🏫' : ''}`;
  $('#money').textContent = `${state.euro} €`;
  $('#stars').textContent = stars ? `★${stars}` : '';
  const bar = ([key, label]) => {
    const row = el('div', undefined, { className: BAD.has(key) && state[key] >= 50 ? 'stat warn' : 'stat' });
    row.append(el('span', label), el('progress', undefined, { max: 100, value: state[key] }), el('span', state[key]));
    return row;
  };
  const lessons = catalog.subjects.map((s) => `${s.name} ${'★'.repeat(state.materie[s.id])}${'☆'.repeat(s.max - state.materie[s.id])}`);
  $('#stats').replaceChildren(
    el('p', `Obiettivi: ${state.chapterTitle}`, { className: 'dim' }),
    ...goalRows(),
    ...BARS.filter(([key]) => MAIN_BARS.has(key)).map(bar),
    more(
      ...BARS.filter(([key]) => !MAIN_BARS.has(key)).map(bar),
      el('p', 'Gruppi', { className: 'dim' }),
      ...GROUPS.map(bar),
      el('p', 'Materie', { className: 'dim' }),
      el('p', lessons.join(' · ')),
    ),
  );
  const items = new Set(catalog.items.filter((i) => state.items.includes(i.id)).map((i) => i.slot));
  // A monopattino with a flat battery is just something to push.
  const ride = Math.max(1, ...catalog.items.filter((i) => state.items.includes(i.id)).map((i) => (i.id === 'monopattino' && state.batteria < 10 ? 1 : i.speed ?? 1)));
  world.setLook({
    items, stars, band: state.band, girl: state.genere === 'f', places: state.places,
    speed: ride * (1 + state.materie.fisica * 0.04),
    friendly: state.quartiere >= 60, noisy: state.allarme >= 50, aura: state.aura, crowd: state.people,
  });
  $('#places').replaceChildren(...PLACES.filter((p) => state.places.includes(p.id)).map((p) => button(p.icon, () => {
    if (!world.status) world.walkToPlace(p.id);
  }, { title: p.name, ariaLabel: p.name })));
  const asked = state.request;
  $('#request').hidden = !asked;
  if (asked) {
    $('#request').textContent = `❗ ${asked.who} · ${PLACES.find((p) => p.id === asked.at).name} · ${waitText(asked.left)}`;
  }
  showScreen();
}

const waitText = (left) => (left <= 1 ? 'adesso o mai' : `aspetta ${left} fasce`);

// "Everything else" stays open or closed across redraws.
let moreOpen = false;
function more(...content) {
  const node = el('details', undefined, { open: moreOpen });
  node.append(el('summary', 'Tutto il resto'), ...content);
  node.addEventListener('toggle', () => { moreOpen = node.open; });
  return node;
}

const goalRows = () => state.goals.map((g) => el('p', `${g.done ? '✅' : '⬜'} ${g.label}: ${g.now}/${g.need}`));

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
  const ageNote = el('p', undefined, { className: 'dim' });
  const describe = () => { ageNote.textContent = catalog.ages.find((a) => choice.eta >= a.min && choice.eta <= a.max).intro; };
  describe();
  const row = (label, key, options) => {
    const node = el('div', undefined, { className: 'choice' });
    const buttons = options.map(([value, text]) => button(text, () => {
      choice[key] = value;
      describe();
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
    row('Stai con', 'partner', [['tipa', 'Fede, la tipa'], ['tipo', 'Il tipo']]),
    row('Età', 'eta', [16, 17, 18, 19, 20, 21].map((n) => [n, String(n)])),
    ageNote,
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
  if (placeId === 'ciambella' && !state.night) choices.push(button('🛒 Negozio', () => openShop(), { className: 'primary' }));
  if (placeId === 'piazzale' && !state.night) choices.push(button('🧺 Bancarella del tarocco', () => openShop(true), { className: 'primary' }));
  if (state.request?.at === placeId) {
    const node = button(`❗ Raggiungi ${state.request.who}`, () => send('/api/meet', { go: true }), { className: 'main' });
    node.append(el('small', `${state.request.text} Usa questa fascia, ${waitText(state.request.left)}.`));
    choices.unshift(node, button('Dai buca (ma avvisa)', () => send('/api/meet', { go: false })));
  }
  if (placeId === 'bus') {
    choices.push(el('p', 'Sali sul 91 (2 €, non consuma tempo)', { className: 'dim' }));
    for (const to of PLACES.filter((p) => p.id !== 'bus' && state.places.includes(p.id))) {
      choices.push(button(`${to.icon} ${to.name}`, () => rideTo(to.id)));
    }
  }
  openSheet(`${place.icon} ${place.name}`, ...choices);
  $('#close').hidden = false;
}

async function rideTo(to) {
  await send('/api/ride', { to });
  world.teleport(to);
}

// The clock: what time it is, what your age expects, and a way to let the band pass.
function openClock() {
  if (!state || state.event || state.ending || world.status) return;
  const now = state.bands[state.band];
  openSheet(
    `${BAND_ICONS[state.band]} ${now}, giorno ${state.day} di ${state.days}`,
    el('p', state.age, { className: 'box' }),
    el('p', `Obiettivi: ${state.chapterTitle}`, { className: 'dim' }),
    ...goalRows(),
    ...(state.school ? [el('p', 'Adesso c’è lezione: se fai altro risulti assente.')] : []),
    ...(state.night ? [el('p', 'Coprifuoco: uscire costa Famiglia, Guai e batteria.')] : []),
    button(state.night ? '🛏️ Vai a dormire' : '⏭️ Lascia passare', () => send('/api/action', { action: 'aspetta' }), { className: 'primary' }),
  );
  $('#close').hidden = false;
}

function openShop(stall = false) {
  openSheet(`${stall ? '🧺' : '🛒'} Hai ${state.euro} €`, ...catalog.items.filter((item) => !stall || item.stall).map((item) => {
    const owned = state.items.includes(item.id);
    const node = button(item.name, async () => {
      await send('/api/buy', { item: item.id });
      if (!state.event && !state.ending) openShop(stall);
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
    button('Salta (risultato scarso)', () => stageDone(0.4)),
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
    const skill = { ritmo: state.materie.musica, zuffa: state.materie.fisica }[stage.type] ?? 0;
    const score = await MINIGAMES[stage.type](box, { beep, icons: stage.icons, level: stage.level, questions: stage.questions });
    // Lessons are marked on what you did, not on your jacket.
    stageDone(stage.level ? score : Math.min(1, score + bonus + skill * 0.05));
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
  setTimeout(() => toast('🕒 Ogni attività usa una fascia oraria: tocca l’orologio'), 5000);
}

setInterval(() => {
  const status = world.status;
  if (status) $('#mission-info').textContent = `⏱ ${status.left}s · ${status.done}/${status.total}`;
}, 200);

$('#close').addEventListener('click', closeSheet);
$('#clock').addEventListener('click', openClock);
$('#request').addEventListener('click', () => {
  if (state.request && !world.status) world.walkToPlace(state.request.at);
});
$('#abort').addEventListener('click', () => world.abortMission());
// One drop-down at a time: the overview map or the statistics.
function toggle(panel) {
  const show = $(panel).hidden;
  $('#stats').hidden = true;
  $('#map').hidden = true;
  $(panel).hidden = !show;
  $('#toggle-map').setAttribute('aria-expanded', String(!$('#map').hidden));
  if (!$('#map').hidden) drawMap();
}

function drawMap() {
  if (!state || $('#map').hidden) return;
  const ctx = $('#minimap').getContext('2d');
  const radar = world.radar;
  const dot = ([x, y], radius, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  };
  const label = (value, x, y, size) => {
    ctx.font = `bold ${size}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.fillText(value, x, y);
  };
  ctx.setTransform($('#minimap').width / WORLD.w, 0, 0, $('#minimap').height / WORLD.h, 0, 0);
  ctx.fillStyle = '#242a45';
  ctx.fillRect(0, 0, WORLD.w, WORLD.h);
  ctx.fillStyle = '#151830';
  for (const [y, width] of STREETS_Y) ctx.fillRect(0, y, WORLD.w, width);
  for (const [x, width] of STREETS_X) ctx.fillRect(x, 0, width, WORLD.h);
  ctx.fillStyle = '#454a70';
  for (const { rect: [x, y, w, h], label: name } of BUILDINGS) {
    ctx.fillStyle = '#454a70';
    ctx.fillRect(x, y, w, h);
    if (name) label(name, x + w / 2, y + h / 2 + 14, 36);
  }
  for (const place of PLACES) {
    const [x, y, w, h] = place.rect;
    const open = state.places.includes(place.id);
    ctx.fillStyle = open ? place.color : '#353a55';
    ctx.fillRect(x, y, w, h);
    const main = state.actions.some((a) => a.main && a.at === place.id);
    label(open ? `${main ? '⭐' : ''}${place.icon}` : '🔒', x + w / 2, y + h / 2, 62);
    label(place.name, x + w / 2, y + h / 2 + 52, 40);
    if (state.request?.at === place.id) label('❗', x + w - 20, y + 30, 70);
  }
  radar.guards.forEach((g) => dot(g, 22, '#2f6fd0'));
  radar.hunters.forEach((h) => dot(h, 26, '#ff5a5a'));
  if (radar.target) dot(radar.target, 30, '#ff3d9a');
  dot(radar.player, 34, '#000');
  dot(radar.player, 26, '#c6ff3d');
  label('TU', radar.player[0], radar.player[1] - 46, 44);
}

$('#minimap').addEventListener('pointerdown', (event) => {
  const box = $('#minimap').getBoundingClientRect();
  const x = ((event.clientX - box.left) / box.width) * WORLD.w;
  const y = ((event.clientY - box.top) / box.height) * WORLD.h;
  const place = PLACES.find(({ rect: [px, py, w, h] }) => x >= px - 30 && x <= px + w + 30 && y >= py - 30 && y <= py + h + 30);
  if (!place || world.status) return;
  if (!state.places.includes(place.id)) {
    toast(`🔒 ${place.name}: si apre più avanti nella storia`);
    return;
  }
  toggle('#map');
  world.walkToPlace(place.id);
});

setInterval(drawMap, 200);
$('#toggle-stats').addEventListener('click', () => toggle('#stats'));
$('#toggle-map').addEventListener('click', () => toggle('#map'));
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
