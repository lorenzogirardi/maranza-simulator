// Isometric drawing with the Kenney sprites. The game itself stays on a flat plane:
// this file only turns world coordinates into the slanted view, and back.
import { BUILDINGS, PLACES, STREETS_X, STREETS_Y, WORLD } from './map.js';
import { BUILDING, CAR, DETAIL } from './sprites.js';

const K = 0.66; // 100 world units are one 132 px Kenney tile
const FLOOR = 31;
const load = (name) => Object.assign(new Image(), { src: `/assets/${name}.png` });
const sheets = { buildings: load('buildings'), cars: load('cars'), details: load('details') };

export const project = (x, y) => [(x - y) * K, ((x + y) * K) / 2];
export const unproject = (sx, sy) => [(sx / K + (2 * sy) / K) / 2, ((2 * sy) / K - sx / K) / 2];

// Wall pieces: [left face, right face]. The same piece twice has windows on both sides.
const STYLES = {
  casa: { floors: [['043', '047'], ['043', '047']], roof: '075' },
  scuola: { floors: [['048', '051'], ['048', '051']], roof: '005' },
  saletta: { floors: [['052', '054']], roof: '088' },
  ciambella: { floors: [['016', '016'], ['023', '023']], roof: '121' },
  rivale: { floors: [['043', '047'], ['043', '047'], ['043', '047']], roof: '005' },
  tv: { floors: [['031', '031'], ['031', '031'], ['024', '024']], roof: '013' },
  market: { floors: [['024', '024']], roof: '128' },
};
const WATER = new Set(['lago', 'lido']);

// Each building is a grid of square blocks centred on its footprint.
const blocks = [];
for (const b of BUILDINGS) {
  if (WATER.has(b.id) || b.id === 'bus') continue;
  const [x, y, w, h] = b.rect;
  const cols = Math.max(1, Math.floor(w / 72));
  const rows = Math.max(1, Math.floor(h / 72));
  const size = Math.min(w / cols, h / rows);
  const style = STYLES[b.id ?? 'market'];
  for (let i = 0; i < cols; i += 1) {
    for (let j = 0; j < rows; j += 1) {
      const x0 = x + (w - cols * size) / 2 + i * size;
      const y0 = y + (h - rows * size) / 2 + j * size;
      blocks.push({ x0, y0, x1: x0 + size, y1: y0 + size, style, front: j === rows - 1, side: i === cols - 1 });
    }
  }
}
blocks.sort((a, b) => a.x0 + a.y0 - (b.x0 + b.y0));

/** The screen box of a building, in art pixels: used for taps and for the name. */
function bounds({ id, rect: [x, y, w, h] }) {
  const style = STYLES[id ?? 'market'];
  const height = style && !WATER.has(id) && id !== 'bus' ? style.floors.length * FLOOR + 20 : 0;
  return {
    left: project(x, y + h)[0], right: project(x + w, y)[0],
    top: project(x, y)[1] - height, bottom: project(x + w, y + h)[1],
    cx: project(x + w / 2, y + h / 2)[0], cy: project(x + w / 2, y + h / 2)[1] - height,
  };
}

/** The place under a tap, front ones first. */
export function placeAt([sx, sy]) {
  return [...PLACES].sort((a, b) => bounds(b).bottom - bounds(a).bottom).find((place) => {
    const box = bounds(place);
    const [wx, wy] = unproject(sx, sy);
    const [x, y, w, h] = place.rect;
    if (wx >= x && wx <= x + w && wy >= y && wy <= y + h) return true;
    // Walls and roof: the middle of the box, away from its empty corners.
    const height = box.cy - project(x + w / 2, y + h / 2)[1];
    return height < 0 && Math.abs(sx - box.cx) < (box.right - box.left) * 0.3 && sy > box.cy - 30 && sy < box.cy - height;
  });
}

