// Pure game rules: no I/O. State is plain JSON so it can be saved as is.
import {
  ACTIONS, AGES, ageGroup, BANDS, CHAPTERS, EVENTS, FINALES, ITEMS, MAX_DAYS, NIGHT, PEOPLE, REQUESTS, SUBJECT_LEVELS, SUBJECTS,
} from './data.js';
import { FRASI } from './lessons.js';

export const VERSION = 3;
const EVENT_CHANCE = 0.3;
const REQUEST_CHANCE = 0.3;
const REQUEST_BANDS = 3; // how long a friend waits
const PASS = 0.35; // main missions fail below this score
export const SKIP = 0.4; // a skipped mission: enough to pass, and poorly paid
const GOOD_ENDING = 70;
const NAMES = { fra: 'I fra', aura: 'Aura', rispetto: 'Rispetto', famiglia: 'Famiglia', compagni: 'Compagni', quartiere: 'Adulti del quartiere', sette: 'Quartiere 7', hype: 'Hype', euro: 'Soldi', materie: 'Livelli di materia' };
const LESSON_PASS = 0.4;
const HIGH = 60; // a group this friendly helps
const LOW = 20; // and this hostile hurts
const TICKET = 2;
// Positive changes to these stats grow with the mission score.
const REWARDS = new Set(['euro', 'aura', 'rispetto', 'partner', 'famiglia', 'fra', 'hype', 'voti', 'compagni', 'sette', 'quartiere']);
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
export const stars = (state) => Math.min(5, Math.floor(state.guai / 18));
const rules = (state) => AGES[ageGroup(state.eta)];
const openPlaces = (state) => CHAPTERS.slice(0, state.chapter).flatMap((c) => c.opens);
const studiedEverything = (state) => Object.values(state.materie).every((level) => level >= SUBJECT_LEVELS);
// Lessons count only once the school is open and there is still something to learn.
const schoolTime = (state) => state.band === rules(state).school
  && openPlaces(state).includes('scuola') && !studiedEverything(state);

function fill(state, text) {
  const tipa = state.partnerKind === 'tipa';
  const words = {
    partner: tipa ? 'Fede' : 'il tipo',
    Partner: tipa ? 'Fede' : 'Il tipo',
    delpartner: tipa ? 'di Fede' : 'del tipo',
    alpartner: tipa ? 'a Fede' : 'al tipo',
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
    v: VERSION,
    nome: clean || 'Fra',
    genere,
    partnerKind: partner,
    eta,
    seed,
    chapter: 1,
    since: 1, // day the current chapter started
    day: 1,
    band: 0,
    euro: 60,
    merce: 0,
    aura: 15,
    rispetto: 10,
    partner: 55,
    famiglia: 60,
    fra: 30,
    compagni: 35,
    sette: 30,
    quartiere: 40,
    hype: 0,
    voti: 50,
    guai: 0,
    allarme: 0,
    batteria: 80,
    materie: Object.fromEntries(Object.keys(SUBJECTS).map((id) => [id, 0])),
    nightOut: false,
    single: false,
    items: [],
    event: null,
    lastEvent: null,
    request: null,
    pending: [], // follow-ups of past choices
    ending: null,
    tg: null,
    log: [],
  };
  say(state, `Capitolo 1: ${CHAPTERS[0].title}. Hai ${MAX_DAYS} giorni al massimo.`);
  return state;
}

function apply(state, effects) {
  for (let [key, delta] of Object.entries(effects)) {
    // TV noise and hostile neighbours turn the same deed into more trouble.
    if (key === 'guai' && delta > 0) {
      if (state.allarme >= 50) delta = Math.round(delta * 1.5);
      if (state.quartiere <= LOW) delta = Math.round(delta * 1.25);
    }
    if (key === 'euro' || key === 'merce') state[key] = Math.max(0, state[key] + delta);
    else if (key === 'partner' && state.single) continue;
    else state[key] = clamp(state[key] + delta);
  }
}

function say(state, line) {
  state.log.unshift(fill(state, line));
  state.log.length = Math.min(state.log.length, 8);
}

