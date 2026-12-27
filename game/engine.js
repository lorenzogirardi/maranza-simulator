// Pure game rules: no I/O. State is plain JSON so it can be saved as is.
import { ACTIONS, DAYS, EVENTS, ITEMS, MOVES_PER_DAY } from './data.js';

const EVENT_CHANCE = 0.45;
const PAGHETTA = 20;
const PAGHETTA_EVERY = 4;
// Positive changes to these stats grow with the mission score.
const REWARDS = new Set(['euro', 'aura', 'fra', 'hype', 'voti', 'mamma']);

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

export function newGame(nome, seed = Date.now() | 0) {
  const clean = String(nome ?? '').replace(/\s+/g, ' ').trim().slice(0, 20);
  return {
    nome: clean || 'Fra',
    seed,
    day: 1,
    moves: MOVES_PER_DAY,
    euro: 60,
    aura: 10,
    fra: 30,
    guai: 0,
    hype: 0,
    voti: 50,
    mamma: 60,
    allarme: 10,
    batteria: 80,
    items: [],
    event: null,
    lastEvent: null,
    ending: null,
    log: ['Giorno 1. Hai dieci giorni per diventare qualcuno al Piazzale Capolinea.'],
  };
}

function apply(state, effects) {
  for (const [key, delta] of Object.entries(effects)) {
    if (key === 'euro') state.euro = Math.max(0, state.euro + delta);
    else state[key] = clamp(state[key] + delta);
  }
}

function say(state, line) {
  state.log.unshift(line);
  state.log.length = Math.min(state.log.length, 8);
}

function resolve(state, line, risk) {
  if (risk && random(state) < risk.p) {
    apply(state, risk.effects);
    say(state, risk.line);
  } else {
    say(state, line);
  }
}

function assertFree(state) {
  if (state.ending) throw new GameError('La partita è finita.');
  if (state.event) throw new GameError('Prima rispondi a quello che sta succedendo.');
}

function checkEnding(state) {
  if (state.ending) return;
  if (state.mamma <= 0) state.ending = ENDINGS.wifi;
  else if (state.guai >= 100) state.ending = ENDINGS.questura;
  else if (state.allarme >= 100) state.ending = ENDINGS.emergenza;
  else if (state.day > DAYS) state.ending = finalEnding(state);
  if (state.ending) state.event = null;
}

const ENDINGS = {
  questura: { title: 'Vieni a prenderlo, signora', text: 'Mamma firma, paga e non dice una parola per tutto il viaggio. Peggio di qualsiasi urlo.' },
  fratelli: { title: 'Fratello di tutti', text: 'Niente fama, niente soldi. Ma se buchi alle tre di notte arrivano in sei, a piedi.' },
  wifi: { title: 'Wi-Fi sequestrato', text: 'Mamma cambia la password e tiene il router nella borsa. Fine di ogni carriera.' },
  emergenza: { title: 'Emergenza nazionale', text: 'TeleAllarme ti dedica uno speciale di tre ore. Arriva il "decreto anti-borsello". Tu volevi solo un gelato.' },
  trapper: { title: 'Disco di latta', text: '"Capolinea" la cantano anche in centro, fingendo di non sapere da dove viene.' },
  diploma: { title: 'Il colpo di scena', text: 'Promosso con voti veri. La compagnia è sconvolta, poi ti chiede le ripetizioni.' },
  re: { title: 'Re del Piazzale', text: 'Quando arrivi, la panchina si libera da sola. È il massimo potere disponibile in zona.' },
  bravo: { title: 'Bravo ragazzo (in tuta)', text: 'Mamma ti presenta ai parenti senza abbassare la voce.' },
  comparsa: { title: 'Uno della compagnia', text: 'Dieci giorni passano. Nessuno scrive un articolo su di te. Forse è una vittoria.' },
};

// The strongest stat of 80 or more decides; on a tie the earlier entry wins.
const FINALS = [['hype', 'trapper'], ['voti', 'diploma'], ['fra', 'fratelli'], ['aura', 're'], ['mamma', 'bravo']];

function finalEnding(state) {
  const best = FINALS.filter(([stat]) => state[stat] >= 80)
    .sort(([a], [b]) => state[b] - state[a])[0];
  return ENDINGS[best ? best[1] : 'comparsa'];
}

