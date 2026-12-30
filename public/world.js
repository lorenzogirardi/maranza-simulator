// The walkable neighbourhood: movement, map missions, patrol and drawing.
import { createIso, placeAt, project, unproject } from './iso.js';
import { blocked, BUILDINGS, canSee, findPath, GUARD_ROUTES, MARKET_DOOR, PLACES, SPOTS, STREETS_X, STREETS_Y, WORLD } from './map.js';

const SPEED = 230;
// One pursuer per alarm star.
const PURSUERS = [
  { label: '🎫 Controllori', color: '#2f6fd0', speed: 115 },
  { label: '🚨 Vigili', color: '#1f4fa0', speed: 135 },
  { label: '🩴 Papà di Tito', color: '#7a5a3a', speed: 150 },
  { label: '📋 Il preside', color: '#555a70', speed: 160 },
  { label: '📺 La troupe', color: '#8f2f3f', speed: 170 },
];
const REACH = 46;
const BUBBLES = ['Bella fra', 'Wallah', 'Khalas', 'Scialla', 'Ue bro', 'Yalla', 'Che drip', 'Raga, il bus'];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const doorOf = (id) => PLACES.find((p) => p.id === id).door;

// The isometric view is the normal one; ?2d in the address keeps the flat top-down.
const FLAT = new URLSearchParams(location.search).has('2d');