const extend = (state, line) => say(state, `${state.log.shift()} ${line}`);

// What happened next to what the TV says about it (only when the alarm rose).
function broadcast(state, before, fact) {
  if (state.allarme <= before) return;
  const level = Math.min(5, Math.floor(state.allarme / 18));
  state.tg = { n: (state.tg?.n ?? 0) + 1, fatto: fill(state, fact), titolo: HEADLINES[level] };
}

function assertFree(state) {
  if (state.ending) throw new GameError('La partita è finita.');
  if (state.event) throw new GameError('Prima rispondi a quello che sta succedendo.');
}

const ENDINGS = {
  emergenza: { title: 'Emergenza nazionale', text: 'TeleAllarme ti dedica tre ore di speciale. Arriva il "decreto anti-borsello". Tu volevi un gelato.' },
  musica: { title: 'Disco di latta', text: '"Capolinea" la cantano anche in centro, fingendo di non sapere da dove viene.' },
  diploma: { title: 'Il colpo di scena', text: 'Diploma con voti veri. La compagnia è sconvolta, poi ti chiede le ripetizioni.' },
  serale: { title: 'Diploma dopo le nove', text: 'Lavoro di giorno, banco di sera, e ce l’hai fatta. Il bidello applaude, unico presente.' },
  lavoro: { title: 'Ditta individuale', text: 'Soldi veri, scontrino compreso. In casa lo raccontano a tutti i parenti.' },
  crew: { title: 'Il gruppo', text: 'Niente fama. Ma se buchi alle tre di notte arrivano in sei, a piedi.' },
  amore: { title: 'Due posti sul 91', text: 'Fate piani oltre il sabato. {Partner} ha già l’orario del bus.' },
  comparsa: { title: 'Uno della compagnia', text: 'Passa un anno. Nessuno scrive un articolo su di te. Forse è una vittoria.' },
};