export function createIso(ctx) {
  const sprite = (sheet, [sx, sy, sw, sh], x, y, w = sw, h = sh) => {
    if (sheets[sheet].complete) ctx.drawImage(sheets[sheet], sx, sy, sw, sh, x, y, w, h);
  };

  // Ground shapes are drawn in world coordinates.
  const onGround = (paint) => {
    ctx.save();
    ctx.transform(K, K / 2, -K, K / 2, 0, 0);
    paint();
    ctx.restore();
  };
  const rect = (color, [x, y, w, h]) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const disc = (x, y, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  function text(value, x, y, size, color = '#fff') {
    ctx.font = `bold ${size}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#000b';
    ctx.strokeText(value, x, y);
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  }

  function ground(scene) {
    rect('#cfcab7', [0, 0, WORLD.w, WORLD.h]);
    for (const [y, width] of STREETS_Y) {
      rect('#666a70', [0, y, WORLD.w, width]);
      for (let x = 10; x < WORLD.w; x += 70) rect('#e8e4cf', [x, y + width / 2 - 2, 30, 4]);
    }
    for (const [x, width] of STREETS_X) rect('#5d6167', [x, 0, width, WORLD.h]);
    const piazzale = PLACES.find((p) => p.id === 'piazzale').rect;
    rect('#b5ae99', piazzale);
    rect('#8a6a3a', [520, 560, 90, 16]);
    for (const b of BUILDINGS) {
      const [x, y, w, h] = b.rect;
      if (WATER.has(b.id)) {
        rect('#e4ddc4', [x - 8, y - 8, w + 16, h + 16]);
        rect(b.id === 'lido' ? '#8fd4e8' : '#5fa9c9', b.rect);
        ctx.strokeStyle = '#ffffff88';
        ctx.lineWidth = 3;
        for (let row = y + 30; row < y + h - 10; row += 40) {
          ctx.beginPath();
          for (let col = x + 20; col < x + w - 20; col += 20) ctx.lineTo(col, row + Math.sin(scene.clock * 2 + col / 25) * 5);
          ctx.stroke();
        }
      } else rect('#00000022', [x - 6, y - 6, w + 16, h + 16]);
    }
    if (!scene.mission) {
      ctx.strokeStyle = '#8fd61f';
      ctx.lineWidth = 6;
      for (const p of PLACES.filter((place) => scene.open.has(place.id))) {
        ctx.beginPath();
        ctx.arc(...p.door, 24 + Math.sin(scene.clock * 4) * 3, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    for (const guard of scene.mission?.guards ?? []) {
      ctx.fillStyle = '#ffb30055';
      ctx.beginPath();
      ctx.moveTo(guard.x, guard.y);
      ctx.arc(guard.x, guard.y, 170, guard.facing - 0.6, guard.facing + 0.6);
      ctx.fill();
    }
    if (scene.target) disc(...scene.target, 26 + Math.sin(scene.clock * 6) * 5, '#ff3d9aaa');
    if (scene.player.path.length) disc(...scene.player.path.at(-1), 8, '#ffffffcc');
  }

  function block({ x0, y0, x1, y1, style, front, side }) {
    const scale = (2 * (x1 - x0) * K) / 99;
    const [cx, by] = project(x1, y1);
    const piece = (name, up, part) => {
      const [sx, sy, sw, sh] = BUILDING[name];
      const half = sw / 2;
      const from = part === 'right' ? half : 0;
      const width = part ? half : sw;
      sprite('buildings', [sx + from, sy, width, sh], cx + (from - half) * scale, by - (sh + up) * scale, width * scale, sh * scale);
    };
    style.floors.forEach(([left, right], floor) => {
      // The front face shows on the front row, the side face on the last column.
      if (left === right || (front && !side)) piece(left, floor * FLOOR);
      else {
        piece(left, floor * FLOOR, 'left');
        piece(right, floor * FLOOR, 'right');
      }
    });
    piece(style.roof, style.floors.length * FLOOR);
  }

  function person(x, y, { body, female, outfit = new Set(), walking, clock, vehicle }) {
    const swing = walking ? Math.sin(clock * 16) * 3 : 0;
    ctx.fillStyle = '#0004';
    ctx.beginPath();
    ctx.ellipse(x, y, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (vehicle) {
      rect('#c6ff3d', [x - 13, y - 3, 26, 4]);
      rect('#222', [x + 9, y - 22, 3, 20]);
      disc(x - 11, y + 2, 3, '#111');
      disc(x + 11, y + 2, 3, '#111');
    }
    const shoe = outfit.has('scarpe') ? '#c6ff3d' : '#f4f4f4';
    for (const [side, step] of [[-1, swing], [1, -swing]]) {
      rect(outfit.has('tuta') ? '#1d2140' : '#3b3f55', [x + side * 3 - 2.5, y - 12, 5, 10 + step]);
      rect(shoe, [x + side * 3 - 3, y - 3 + step, 6, 4]);
    }
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.roundRect(x - 8, y - 27, 16, 17, 6);
    ctx.fill();
    if (outfit.has('tuta')) rect('#c6ff3d', [x - 1, y - 26, 2, 15]);
    if (outfit.has('catenina')) disc(x, y - 21, 2.5, '#ffd447');
    if (outfit.has('borsello')) {
      ctx.strokeStyle = '#4a2c14';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 7, y - 26);
      ctx.lineTo(x + 8, y - 14);
      ctx.stroke();
      rect('#7a4a24', [x + 4, y - 16, 8, 7]);
    }
    if (female) disc(x - 6, y - 32, 5, '#2b1d16');
    disc(x, y - 33, 7, '#e8b98a');
    ctx.fillStyle = outfit.has('cappello') ? '#ff3d9a' : '#2b1d16';
    ctx.beginPath();
    ctx.arc(x, y - 34, 7.5, Math.PI, 0);
    ctx.fill();
    if (outfit.has('cappello')) rect('#ff3d9a', [x - 1, y - 35, 11, 3]);
    if (outfit.has('cassa')) disc(x - 11, y - 14, 4, '#c6ff3d');
  }

  const detail = (name, x, y, scale = 1.4) => {
    const [, , w, h] = DETAIL[name];
    const [px, py] = project(x, y);
    sprite('details', DETAIL[name], px - (w * scale) / 2, py - h * scale, w * scale, h * scale);
  };

  // Everything that stands up, with the world point that decides what covers it.
  function standing(scene) {
    const list = [];
    const add = (x, y, draw) => list.push({ x, y, draw });
    for (const [x, y] of [[490, 540], [780, 540], [490, 760], [780, 760]]) add(x, y, () => detail('tree', x, y));
    for (const [x, y] of [[395, 340], [840, 340], [395, 785], [840, 785], [395, 1180], [840, 1180]]) add(x, y, () => detail('lamp', x, y));
    for (const car of scene.cars) {
      add(car.x, car.y, () => {
        const [, , w, h] = CAR[car.sprite];
        const [px, py] = project(car.x, car.y);
        sprite('cars', CAR[car.sprite], px - w, py - h * 1.5, w * 2, h * 2);
      });
    }
    // The stop: a yellow shelter with the 91 waiting behind it.
    const bus = PLACES.find((p) => p.id === 'bus').rect;
    add(bus[0] + 60, bus[1] + 40, () => {
      const [px, py] = project(bus[0] + 70, bus[1] + 30);
      const [, , w, h] = CAR.carBlue6_011;
      sprite('cars', CAR.carBlue6_011, px - w, py - h * 2, w * 2.4, h * 2.4);
      rect('#c9a227', [px + 34, py - 40, 4, 44]);
      text('91', px + 36, py - 42, 18, '#ffd447');
    });
    const figure = (x, y, look, label) => ({
      x, y, label, draw: () => {
        const [px, py] = project(x, y);
        person(px, py, { clock: scene.clock, walking: true, ...look });
        if (label) text(label, px, py - 46, 14);
      },
    });
    const important = [];
    for (const p of scene.people) {
      const who = figure(p.x, p.y, { body: p.color, female: p.female, walking: false }, `${p.urgent ? '❗' : ''}${p.name}`);
      important.push(who); // never fully lost behind a tall building
    }
    for (const walker of scene.walkers) list.push(figure(walker.x, walker.y, { body: '#8b6fb0' }, walker.line));
    for (const guard of scene.mission?.guards ?? []) important.push(figure(guard.x, guard.y, { body: '#2f6fd0' }, scene.mission.guardName));
    if (scene.patrol) important.push(figure(scene.patrol.x, scene.patrol.y, { body: scene.pursuer.color }, scene.pursuer.label));
    const { player } = scene;
    important.push(figure(player.x, player.y, {
      body: scene.outfit.has('smanicato') ? '#14162b' : '#7b4fd6', female: scene.female, outfit: scene.outfit,
      walking: scene.walking, vehicle: scene.vehicle,
    }));
    if (scene.target) {
      important.push({ x: scene.target[0], y: scene.target[1], draw: () => {
        const [px, py] = project(...scene.target);
        text(scene.mission.icon, px, py - 6, 30);
      } });
    }
    return { list: [...list, ...important], important };
  }

  function draw(scene, view) {
    const [fx, fy] = project(scene.player.x, scene.player.y);
    const camera = [fx - view.w / 2, fy - view.h / 2 - 10];
    ctx.fillStyle = '#3f5a3a';
    ctx.fillRect(0, 0, view.w, view.h);
    ctx.save();
    ctx.translate(-camera[0], -camera[1]);
    onGround(() => ground(scene));

    // A thing is hidden by a block only when it is behind it on both axes.
    const { list, important } = standing(scene);
    const slots = blocks.map(() => []);
    slots.push([]);
    for (const item of list.sort((a, b) => a.x + a.y - (b.x + b.y))) {
      const index = blocks.findIndex((b) => item.x < b.x0 && item.y < b.y1 + 20 && item.x > b.x0 - 200);
      slots[index < 0 ? blocks.length : index].push(item);
    }
    slots.forEach((items, index) => {
      items.forEach((item) => item.draw());
      if (index < blocks.length) block(blocks[index]);
    });
    // A faint copy on top, so nobody who matters disappears behind a wall.
    ctx.globalAlpha = 0.35;
    important.forEach((item) => item.draw());
    ctx.globalAlpha = 1;

    for (const b of [...PLACES, ...BUILDINGS.filter((d) => !d.id)]) {
      const box = bounds(b);
      if (b.id === 'bus') box.cy -= 50;
      if (b.id) text(scene.open.has(b.id) ? b.icon : '🔒', box.cx, box.cy - 16, 30);
      text(b.name ?? b.label, box.cx, box.cy + 8, 17);
    }
    if (scene.mission) {
      const [tx, ty] = project(...scene.target);
      const angle = Math.atan2(ty - fy, tx - fx);
      const onScreen = Math.abs(tx - fx) < view.w / 2 && Math.abs(ty - fy) < view.h / 2;
      const radius = onScreen ? 46 : 90;
      ctx.save();
      ctx.translate(fx + Math.cos(angle) * radius, fy - 18 + Math.sin(angle) * radius);
      ctx.rotate(angle);
      ctx.fillStyle = '#c6ff3d';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(-10, -12);
      ctx.lineTo(-10, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      if (scene.mission.alert > 0) {
        rect('#000a', [fx - 30, fy - 56, 60, 9]);
        rect('#ff3d9a', [fx - 30, fy - 56, 60 * Math.min(1, scene.mission.alert), 9]);
      }
    }
    ctx.restore();
    return camera;
  }

  return { draw };
}