function nextDay(state) {
  state.day += 1;
  state.moves = MOVES_PER_DAY;
  apply(state, { allarme: -4, aura: -2, fra: -2, guai: -3, batteria: 30, voti: -1 });
  if (state.day <= DAYS && state.day % PAGHETTA_EVERY === 1) {
    if (state.mamma >= 30) {
      apply(state, { euro: PAGHETTA });
      say(state, `Paghetta: ${PAGHETTA} €. "Non spenderli in scemenze."`);
    } else {
      say(state, 'Niente paghetta. Mamma ha "le sue ragioni".');
    }
  }
}

function spendMove(state) {
  state.moves -= 1;
  if (state.moves <= 0) nextDay(state);
}

function maybeEvent(state) {
  if (random(state) >= EVENT_CHANCE) return;
  const pool = EVENTS.filter(
    (e) => e.id !== state.lastEvent && (!e.requires || state.items.includes(e.requires)),
  );
  state.event = pick(state, pool).id;
  state.lastEvent = state.event;
}

// A missing score (mission skipped) means the plain outcome; 0.5 is the same.
function scaled(effects, score) {
  return Object.fromEntries(Object.entries(effects).map(([key, n]) =>
    [key, n > 0 && REWARDS.has(key) ? Math.round(n * (0.5 + score)) : n]));
}

export function doAction(state, id, score) {
  assertFree(state);
  if (score !== undefined && !(Number.isFinite(score) && score >= 0 && score <= 1)) {
    throw new GameError('Punteggio non valido.');
  }
  if (!Object.hasOwn(ACTIONS, id)) throw new GameError('Mossa sconosciuta.');
  const action = ACTIONS[id];
  for (const [key, min] of Object.entries(action.needs ?? {})) {
    if (state[key] < min) {
      throw new GameError(key === 'euro' ? `Servono ${min} €.` : 'Telefono scarico. Caricalo.');
    }
  }
  apply(state, scaled(action.effects, score ?? 0.5));
  // Playing well lowers the risk, failing the mission raises it.
  const risk = action.risk && { ...action.risk, p: action.risk.p * (1.8 - 1.6 * (score ?? 0.5)) };
  resolve(state, pick(state, action.lines), risk);
  spendMove(state);
  checkEnding(state);
  if (!state.ending) maybeEvent(state);
  return state;
}

/** The patrol reached the player on the map. Costs no move. */
export function caught(state) {
  assertFree(state);
  if (state.guai < 40) throw new GameError('Nessuno ti sta cercando.');
  apply(state, { euro: -20, mamma: -8, guai: -25 });
  say(state, 'Ti hanno fermato. Predica, multa di 20 € e telefonata a casa.');
  checkEnding(state);
  return state;
}

export function buy(state, id) {
  assertFree(state);
  if (!Object.hasOwn(ITEMS, id)) throw new GameError('Articolo sconosciuto.');
  const item = ITEMS[id];
  if (state.items.includes(id)) throw new GameError('Ce l’hai già.');
  const worn = state.items.find((owned) => ITEMS[owned].slot === item.slot);
  if (worn && ITEMS[worn].aura >= item.aura) throw new GameError('Hai già di meglio addosso.');
  if (state.euro < item.price) throw new GameError('Non hai abbastanza soldi, fra.');
  state.euro -= item.price;
  state.items = state.items.filter((owned) => owned !== worn);
  state.items.push(id);
  apply(state, { aura: item.aura - (worn ? ITEMS[worn].aura : 0) });
  say(state, `Acquistato: ${item.name}.${item.fake ? ' Da lontano è perfetto.' : ' Cammini diverso.'}`);
  return state;
}

export function choose(state, index) {
  if (state.ending || !state.event) throw new GameError('Non c’è niente da scegliere.');
  const event = EVENTS.find((e) => e.id === state.event);
  const option = Number.isInteger(index) ? event.options[index] : undefined;
  if (!option) throw new GameError('Scelta non valida.');
  apply(state, option.effects);
  say(state, option.reply);
  state.event = null;
  checkEnding(state);
  return state;
}

/** What the client needs to draw the screen. */
export function view(state) {
  const { seed, lastEvent, event, ...visible } = state;
  const current = event && EVENTS.find((e) => e.id === event);
  return {
    ...visible,
    day: Math.min(state.day, DAYS),
    days: DAYS,
    event: current
      ? { title: current.title, text: current.text, options: current.options.map((o) => o.label) }
      : null,
  };
}

export function catalog() {
  return {
    actions: Object.entries(ACTIONS).map(([id, a]) => ({
      id, name: a.name, at: a.at, effects: a.effects, risk: a.risk?.p,
      needs: a.needs, mission: a.mission,
    })),
    items: Object.entries(ITEMS).map(([id, item]) => ({ id, ...item })),
  };
}