// The strongest personal path at 70 or more decides; "lavoro" counts 300 € as 80.
function finalEnding(state) {
  const scores = [
    ['musica', state.hype], [ageGroup(state.eta) === 'serale' ? 'serale' : 'diploma', state.voti],
    ['lavoro', (state.euro * 80) / 300], ['crew', state.fra], ['amore', state.single ? 0 : state.partner],
  ];
  const reached = scores.filter(([, value]) => value >= GOOD_ENDING).sort((a, b) => b[1] - a[1]);
  // Friends come with the story: they name the ending only when nothing else was built.
  const best = reached.find(([key]) => key !== 'crew') ?? reached[0];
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

const due = (state, every) => state.day <= MAX_DAYS && state.day % every === 1;

function nextDay(state) {
  const age = rules(state);
  state.day += 1;
  state.band = 0;
  // What you wear stays on you: aura never drops below your outfit.
  const outfit = state.items.reduce((sum, id) => sum + ITEMS[id].aura, 0);
  state.aura = Math.max(Math.min(state.aura, outfit), state.aura - 3);
  apply(state, { allarme: -8, fra: -2, partner: -4, voti: -1 });
  // A night out is paid with half a battery the next day.
  state.batteria = state.nightOut ? Math.min(50, state.batteria + 10) : clamp(state.batteria + 30);
  state.nightOut = false;
  if (age.paghetta && due(state, age.paghetta.every)) {
    if (state.famiglia >= 30) {
      apply(state, { euro: age.paghetta.euro });
      say(state, `Paghetta: ${age.paghetta.euro} €. "Non spenderli in scemenze."`);
    } else {
      say(state, 'Niente paghetta, orari rigidi, wifi staccato. In casa hanno "le loro ragioni".');
    }
  }
  if (age.contributo && due(state, age.contributo.every)) {
    if (state.euro >= age.contributo.euro) {
      apply(state, { euro: -age.contributo.euro, famiglia: 4 });
      say(state, `Contributo in casa: ${age.contributo.euro} €. "Ormai sei grande."`);
    } else {
      apply(state, { famiglia: -10 });
      say(state, 'Niente contributo in casa. A tavola si sente solo la forchetta.');
    }
  }
}

/** Closes the current band. `lesson` means you were where you were supposed to be. */
function spendBand(state, { lesson = false, home = false } = {}) {
  const age = rules(state);
  if (state.band === NIGHT && !home) {
    apply(state, age.curfew);
    state.nightOut = true;
    extend(state, 'Fuori dopo il coprifuoco.');
  } else if (!lesson && schoolTime(state)) {
    // Classmates cover for you, or they tell on you.
    const k = state.compagni >= HIGH ? 0 : state.compagni <= LOW ? 2 : 1;
    apply(state, Object.fromEntries(Object.entries(age.absence).map(([key, n]) => [key, n * k])));
    extend(state, k ? (k === 2 ? 'Assenza segnata: i compagni hanno spifferato.' : 'Assenza segnata.') : 'I compagni ti coprono.');
  }
  apply(state, { guai: -3 });
  state.band += 1;
  if (state.band >= BANDS.length) nextDay(state);
  friends(state);
}

const stamp = (state) => (state.day - 1) * BANDS.length + state.band;

// A request left waiting is missed; now and then a new one arrives.
function friends(state) {
  const waiting = state.request && REQUESTS.find((r) => r.id === state.request.id);
  if (waiting && stamp(state) >= state.request.until) {
    apply(state, waiting.miss);
    extend(state, `Hai dato buca: ${PEOPLE[waiting.who].name}.`);
    state.request = null;
  } else if (!state.request && random(state) < REQUEST_CHANCE) {
    const open = openPlaces(state);
    const choices = REQUESTS.filter((r) => open.includes(r.at) && (!r.from || state.chapter >= r.from) && !(r.partner && state.single));
    if (choices.length) state.request = { id: pick(state, choices).id, until: stamp(state) + REQUEST_BANDS };
  }
}

/** Go to whoever asked for you (it takes the band), or say you cannot. */
export function meet(state, go = true) {
  assertFree(state);
  const request = state.request && REQUESTS.find((r) => r.id === state.request.id);
  if (!request) throw new GameError('Nessuno ti sta aspettando.');
  state.request = null;
  const who = PEOPLE[request.who].name;
  if (!go) {
    // Saying no in advance costs half of disappearing.
    apply(state, Object.fromEntries(Object.entries(request.miss).map(([key, n]) => [key, Math.round(n / 2)])));
    say(state, `${who}: "Vabbè, grazie che l’hai detto."`);
  } else {
    apply(state, request.effects);
    say(state, `Ci sei. ${who} non lo dice, ma se lo segna.`);
    spendBand(state, { home: request.at === 'casa' });
    state.request = null; // nobody else calls the moment you arrive
  }
  check(state);
  if (go) followUp(state);
  return state;
}

const eligible = (state, e) => e.id !== state.lastEvent && !e.chained
  && (!e.requires || state.items.includes(e.requires))
  && (!e.from || state.chapter >= e.from)
  && (!e.only || e.only === state.genere)
  && (!e.ages || e.ages.includes(ageGroup(state.eta)))
  && (!e.partner || !state.single);

function maybeEvent(state) {
  if (random(state) >= EVENT_CHANCE) return;
  state.event = pick(state, EVENTS.filter((e) => eligible(state, e))).id;
  state.lastEvent = state.event;
}

// A past choice comes back first; otherwise something may just happen.
function followUp(state) {
  if (state.ending || state.event) return;
  const due = (state.pending ?? []).find((p) => p.day <= state.day);
  if (!due) return;
  state.pending = state.pending.filter((p) => p !== due);
  const scene = EVENTS.find((e) => e.id === due.id);
  if (!(scene.partner && state.single)) state.event = due.id;
}

// 0.5 is the plain outcome (also for actions with no mission); below it, rewards fall fast.
const scaled = (effects, score) => Object.fromEntries(Object.entries(effects).map(([key, n]) =>
  [key, n > 0 && REWARDS.has(key) ? Math.round(n * (score < 0.5 ? 2 * score : 0.5 + score)) : n]));

const amount = (state, key) => {
  if (key in ITEMS) return state.items.includes(key) ? 1 : 0;
  if (key === 'materie') return Object.values(state.materie).reduce((a, b) => a + b, 0);
  return key in SUBJECTS ? state.materie[key] : state[key];
};

function missingText(state, needs = {}) {
  const lack = Object.entries(needs).find(([key, min]) => amount(state, key) < min);
  if (!lack) return null;
  const [key, min] = lack;
  if (key === 'euro') return `Servono ${min} €`;
  if (key === 'batteria') return 'Telefono scarico: carica a casa';
  if (key === 'merce') return 'Prima compra la merce';
  if (key in ITEMS) return `Serve: ${ITEMS[key].name}`;
  if (key in SUBJECTS) return `Serve ${SUBJECTS[key].name} livello ${min}`;
  return `Serve ${NAMES[key] ?? key} ${min} (hai ${amount(state, key)})`;
}

const bandsOf = (state, action) => (action.when === 'scuola' ? [rules(state).school] : action.when);

/** Why an action cannot be done now, or null. */
function blockedText(state, action) {
  const bands = bandsOf(state, action);
  if (bands && !bands.includes(state.band)) return `Solo: ${bands.map((b) => BANDS[b].toLowerCase()).join(', ')}`;
  if (action.subject && state.materie[action.subject] >= SUBJECT_LEVELS) return 'Materia finita';
  return missingText(state, action.needs);
}

function checkScore(score) {
  if (score !== undefined && !(Number.isFinite(score) && score >= 0 && score <= 1)) {
    throw new GameError('Punteggio non valido.');
  }
}

/** What the chapter asks, each with how far you are. */
function goals(state) {
  const chapter = CHAPTERS[state.chapter - 1];
  // A single player has no anniversary to prepare, only the days to live.
  const needs = chapter.partner && state.single ? {} : chapter.needs;
  const list = Object.entries(needs).map(([key, need]) => {
    const now = amount(state, key);
    const label = key in ITEMS ? ITEMS[key].name : NAMES[key] ?? key;
    return { label, now, need: key in ITEMS ? 1 : need, done: now >= need };
  });
  const passed = state.day - (state.since ?? 1) + 1;
  list.push({ label: 'Giorni nel capitolo', now: Math.min(passed, chapter.days), need: chapter.days, done: passed >= chapter.days });
  return list;
}

function goalText(state) {
  const goal = goals(state).find((g) => !g.done);
  return goal ? `Serve ${goal.label} ${goal.need} (hai ${goal.now})` : null;
}

function mainMission(state, score = 0.5) {
  const chapter = CHAPTERS[state.chapter - 1];
  const lack = goalText(state);
  if (lack) throw new GameError(lack);
  if (score < PASS) {
    say(state, `"${chapter.name}": andata male. Si può riprovare.`);
    spendBand(state);
    return;
  }
  if (!(chapter.partner && state.single)) apply(state, { euro: -(chapter.cost ?? 0) });
  say(state, `"${chapter.name}": fatta.`);
  spendBand(state);
  if (chapter.partner && state.single) advance(state);
  else state.event = chapter.finale;
}

function advance(state) {
  if (state.chapter === CHAPTERS.length) {
    end(state, finalEnding(state));
    return;
  }
  state.chapter += 1;
  state.since = state.day;
  say(state, `Capitolo ${state.chapter}: ${CHAPTERS[state.chapter - 1].title}. Nuova zona aperta.`);
}

// Skills and groups change how much an action pays and how risky it is.
function adjusted(state, action, effects) {
  const result = { ...effects };
  if (action.legal && result.euro > 0) result.euro = Math.round(result.euro * rules(state).pay);
  return result;
}

function riskOf(state, id, action, score) {
  let p = action.risk.p * (1.8 - 1.6 * score);
  if (id === 'spaccio') p -= state.materie.informatica * 0.07 + (state.quartiere >= HIGH ? 0.1 : 0);
  return Math.max(0, p);
}

function perform(state, id, action, score) {
  const played = score ?? 0.5;
  apply(state, adjusted(state, action, scaled(action.effects, played)));
  if (action.lose && played < LESSON_PASS) {
    apply(state, action.lose.effects);
    say(state, action.lose.line);
  } else if (action.risk && random(state) < riskOf(state, id, action, played)) {
    // Playing well lowers the risk, failing the mission raises it.
    apply(state, action.risk.effects);
    say(state, action.risk.line);
  } else {
    say(state, pick(state, action.lines));
  }
  // Being there is enough to pass: skipping only pays less.
  if (action.subject && played >= SKIP) {
    const subject = SUBJECTS[action.subject];
    state.materie[action.subject] += 1;
    extend(state, `${subject.name} livello ${state.materie[action.subject]}: ${subject.reward}.`);
  }
  if (action.female && state.genere === 'f') {
    apply(state, action.female.effects);
    extend(state, action.female.line);
  }
  if (action.at === 'rivale' && state.sette <= LOW) {
    apply(state, { aura: -4 });
    extend(state, 'Al Sette non ti sopportano: cori appena entri.');
  }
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
  // Let the band pass: always possible, wherever you are.
  if (id === 'aspetta') {
    const night = state.band === NIGHT;
    apply(state, night ? { batteria: 15, famiglia: 2 } : { batteria: 5 });
    say(state, night ? 'A casa. Il telefono si carica, tu quasi.' : 'Non fai niente. Con grande impegno.');
    spendBand(state, { home: true });
    check(state);
    followUp(state);
    return state;
  }
  if (!Object.hasOwn(ACTIONS, id)) throw new GameError('Mossa sconosciuta.');
  const action = ACTIONS[id];
  if (!openPlaces(state).includes(action.at)) throw new GameError('Zona ancora chiusa.');
  if (action.partner && state.single) throw new GameError('Non state più insieme.');
  const lack = blockedText(state, action);
  if (lack) throw new GameError(lack);
  perform(state, id, action, score);
  broadcast(state, alarm, state.log[0]);
  spendBand(state, { lesson: Boolean(action.subject), home: action.at === 'casa' });
  check(state);
  followUp(state);
  if (!state.ending && !state.event) maybeEvent(state);
  return state;
}

/** The pursuer reached the player on the map. During school hours they take you back to class. */
export function caught(state) {
  assertFree(state);
  if (stars(state) < 1) throw new GameError('Nessuno ti sta cercando.');
  const age = rules(state);
  apply(state, { euro: -age.fine, famiglia: age.caughtHome, guai: -45 });
  const call = ageGroup(state.eta) === 'serale' ? 'Verbale a tuo nome.' : 'Telefonata a casa.';
  say(state, `Ti hanno fermat{a}. Ramanzina, multa di ${age.fine} €. ${call}`);
  if (schoolTime(state)) {
    extend(state, 'Ti riportano in classe.');
    spendBand(state, { lesson: true });
  }
  check(state);
  return state;
}

/** You lost your pursuer on the map. */
export function escaped(state) {
  assertFree(state);
  if (stars(state) < 1) throw new GameError('Nessuno ti sta cercando.');
  apply(state, { guai: -18 });
  say(state, 'Seminati. Fiatone, ma gloria.');
  return state;
}

/** Bus 91: fast travel between open places. No time spent. */
export function ride(state, to) {
  assertFree(state);
  const places = openPlaces(state);
  if (!places.includes('bus')) throw new GameError('Il 91 non è ancora una tua opzione.');
  if (!places.includes(to)) throw new GameError('Zona ancora chiusa.');
  if (state.euro >= TICKET) {
    apply(state, { euro: -TICKET });
    say(state, `Biglietto timbrato, ${TICKET} €. Il 91 quasi si commuove.`);
  } else if (random(state) < 0.4) {
    apply(state, { guai: 20, famiglia: -4 });
    say(state, 'Senza biglietto e senza soldi: il controllore se ne accorge.');
  } else {
    say(state, 'Senza biglietto. Occhi bassi fino alla fermata.');
  }
  check(state);
  return state;
}

export function buy(state, id) {
  assertFree(state);
  if (state.band === NIGHT) throw new GameError('Di notte è tutto chiuso.');
  if (!Object.hasOwn(ITEMS, id)) throw new GameError('Articolo sconosciuto.');
  const item = ITEMS[id];
  // The stall on the piazzale is there from the start; the rest needs the shopping centre.
  if (!item.stall && !openPlaces(state).includes('ciambella')) throw new GameError('Il negozio non è ancora aperto.');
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
  if (option.later) {
    state.pending = [...(state.pending ?? []).filter((p) => p.id !== option.later.id), { id: option.later.id, day: state.day + option.later.days }];
  }
  broadcast(state, alarm, state.log[0]);
  state.event = null;
  check(state);
  if (!state.ending && Object.hasOwn(FINALES, id)) advance(state);
  return state;
}

function stagesOf(state, action) {
  if (!action.subject) return action.mission ? [action.mission] : [];
  const { type, hint } = SUBJECTS[action.subject];
  const level = Math.min(SUBJECT_LEVELS, state.materie[action.subject] + 1);
  const track = ageGroup(state.eta) === 'serale' ? 'serale' : 'diurno';
  return [{ type, hint: `Livello ${level}. ${hint}`, level, ...(type === 'frase' && { questions: FRASI[track][level - 1] }) }];
}

/** Who is out there now, and where. Whoever asked for you stands at the meeting place. */
function peopleOf(state, places, request) {
  const around = {};
  if (state.band !== NIGHT) {
    Object.assign(around, { jess: 'piazzale', dema: 'piazzale', tito: 'piazzale' });
    if (!state.single && state.band > 0) around.partner = state.band === 2 && places.includes('ciambella') ? 'ciambella' : 'piazzale';
  }
  if (request) around[request.who] = request.at;
  return Object.entries(around).map(([id, at]) => ({
    id, at, name: fill(state, PEOPLE[id].name), color: PEOPLE[id].color,
    female: id === 'partner' ? state.partnerKind === 'tipa' : Boolean(PEOPLE[id].female),
    urgent: request?.who === id, lines: PEOPLE[id].lines.map((line) => fill(state, line)),
  }));
}

/** What the client needs to draw the screen. */
export function view(state) {
  const { seed, lastEvent, event, nightOut, pending, request: asked, ...visible } = state;
  const request = asked && REQUESTS.find((r) => r.id === asked.id);
  const scene = event && sceneOf(event);
  const places = openPlaces(state);
  const chapter = CHAPTERS[state.chapter - 1];
  const actions = Object.entries(ACTIONS)
    .filter(([, a]) => places.includes(a.at) && !(a.partner && state.single))
    .map(([id, a]) => ({
      id, at: a.at, name: fill(state, a.name), effects: adjusted(state, a, a.effects), risk: a.risk?.p,
      missing: blockedText(state, a), stages: stagesOf(state, a),
    }));
  actions.unshift({
    id: 'storia', at: chapter.at, main: true, name: chapter.name, effects: {},
    missing: goalText(state),
    stages: chapter.stages,
  });
  return {
    ...visible,
    day: Math.min(state.day, MAX_DAYS),
    days: MAX_DAYS,
    bands: BANDS,
    stars: stars(state),
    school: schoolTime(state),
    night: state.band === NIGHT,
    age: rules(state).intro,
    places,
    chapterTitle: chapter.title,
    goals: goals(state),
    people: peopleOf(state, places, request),
    request: request
      ? { who: fill(state, PEOPLE[request.who].name), at: request.at, text: fill(state, request.text), left: asked.until - stamp(state) }
      : null,
    actions,
    event: scene
      ? { title: fill(state, scene.title), text: fill(state, scene.text), options: scene.options.map((o) => fill(state, o.label)) }
      : null,
  };
}

export function catalog() {
  return {
    items: Object.entries(ITEMS).map(([id, item]) => ({ id, ...item })),
    subjects: Object.entries(SUBJECTS).map(([id, s]) => ({ id, name: s.name, max: SUBJECT_LEVELS })),
    ages: Object.values(AGES).map(({ min, max, intro }) => ({ min, max, intro })),
  };
}