export function createWorld(canvas, { onArrive, onCaught, onEscaped, onMissionEnd, onTalk }) {
  const ctx = canvas.getContext('2d');
  const player = { x: 210, y: 340, path: [], facing: 0 };
  const cars = [
    { x: 0, y: 385, v: 130, color: '#ff5a5a', sprite: 'carRed2_008' },
    { x: 700, y: 830, v: 110, color: '#5ad1ff', sprite: 'carBlue2_010' },
    { x: 873, y: 300, v: 90, color: '#c6ff3d', sprite: 'carGreen1_007', down: true },
  ];
  const walkers = [[420, 420], [880, 700], [300, 860], [740, 450], [520, 1180]].map(([x, y], i) => (
    { x, y, homeX: x, phase: i * 1.7, say: BUBBLES[i] }
  ));
  const keys = new Set();
  let outfit = new Set();
  let wanted = 0;
  let night = 0;
  let people = []; // friends and partner, where they are now
  let look = 0; // aura: decides what people say when you pass
  let chase = 1; // pursuer speed: neighbours who like you slow them down
  let alert = 0; // seconds between two patrols after one gives up or catches you
  let boost = 1;
  let vehicle = null;
  let female = false;
  let open = new Set(['casa', 'piazzale']); // the title screen shows chapter one
  let paused = true;
  let mission = null;
  let patrol = null;
  let patrolCooldown = 0;
  let pendingPlace = null;
  let camera = { x: 0, y: 0 };
  const iso = createIso(ctx);
  let scale = 1;
  let clock = 0;
  let last = 0;

  function walkTo(point) {
    player.path = findPath([player.x, player.y], point);
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (paused) return;
    const box = canvas.getBoundingClientRect();
    const art = [(event.clientX - box.left) / scale + camera.x, (event.clientY - box.top) / scale + camera.y];
    const tap = FLAT ? art : unproject(...art);
    const flat = ({ rect: [x, y, w, h] }) => tap[0] >= x && tap[0] <= x + w && tap[1] >= y && tap[1] <= y + h;
    // People are upright figures: the tap is compared on screen, feet to head.
    const person = mission ? null : people.find((p) => {
      const [x, y] = FLAT ? [p.x, p.y] : project(p.x, p.y);
      return Math.abs(art[0] - x) < 18 && art[1] > y - 46 && art[1] < y + 12;
    });
    if (person && !person.urgent) {
      onTalk(person);
      return;
    }
    const place = mission ? null : person ? PLACES.find((p) => p.id === person.at)
      : PLACES.find((p) => dist(tap, p.door) < 60) ?? (FLAT ? PLACES.find(flat) : placeAt(art));
    pendingPlace = place?.id ?? null;
    walkTo(place ? place.door : tap);
  });
  addEventListener('keydown', (e) => e.key.startsWith('Arrow') && !paused && (keys.add(e.key), e.preventDefault()));
  addEventListener('keyup', (e) => keys.delete(e.key));

  function step(entity, speed, dt) {
    const target = entity.path[0];
    if (!target) return;
    const dx = target[0] - entity.x;
    const dy = target[1] - entity.y;
    const length = Math.hypot(dx, dy);
    const move = speed * dt;
    if (length > 0) entity.facing = Math.atan2(dy, dx);
    if (length <= move) {
      [entity.x, entity.y] = target;
      entity.path.shift();
    } else {
      entity.x += (dx / length) * move;
      entity.y += (dy / length) * move;
    }
  }

  function movePlayer(dt) {
    let kx = keys.has('ArrowRight') - keys.has('ArrowLeft');
    let ky = keys.has('ArrowDown') - keys.has('ArrowUp');
    if (!FLAT && (kx || ky)) [kx, ky] = [(kx + ky) * 0.7, (ky - kx) * 0.7];
    const speed = SPEED * boost;
    if (kx || ky) {
      player.path = [];
      pendingPlace = null;
      player.facing = Math.atan2(ky, kx);
      const nx = player.x + kx * speed * dt;
      const ny = player.y + ky * speed * dt;
      if (!blocked(nx, player.y)) player.x = nx;
      if (!blocked(player.x, ny)) player.y = ny;
      return;
    }
    step(player, speed, dt);
    if (!player.path.length && pendingPlace) {
      const place = pendingPlace;
      pendingPlace = null;
      if (dist([player.x, player.y], doorOf(place)) < 80) onArrive(place);
    }
  }

  function updateGuards(dt) {
    let seen = false;
    for (const guard of mission.guards) {
      if (!guard.path.length) {
        guard.leg = 1 - guard.leg;
        guard.path = [[...guard.route[guard.leg]]];
      }
      step(guard, 70, dt);
      if (canSee(guard, [player.x, player.y])) seen = true;
    }
    mission.alert = Math.max(0, mission.alert + (seen ? dt * 1.1 : -dt * 0.5));
    mission.peak = Math.max(mission.peak, Math.min(1, mission.alert));
  }

  function endMission(score) {
    const done = mission;
    mission = null;
    player.path = [];
    onMissionEnd(Math.max(0, Math.min(1, score)), done.id);
  }

  function updateMission(dt) {
    if (mission.guards.length) updateGuards(dt);
    if (mission.alert >= 1) return endMission(0);
    mission.left -= dt;
    const target = mission.targets[mission.done];
    if (dist([player.x, player.y], target) < REACH) {
      mission.done += 1;
      mission.flash = 0.4;
    }
    const total = mission.targets.length;
    if (mission.done === total) {
      const score = mission.guards.length
        ? 1 - mission.peak * 0.5
        : 0.7 + 0.3 * Math.min(1, (mission.left / mission.time) * 2);
      return endMission(score);
    }
    if (mission.left <= 0) return endMission((mission.done / total) * 0.6);
  }

  function updatePatrol(dt) {
    patrolCooldown = Math.max(0, patrolCooldown - dt);
    if (wanted < 1 || mission || patrolCooldown) {
      patrol = null;
      return;
    }
    if (!patrol) {
      const far = SPOTS.find((s) => dist(s, [player.x, player.y]) > 500) ?? SPOTS[0];
      patrol = { x: far[0], y: far[1], path: [], facing: 0, think: 0, lost: 0 };
    }
    patrol.think -= dt;
    if (patrol.think <= 0) {
      patrol.path = findPath([patrol.x, patrol.y], [player.x, player.y]);
      patrol.think = 0.5;
    }
    step(patrol, PURSUERS[wanted - 1].speed * chase, dt);
    const gap = dist([patrol.x, patrol.y], [player.x, player.y]);
    // Stay far, or behind a wall, long enough and they give up.
    const hidden = gap > 420 || (gap > 140 && !canSee({ ...patrol, facing: Math.atan2(player.y - patrol.y, player.x - patrol.x) }, [player.x, player.y], 420));
    patrol.lost = hidden ? patrol.lost + dt : Math.max(0, patrol.lost - dt);
    if (patrol.lost > 7) {
      patrol = null;
      patrolCooldown = alert;
      onEscaped();
    } else if (gap < 30) {
      patrol = null;
      patrolCooldown = alert;
      player.path = [];
      onCaught();
    }
  }

  function update(dt) {
    clock += dt;
    movePlayer(dt);
    for (const car of cars) {
      if (car.down) car.y = car.y > WORLD.h + 80 ? -80 : car.y + car.v * dt;
      else car.x = car.x > WORLD.w + 80 ? -80 : car.x + car.v * dt;
      // A bump only pushes you aside.
      if (Math.abs(car.x - player.x) < 36 && Math.abs(car.y - player.y) < 24) {
        const y = player.y + (player.y >= car.y ? 36 : -36);
        const destination = player.path.at(-1);
        if (!blocked(player.x, y)) player.y = y;
        // Keep going where the player asked, from the new position.
        if (destination) walkTo(destination);
      }
    }
    for (const walker of walkers) walker.x = walker.homeX + Math.sin(clock * 0.4 + walker.phase) * 60;
    if (mission) updateMission(dt);
    else updatePatrol(dt);
  }

  const circle = (x, y, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  function text(value, x, y, size, color = '#fff') {
    ctx.font = `bold ${size}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#000a';
    ctx.strokeText(value, x, y);
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  }

  function box(color, [x, y, w, h]) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function drawGround() {
    box('#242a45', [0, 0, WORLD.w, WORLD.h]);
    for (const [y, width] of STREETS_Y) {
      box('#151830', [0, y, WORLD.w, width]);
      ctx.fillStyle = '#d8d27a';
      for (let x = 10; x < WORLD.w; x += 70) ctx.fillRect(x, y + 33, 30, 4);
    }
    for (const [x, width] of STREETS_X) box('#1b1f3a', [x, 0, width, WORLD.h]);
  }

  function drawPlaces() {
    const piazzale = PLACES.find((p) => p.id === 'piazzale');
    box(piazzale.color, piazzale.rect);
    box('#8a6a3a', [520, 560, 90, 16]);
    for (const b of BUILDINGS) {
      const [x, y, w, h] = b.rect;
      box('#0006', [x + 10, y + 12, w, h]);
      box(b.color, b.rect);
      if (b.id === 'lago' || b.id === 'lido') {
        ctx.strokeStyle = '#ffffff55';
        ctx.lineWidth = 3;
        for (let row = y + 30; row < y + h - 10; row += 40) {
          ctx.beginPath();
          for (let col = x + 20; col < x + w - 20; col += 20) ctx.lineTo(col, row + Math.sin(clock * 2 + col / 25) * 5);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = '#ffd97788';
        for (let wy = y + 22; wy < y + h - 30; wy += 46) {
          for (let wx = x + 22; wx < x + w - 30; wx += 50) ctx.fillRect(wx, wy, 20, 22);
        }
      }
      if (b.label) text(b.label, x + w / 2, y + h / 2 + 6, 20);
    }
    for (const p of PLACES) {
      const [x, y, w, h] = p.rect;
      text(open.has(p.id) ? p.icon : '🔒', x + w / 2, p.id === 'bus' ? y - 8 : y + h / 2, 44);
      text(p.name, x + w / 2, p.id === 'bus' ? y + 40 : y + h / 2 + 34, 24);
      if (!mission && open.has(p.id)) {
        ctx.strokeStyle = '#c6ff3d';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(p.door[0], p.door[1], 24 + Math.sin(clock * 4) * 3, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  function drawPerson(x, y, body) {
    circle(x + 4, y + 8, 15, '#0005');
    circle(x, y, 15, body);
    circle(x, y - 4, 9, '#f2c230');
  }

  function drawPlayer() {
    const { x, y } = player;
    const walking = player.path.length || keys.size;
    const swing = walking ? Math.sin(clock * 16) * 5 : 0;
    circle(x + 4, y + 10, 18, '#0006');
    if (vehicle) {
      box('#c6ff3d', [x - 18, y + 18, 36, 5]);
      circle(x - 16, y + 24, 5, '#111');
      circle(x + 16, y + 24, 5, '#111');
    }
    if (female) circle(x - 9, y - 6, 7, '#2b1d16');
    const shoe = outfit.has('scarpe') ? '#c6ff3d' : '#cfd2e6';
    circle(x - 7, y + 14 + swing, 6, shoe);
    circle(x + 7, y + 14 - swing, 6, shoe);
    circle(x, y, 17, outfit.has('smanicato') ? '#14162b' : '#6b7190');
    if (outfit.has('tuta')) {
      ctx.strokeStyle = '#c6ff3d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 15, 0, Math.PI * 2);
      ctx.stroke();
    }
    circle(x, y - 8, 11, '#f2c230');
    circle(x, y - 14, 9, outfit.has('cappello') ? '#ff3d9a' : '#2b1d16');
    if (outfit.has('catenina')) circle(x, y + 4, 4, '#ffd447');
    if (outfit.has('borsello')) box('#7a4a24', [x + 8, y - 2, 13, 11]);
    if (outfit.has('cassa')) circle(x - 17, y + 4, 7, '#c6ff3d');
  }

  function drawGuard(guard, label) {
    ctx.fillStyle = '#ffd44744';
    ctx.beginPath();
    ctx.moveTo(guard.x, guard.y);
    ctx.arc(guard.x, guard.y, 170, guard.facing - 0.6, guard.facing + 0.6);
    ctx.fill();
    drawPerson(guard.x, guard.y, '#2f6fd0');
    text(label, guard.x, guard.y - 24, 16);
  }

  function drawArrow(target, view) {
    const angle = Math.atan2(target[1] - player.y, target[0] - player.x);
    const onScreen = target[0] > camera.x && target[0] < camera.x + view.w
      && target[1] > camera.y && target[1] < camera.y + view.h;
    const radius = onScreen ? 46 : 80;
    ctx.save();
    ctx.translate(player.x + Math.cos(angle) * radius, player.y + Math.sin(angle) * radius);
    ctx.rotate(angle);
    ctx.fillStyle = '#c6ff3d';
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-10, -12);
    ctx.lineTo(-10, 12);
    ctx.fill();
    ctx.restore();
  }

  // The street reacts to how you carry yourself.
  function greet(i) {
    if (look >= 50) return ['Che drip', 'Bella fra!', 'Wallah, lui/lei', 'Raga, guarda', 'Rispetto'][i % 5];
    if (look < 25) return ['Chi è?', 'Boh', 'Cringe', 'Scusa, permesso', 'Mai visto'][i % 5];
    return BUBBLES[i];
  }

  function drawSlanted(ratio, view) {
    ctx.setTransform(ratio * scale, 0, 0, ratio * scale, 0, 0);
    const [x, y] = iso.draw({
      clock, player, female, outfit, vehicle, cars, mission, patrol, open,
      people: mission ? [] : people,
      walking: Boolean(player.path.length || keys.size),
      walkers: walkers.map((w, i) => ({ x: w.x, y: w.y, line: Math.sin(clock * 0.7 + w.phase * 3) > 0.8 ? greet(i) : null })),
      target: mission ? mission.targets[mission.done] : null,
      pursuer: PURSUERS[Math.max(0, wanted - 1)],
    }, view);
    camera = { x, y };
    if (night > 1) {
      ctx.fillStyle = night === 2 ? '#ff8c3a26' : '#0a105070';
      ctx.fillRect(0, 0, view.w, view.h);
    }
  }

  function draw() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
    if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
    // The same amount of neighbourhood across, whatever the screen.
    scale = FLAT ? Math.max(width / 620, height / WORLD.h) : Math.max(width / 460, height / 1100);
    const view = { w: width / scale, h: height / scale };
    if (!FLAT) return drawSlanted(ratio, view);
    camera = {
      x: Math.max(0, Math.min(WORLD.w - view.w, player.x - view.w / 2)),
      y: Math.max(0, Math.min(WORLD.h - view.h, player.y - view.h / 2)),
    };
    ctx.setTransform(ratio * scale, 0, 0, ratio * scale, 0, 0);
    ctx.translate(-camera.x, -camera.y);
    drawGround();
    drawPlaces();
    for (const car of cars) {
      const [w, h] = car.down ? [32, 60] : [60, 32];
      box(car.color, [car.x - w / 2, car.y - h / 2, w, h]);
      box('#0008', [car.x - 10, car.y - 10, 20, 20]);
    }
    for (const walker of walkers) {
      drawPerson(walker.x, walker.y, '#8b6fb0');
      if (Math.sin(clock * 0.7 + walker.phase * 3) > 0.8) text(greet(walkers.indexOf(walker)), walker.x, walker.y - 26, 16);
    }
    for (const p of mission ? [] : people) {
      drawPerson(p.x, p.y, p.color);
      text(`${p.urgent ? '❗' : ''}${p.name}`, p.x, p.y - 24, 16);
    }
    if (player.path.length) circle(...player.path.at(-1), 6, '#ffffff99');
    if (mission) {
      mission.guards.forEach((g) => drawGuard(g, mission.guardName));
      const target = mission.targets[mission.done];
      circle(...target, 26 + Math.sin(clock * 6) * 5, '#ff3d9a99');
      text(mission.icon, target[0], target[1] + 10, 30);
    }
    if (patrol) {
      const pursuer = PURSUERS[Math.max(0, wanted - 1)];
      drawPerson(patrol.x, patrol.y, pursuer.color);
      text(pursuer.label, patrol.x, patrol.y - 24, 18);
    }
    drawPlayer();
    if (mission) {
      drawArrow(mission.targets[mission.done], view);
      if (mission.alert > 0) {
        box('#000a', [player.x - 30, player.y - 50, 60, 10]);
        box('#ff3d9a', [player.x - 30, player.y - 50, 60 * Math.min(1, mission.alert), 10]);
      }
    }
    if (night > 1) {
      ctx.fillStyle = night === 2 ? '#ff8c3a22' : '#05083a48';
      ctx.fillRect(camera.x, camera.y, view.w, view.h);
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (!paused) update(dt);
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return {
    player,
    // What the overview map shows.
    get radar() {
      return {
        player: [player.x, player.y],
        target: mission ? mission.targets[mission.done] : null,
        hunters: patrol ? [[patrol.x, patrol.y]] : [],
        guards: mission ? mission.guards.map((g) => [g.x, g.y]) : [],
      };
    },
    setPaused(value) {
      paused = value;
      if (value) keys.clear();
    },
    setLook({ items, stars, band, speed, girl, places, friendly, noisy, aura, crowd }) {
      // Each one gets a fixed spot beside the door, so they do not stand on each other.
      const spot = { jess: [-90, -70], dema: [20, 125], tito: [100, -80], partner: [130, 0] };
      // Where the door is above the building, "in front" means further up.
      const side = (id) => { const p = PLACES.find((q) => q.id === id); return p.door[1] < p.rect[1] ? -1 : 1; };
      people = crowd.map((p) => ({ ...p, x: doorOf(p.at)[0] + spot[p.id][0], y: doorOf(p.at)[1] + spot[p.id][1] * side(p.at) }));
      look = aura;
      outfit = items;
      boost = speed;
      vehicle = items.has('mezzo');
      female = girl;
      open = new Set(places);
      wanted = stars;
      night = band;
      chase = friendly ? 0.85 : 1;
      alert = noisy ? 12 : 25;
    },
    teleport(id) {
      [player.x, player.y] = doorOf(id);
      player.path = [];
      pendingPlace = null;
      patrol = null;
    },
    walkToPlace(id) {
      pendingPlace = id;
      walkTo(doorOf(id));
    },
    startMission(id, config) {
      const pickSpots = (count) => {
        const pool = SPOTS.filter((s) => dist(s, [player.x, player.y]) > 150);
        const chosen = [];
        let from = [player.x, player.y];
        // Each stop is one of the three nearest, so routes stay short.
        while (chosen.length < count) {
          pool.sort((a, b) => dist(a, from) - dist(b, from));
          [from] = pool.splice(Math.floor(Math.random() * Math.min(3, pool.length)), 1);
          chosen.push(from);
        }
        return chosen;
      };
      const named = (name) => (name === 'market' ? MARKET_DOOR : doorOf(name));
      const targets = config.stops ? config.stops.map(named) : pickSpots(config.count);
      if (config.then) targets.push(named(config.then));
      const guards = (GUARD_ROUTES[config.guard] ?? []).map((route) => (
        { x: route[0][0], y: route[0][1], route, leg: 0, path: [], facing: 0 }
      ));
      pendingPlace = null;
      player.path = [];
      mission = {
        id, targets, guards, done: 0, alert: 0, peak: 0, flash: 0,
        time: config.time, left: config.time, icon: config.icon,
        guardName: config.guard,
      };
    },
    abortMission() {
      if (mission) endMission(0);
    },
    get status() {
      return mission && { left: Math.ceil(mission.left), done: mission.done, total: mission.targets.length };
    },
  };
}
