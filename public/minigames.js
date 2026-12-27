// Three touch minigames. Each one fills `stage` and resolves with a score from 0 to 1.

function el(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Arrows fall in three lanes: tap the lane when the arrow reaches the line. */
function ritmo(stage, { beep, level = 2, notes = 8 + level * 3 }) {
  const icons = ['👈', '👇', '👉'];
  const field = el('div', 'lanes');
  const info = el('p', 'score', 'Pronti…');
  const lanes = icons.map((icon) => {
    const lane = el('button', 'lane');
    lane.type = 'button';
    lane.append(el('span', 'line', icon));
    field.append(lane);
    return lane;
  });
  stage.append(info, field);

  return new Promise((resolve) => {
    const FALL = 1.6;
    const HIT = 0.82; // height of the hit line, as a fraction of the lane
    const queue = Array.from({ length: notes }, (_, i) => ({
      at: 1 + i * 0.7, lane: Math.floor(Math.random() * 3), node: null, done: false,
    }));
    let points = 0;
    let combo = 0;
    const start = performance.now();
    const now = () => (performance.now() - start) / 1000;

    function judge(note, value) {
      note.done = true;
      note.node?.remove();
      points += value;
      combo = value ? combo + 1 : 0;
      info.textContent = value === 1 ? `Perfetto! x${combo}` : value ? `Ok x${combo}` : 'Mancata';
      if (value) beep(330 + combo * 30);
    }

    lanes.forEach((lane, index) => lane.addEventListener('pointerdown', () => {
      const note = queue.find((n) => !n.done && n.lane === index && Math.abs(n.at - now()) < 0.3);
      if (note) judge(note, Math.abs(note.at - now()) < 0.14 ? 1 : 0.6);
    }));

    function frame() {
      const t = now();
      for (const note of queue) {
        if (note.done) continue;
        const progress = 1 - (note.at - t) / FALL;
        if (progress < 0) continue;
        if (!note.node) {
          note.node = el('span', 'note', icons[note.lane]);
          lanes[note.lane].append(note.node);
        }
        note.node.style.top = `${progress * HIT * 100}%`;
        if (t - note.at > 0.3) judge(note, 0);
      }
      if (queue.every((n) => n.done)) setTimeout(() => resolve(points / notes), 500);
      else requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
}

/** Watch the sequence, repeat it. It grows by one each round. */
async function memoria(stage, { beep, icons = ['🤜', '✋', '🤙', '👊'] }) {
  const info = el('p', 'score');
  const pad = el('div', 'pad');
  const buttons = icons.map((icon) => {
    const button = el('button', 'key', icon);
    button.type = 'button';
    pad.append(button);
    return button;
  });
  stage.append(info, pad);

  const light = async (i) => {
    buttons[i].classList.add('lit');
    beep(260 + i * 110);
    await pause(320);
    buttons[i].classList.remove('lit');
    await pause(130);
  };

  const sequence = [];
  const ROUNDS = 4;
  for (let round = 0; round < ROUNDS; round += 1) {
    do sequence.push(Math.floor(Math.random() * icons.length));
    while (sequence.length < 3);
    info.textContent = 'Guarda…';
    pad.classList.add('locked');
    await pause(500);
    for (const i of sequence) await light(i);
    pad.classList.remove('locked');
    info.textContent = 'Tocca a te';
    for (const expected of sequence) {
      const got = await new Promise((resolve) => {
        buttons.forEach((b, i) => { b.onpointerdown = () => resolve(i); });
      });
      light(got);
      if (got !== expected) {
        info.textContent = 'Sbagliato!';
        await pause(700);
        return round / ROUNDS;
      }
    }
    info.textContent = 'Giusto!';
    await pause(400);
  }
  return 1;
}

/** Stop the cursor inside the green zone, five times. */
function mira(stage, { beep }) {
  const info = el('p', 'score', 'Tocca quando la tacca è nel verde');
  const bar = el('div', 'bar');
  const zone = el('div', 'zone');
  const cursor = el('div', 'cursor');
  bar.append(zone, cursor);
  const tap = el('button', 'big', 'ORA!');
  tap.type = 'button';
  stage.append(info, bar, tap);

  return new Promise((resolve) => {
    const ROUNDS = 5;
    let round = 0;
    let hits = 0;
    let position = 0;
    let zoneStart = 0;
    let running = true;
    const start = performance.now();

    function newZone() {
      const width = 0.3 - round * 0.035;
      zoneStart = 0.1 + Math.random() * (0.8 - width);
      zone.style.left = `${zoneStart * 100}%`;
      zone.style.width = `${width * 100}%`;
    }

    tap.addEventListener('pointerdown', () => {
      if (!running) return;
      const hit = position >= zoneStart && position <= zoneStart + 0.3 - round * 0.035;
      if (hit) {
        hits += 1;
        beep(520);
      }
      round += 1;
      info.textContent = `${hit ? 'Preso!' : 'Fuori'} · ${hits}/${round}`;
      if (round === ROUNDS) {
        running = false;
        setTimeout(() => resolve(hits / ROUNDS), 700);
      } else newZone();
    });

    function frame() {
      const phase = (((performance.now() - start) / 1000) * (0.7 + round * 0.12)) % 2;
      position = phase < 1 ? phase : 2 - phase;
      cursor.style.left = `${position * 100}%`;
      if (running) requestAnimationFrame(frame);
    }
    newZone();
    requestAnimationFrame(frame);
  });
}

/** Crew against crew: keep tapping to push the dust cloud to the other side. */
function zuffa(stage, { beep }) {
  const info = el('p', 'score', 'Spingi! Non mollare.');
  const bar = el('div', 'bar');
  const cloud = el('div', 'cloud', '🧢💨');
  bar.append(cloud);
  const tap = el('button', 'big', 'SPINGI!');
  tap.type = 'button';
  stage.append(info, bar, tap);

  return new Promise((resolve) => {
    const SECONDS = 8;
    let position = 0.5;
    let last = performance.now();
    let left = SECONDS;
    tap.addEventListener('pointerdown', () => {
      position = Math.min(1, position + 0.055);
      beep(200 + position * 300, 0.04);
    });
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      left -= dt;
      position = Math.max(0, position - dt * (0.16 + (SECONDS - left) * 0.025));
      cloud.style.left = `${position * 100}%`;
      info.textContent = `Spingi! ${Math.max(0, Math.ceil(left))}s`;
      if (left > 0 && position > 0 && position < 1) requestAnimationFrame(frame);
      else setTimeout(() => resolve(position), 500);
    }
    requestAnimationFrame(frame);
  });
}

const shuffled = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

/** Pick the sentence that works. The first answer of each question is the right one. */
async function frase(stage, { beep, questions = [] }) {
  const info = el('p', 'score');
  const prompt = el('p', 'box');
  const answers = el('div', 'stage');
  stage.append(info, prompt, answers);
  let right = 0;
  for (const [index, [question, options]] of questions.entries()) {
    info.textContent = `${index + 1}/${questions.length}`;
    prompt.textContent = question;
    const picked = await new Promise((resolve) => {
      answers.replaceChildren(...shuffled(options).map((text) => {
        const button = el('button', '', text);
        button.type = 'button';
        button.onclick = () => resolve(text);
        return button;
      }));
    });
    const ok = picked === options[0];
    right += ok ? 1 : 0;
    info.textContent = ok ? 'Funziona!' : 'Il prof sospira.';
    beep(ok ? 520 : 180);
    await pause(700);
  }
  return questions.length ? right / questions.length : 0.5;
}

/** Find the pairs before the tries run out. */
function abbina(stage, { beep, level = 1 }) {
  const pairs = 2 + level;
  const icons = ['👟', '🧵', '🏷️', '👜', '🧢'].slice(0, pairs);
  const info = el('p', 'score');
  const grid = el('div', 'cards');
  stage.append(info, grid);
  let tries = pairs * 2 + 1;
  let found = 0;
  let open = [];
  let locked = false;
  const say = () => { info.textContent = `Coppie ${found}/${pairs} · tentativi ${tries}`; };
  say();

  return new Promise((resolve) => {
    shuffled([...icons, ...icons]).forEach((icon) => {
      const card = el('button', 'key', '❓');
      card.type = 'button';
      card.onclick = async () => {
        if (locked || card.textContent !== '❓') return;
        card.textContent = icon;
        open.push(card);
        if (open.length < 2) return;
        locked = true;
        tries -= 1;
        if (open[0].textContent === open[1].textContent) {
          found += 1;
          beep(520);
        } else {
          await pause(650);
          open.forEach((c) => { c.textContent = '❓'; });
        }
        open = [];
        locked = false;
        say();
        if (found === pairs || !tries) setTimeout(() => resolve(found / pairs), 500);
      };
      grid.append(card);
    });
  });
}

export const MINIGAMES = { ritmo, memoria, mira, zuffa, frase, abbina };
