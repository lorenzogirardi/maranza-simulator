// Pure game rules: no I/O. State is plain JSON so it can be saved as is.
import { ACTIONS, CHAPTERS, EVENTS, FINALES, ITEMS, MAX_DAYS, MOVES_PER_DAY } from './data.js';

const EVENT_CHANCE = 0.4;
const PAGHETTA = 20;
const PAGHETTA_EVERY = 4;
const PASS = 0.35; // main missions fail below this score
// Positive changes to these stats grow with the mission score.
const REWARDS = new Set(['euro', 'aura', 'rispetto', 'partner', 'famiglia', 'fra', 'hype', 'voti']);
const HEADLINES = ['Ragazzi avvistati', 'Disagio sui mezzi', 'Residenti esasperati', 'Famiglie nel panico', 'Città sotto assedio', 'EMERGENZA NAZIONALE'];

export class GameError extends Error {}

// mulberry32, with the cursor kept in the state for reproducible games
function random(state) {
  state.seed = (state.seed + 0x6d2b79f5) | 0;
  let t = Math.imul(state.seed ^ (state.seed >>> 15), 1 | state.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const pick = (state, list) => list[Math.floor(random(state) * list.length)];
const clamp = (n) => Math.max(0, Math.min(100, n));
export const stars = (state) => Math.min(5, Math.floor(state.allarme / 18));

function fill(state, text) {
  const tipa = state.partnerKind === 'tipa';
  const words = {
    partner: tipa ? 'la tipa' : 'il tipo',
    Partner: tipa ? 'La tipa' : 'Il tipo',
    delpartner: tipa ? 'della tipa' : 'del tipo',
    alpartner: tipa ? 'alla tipa' : 'al tipo',
    a: state.genere === 'f' ? 'a' : 'o',
    x: tipa ? 'a' : 'o',
    rivali: state.genere === 'f' ? 'le ragazze' : 'i ragazzi',
  };
  return text.replace(/\{(\w+)\}/g, (match, key) => words[key] ?? match);
}

export function newGame({ nome, genere = 'm', partner = 'tipa', eta = 18 } = {}, seed = Date.now() | 0) {
  if (!['m', 'f'].includes(genere) || !['tipa', 'tipo'].includes(partner)) throw new GameError('Scelta non valida.');
  if (!Number.isInteger(eta) || eta < 16 || eta > 21) throw new GameError('Età tra 16 e 21.');
  const clean = String(nome ?? '').replace(/\s+/g, ' ').trim().slice(0, 20);
  const state = {
    v: 2,
    nome: clean || 'Fra',
    genere,
    partnerKind: partner,
    eta,
    seed,
    chapter: 1,
    day: 1,
    moves: MOVES_PER_DAY,
    euro: 60,
    merce: 0,
    aura: 15,
    rispetto: 10,
    partner: 55,
    famiglia: 60,
    fra: 30,
    hype: 0,
    voti: 50,
    allarme: 0,
    batteria: 80,
    single: false,
    items: [],
    event: null,
    lastEvent: null,
    ending: null,
    tg: null,
    log: [],
  };
  say(state, `Capitolo 1: ${CHAPTERS[0].title}. Hai ${MAX_DAYS} giorni al massimo.`);
  return state;
}

function apply(state, effects) {
  for (const [key, delta] of Object.entries(effects)) {
    if (key === 'euro' || key === 'merce') state[key] = Math.max(0, state[key] + delta);
    else if (key === 'partner' && state.single) continue;
    else state[key] = clamp(state[key] + delta);
  }
}

function say(state, line) {
  state.log.unshift(fill(state, line));
  state.log.length = Math.min(state.log.length, 8);
}

// What happened next to what the TV says about it (only when the alarm rose).
function broadcast(state, before, fact) {
  if (state.allarme <= before) return;
  state.tg = { n: (state.tg?.n ?? 0) + 1, fatto: fill(state, fact), titolo: HEADLINES[stars(state)] };
}

function assertFree(state) {
  if (state.ending) throw new GameError('La partita è finita.');
  if (state.event) throw new GameError('Prima rispondi a quello che sta succedendo.');
}

const ENDINGS = {
  emergenza: { title: 'Emergenza nazionale', text: 'TeleAllarme ti dedica tre ore di speciale. Arriva il "decreto anti-borsello". Tu volevi un gelato.' },
  musica: { title: 'Disco di latta', text: '"Capolinea" la cantano anche in centro, fingendo di non sapere da dove viene.' },
  diploma: { title: 'Il colpo di scena', text: 'Diploma con voti veri. La compagnia è sconvolta, poi ti chiede le ripetizioni.' },
  lavoro: { title: 'Ditta individuale', text: 'Soldi veri, scontrino compreso. In casa lo raccontano a tutti i parenti.' },
  crew: { title: 'Il gruppo', text: 'Niente fama. Ma se buchi alle tre di notte arrivano in sei, a piedi.' },
  amore: { title: 'Due posti sul 91', text: 'Fate piani oltre il sabato. {Partner} ha già l’orario del bus.' },
  comparsa: { title: 'Uno della compagnia', text: 'Passa un anno. Nessuno scrive un articolo su di te. Forse è una vittoria.' },
};

// The strongest path at 80 or more decides; "lavoro" counts 300 € as 80.
function finalEnding(state) {
  const scores = [
    ['musica', state.hype], ['diploma', state.voti], ['lavoro', (state.euro * 80) / 300],
    ['crew', state.fra], ['amore', state.single ? 0 : state.partner],
  ];
  const best = scores.filter(([, value]) => value >= 80).sort((a, b) => b[1] - a[1])[0];
  return ENDINGS[best ? best[0] : 'comparsa'];
}

function end(state, ending) {
  state.ending = { title: ending.title, text: fill(state, ending.text) };
  state.event = null;
}

function check(state) {
  if (state.ending) return;
  if (!state.single && state.partner <= 0) {
    state.single = true;
    say(state, '{Partner} ha chiuso. "Non è il quartiere. Sei tu che non ci sei mai."');
  }
  if (state.allarme >= 100) end(state, ENDINGS.emergenza);
  else if (state.day > MAX_DAYS) end(state, finalEnding(state));
}

function nextDay(state) {
  state.day += 1;
  state.moves = MOVES_PER_DAY;
  apply(state, { allarme: -8, aura: -4, fra: -2, partner: -4, batteria: 30, voti: -1 });
  if (state.day <= MAX_DAYS && state.day % PAGHETTA_EVERY === 1) {
    if (state.famiglia >= 30) {
      apply(state, { euro: PAGHETTA });
      say(state, `Paghetta: ${PAGHETTA} €. "Non spenderli in scemenze."`);
    } else {
      say(state, 'Niente paghetta, orari rigidi, wifi staccato. In casa hanno "le loro ragioni".');
    }
  }
}

function spendMove(state) {
  state.moves -= 1;
  if (state.moves <= 0) nextDay(state);
}

const eligible = (state, e) => e.id !== state.lastEvent
  && (!e.requires || state.items.includes(e.requires))
  && (!e.from || state.chapter >= e.from)
  && (!e.only || e.only === state.genere)
  && (!e.partner || !state.single);

function maybeEvent(state) {
  if (random(state) >= EVENT_CHANCE) return;
  state.event = pick(state, EVENTS.filter((e) => eligible(state, e))).id;
  state.lastEvent = state.event;
}

// A missing score (mission skipped) means the plain outcome; 0.5 is the same.
const scaled = (effects, score) => Object.fromEntries(Object.entries(effects).map(([key, n]) =>
  [key, n > 0 && REWARDS.has(key) ? Math.round(n * (0.5 + score)) : n]));

const has = (state, key, min) => (key in ITEMS ? state.items.includes(key) : state[key] >= min);

function missingText(state, needs = {}) {
  const lack = Object.entries(needs).find(([key, min]) => !has(state, key, min));
  if (!lack) return null;
  const [key, min] = lack;
  if (key === 'euro') return `Servono ${min} €`;
  if (key === 'batteria') return 'Telefono scarico: carica a casa';
  if (key === 'merce') return 'Prima compra la merce';
  if (key in ITEMS) return `Serve: ${ITEMS[key].name}`;
  return `Serve ${key} ${min} (hai ${state[key]})`;
}

function checkScore(score) {
  if (score !== undefined && !(Number.isFinite(score) && score >= 0 && score <= 1)) {
    throw new GameError('Punteggio non valido.');
  }
}

const openPlaces = (state) => CHAPTERS.slice(0, state.chapter).flatMap((c) => c.opens);

function mainMission(state, score = 0.5) {
  const chapter = CHAPTERS[state.chapter - 1];
  // A single player skips the romantic setup but still plays the chapter.
  const needs = chapter.partner && state.single ? {} : chapter.needs;
  const lack = missingText(state, needs);
  if (lack) throw new GameError(lack);
  if (score < PASS) {
    say(state, `"${chapter.name}": andata male. Si può riprovare.`);
    spendMove(state);
    return;
  }
  if (!(chapter.partner && state.single)) apply(state, { euro: -(chapter.cost ?? 0) });
  spendMove(state);
  if (chapter.partner && state.single) advance(state);
  else state.event = chapter.finale;
}

function advance(state) {
  if (state.chapter === CHAPTERS.length) {
    end(state, finalEnding(state));
    return;
  }
  state.chapter += 1;
  say(state, `Capitolo ${state.chapter}: ${CHAPTERS[state.chapter - 1].title}. Nuova zona aperta.`);
}

export function doAction(state, id, score) {
  assertFree(state);
  checkScore(score);
  const alarm = state.allarme;
  if (id === 'storia') {
    mainMission(state, score);
    check(state);
    return state;
  }
  if (!Object.hasOwn(ACTIONS, id)) throw new GameError('Mossa sconosciuta.');
  const action = ACTIONS[id];
  if (!openPlaces(state).includes(action.at)) throw new GameError('Zona ancora chiusa.');
  if (action.partner && state.single) throw new GameError('Non state più insieme.');
  const lack = missingText(state, action.needs);
  if (lack) throw new GameError(lack);
  const played = score ?? 0.5;
  apply(state, scaled(action.effects, played));
  if (action.lose && played < 0.4) {
    apply(state, action.lose.effects);
    say(state, action.lose.line);
  } else if (action.risk && random(state) < action.risk.p * (1.8 - 1.6 * played)) {
    // Playing well lowers the risk, failing the mission raises it.
    apply(state, action.risk.effects);
    say(state, action.risk.line);
  } else {
    say(state, pick(state, action.lines));
  }
  if (action.female && state.genere === 'f') {
    apply(state, action.female.effects);
    say(state, `${state.log.shift()} ${action.female.line}`);
  }
  broadcast(state, alarm, state.log[0]);
  spendMove(state);
  check(state);
  if (!state.ending) maybeEvent(state);
  return state;
}

/** The pursuer reached the player on the map. Costs no move. */
export function caught(state) {
  assertFree(state);
  if (stars(state) < 1) throw new GameError('Nessuno ti sta cercando.');
  apply(state, { euro: -20, famiglia: -8, allarme: -30 });
  say(state, 'Ti hanno fermat{a}. Ramanzina, multa di 20 € e telefonata a casa.');
  check(state);
  return state;
}

export function buy(state, id) {
  assertFree(state);
  if (!openPlaces(state).includes('ciambella')) throw new GameError('Il negozio non è ancora aperto.');
  if (!Object.hasOwn(ITEMS, id)) throw new GameError('Articolo sconosciuto.');
  const item = ITEMS[id];
  if (state.items.includes(id)) throw new GameError('Ce l’hai già.');
  const worn = state.items.find((owned) => ITEMS[owned].slot === item.slot);
  if (worn && ITEMS[worn].aura >= item.aura) throw new GameError('Hai già di meglio.');
  if (state.euro < item.price) throw new GameError('Non hai abbastanza soldi, fra.');
  state.euro -= item.price;
  state.items = state.items.filter((owned) => owned !== worn);
  state.items.push(id);
  apply(state, { aura: item.aura - (worn ? ITEMS[worn].aura : 0) });
  say(state, `Acquistato: ${item.name}.${item.fake ? ' Da lontano è perfetto.' : ''}`);
  return state;
}

const sceneOf = (id) => FINALES[id] ?? EVENTS.find((e) => e.id === id);

export function choose(state, index) {
  if (state.ending || !state.event) throw new GameError('Non c’è niente da scegliere.');
  const id = state.event;
  const option = Number.isInteger(index) ? sceneOf(id).options[index] : undefined;
  if (!option) throw new GameError('Scelta non valida.');
  const alarm = state.allarme;
  apply(state, option.effects);
  say(state, option.reply);
  broadcast(state, alarm, state.log[0]);
  state.event = null;
  check(state);
  if (!state.ending && Object.hasOwn(FINALES, id)) advance(state);
  return state;
}

/** What the client needs to draw the screen. */
export function view(state) {
  const { seed, lastEvent, event, ...visible } = state;
  const scene = event && sceneOf(event);
  const places = openPlaces(state);
  const chapter = CHAPTERS[state.chapter - 1];
  const actions = Object.entries(ACTIONS)
    .filter(([, a]) => places.includes(a.at) && !(a.partner && state.single))
    .map(([id, a]) => ({
      id, at: a.at, name: fill(state, a.name), effects: a.effects, risk: a.risk?.p,
      missing: missingText(state, a.needs), stages: a.mission ? [a.mission] : [],
    }));
  actions.unshift({
    id: 'storia', at: chapter.at, main: true, name: chapter.name, effects: {},
    missing: missingText(state, chapter.partner && state.single ? {} : chapter.needs),
    stages: chapter.stages,
  });
  return {
    ...visible,
    day: Math.min(state.day, MAX_DAYS),
    days: MAX_DAYS,
    stars: stars(state),
    places,
    chapterTitle: chapter.title,
    actions,
    event: scene
      ? { title: fill(state, scene.title), text: fill(state, scene.text), options: scene.options.map((o) => fill(state, o.label)) }
      : null,
  };
}

export function catalog() {
  return { items: Object.entries(ITEMS).map(([id, item]) => ({ id, ...item })) };
}
