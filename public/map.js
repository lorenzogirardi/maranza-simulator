// Neighbourhood geometry, path finding and line of sight. No DOM: tested in Node.

export const WORLD = { w: 1200, h: 1600 };

// Streets as [start, width]: no building may stand on them.
export const STREETS_X = [[405, 46], [850, 46]];
export const STREETS_Y = [[350, 70], [795, 70], [1190, 70]];

export const PLACES = [
  { id: 'casa', name: 'Casa', icon: '🏠', rect: [80, 90, 260, 170], door: [210, 310], color: '#8a5a44' },
  { id: 'scuola', name: 'ITIS Bollette', icon: '🏫', rect: [480, 70, 330, 180], door: [645, 300], color: '#7d6a9c' },
  { id: 'saletta', name: 'La saletta', icon: '🎙️', rect: [920, 110, 200, 150], door: [1020, 310], color: '#3f5f7a' },
  { id: 'ciambella', name: 'Gran Ciambella', icon: '🛍️', rect: [60, 480, 340, 220], door: [230, 750], color: '#b0487a' },
  { id: 'piazzale', name: 'Piazzale', icon: '🛵', rect: [470, 520, 330, 260], door: [630, 650], color: '#2f3358', open: true },
  { id: 'bus', name: 'Fermata 91', icon: '🚌', rect: [930, 540, 150, 60], door: [1010, 650], color: '#c9a227' },
  { id: 'lido', name: 'Lido', icon: '🏊', rect: [920, 900, 240, 200], door: [1040, 1150], color: '#2b8fb3' },
  { id: 'lago', name: 'Lago', icon: '🌊', rect: [930, 1290, 230, 250], door: [890, 1410], color: '#1f5f8f' },
  { id: 'rivale', name: 'Quartiere Sette', icon: '🧢', rect: [100, 1310, 300, 180], door: [250, 1270], color: '#2f6b4f' },
  { id: 'tv', name: 'TeleAllarme', icon: '📺', rect: [550, 900, 200, 210], door: [650, 1150], color: '#8f2f3f' },
];

const DECOR = [
  { rect: [80, 930, 260, 170], color: '#4d6b4a', label: 'Supermercato' },
];

export const BUILDINGS = [...PLACES.filter((p) => !p.open), ...DECOR];

// Spots used as mission targets.
export const SPOTS = [
  [420, 360], [860, 390], [120, 390], [430, 800], [880, 820], [1130, 760],
  [720, 1180], [420, 1220], [130, 1220], [520, 1520], [1140, 1220], [880, 500],
];

export const MARKET_DOOR = [210, 1150];

// Each guard walks back and forth between two points.
export const GUARD_ROUTES = {
  prof: [[[440, 380], [440, 800]]],
  controllore: [[[780, 850], [1100, 850]], [[640, 1180], [1100, 1180]]],
  bagnino: [[[800, 860], [1160, 860]], [[1160, 1140], [800, 1140]]],
  vigile: [[[430, 450], [880, 450]]],
};

const CELL = 40;
const COLS = WORLD.w / CELL;
const ROWS = WORLD.h / CELL;
const MARGIN = 14;

export function blocked(x, y, margin = MARGIN) {
  if (x < margin || y < margin || x > WORLD.w - margin || y > WORLD.h - margin) return true;
  return BUILDINGS.some(({ rect: [bx, by, bw, bh] }) =>
    x > bx - margin && x < bx + bw + margin && y > by - margin && y < by + bh + margin);
}

const centre = (i) => [(i % COLS) * CELL + CELL / 2, Math.floor(i / COLS) * CELL + CELL / 2];

function cellOf([x, y]) {
  const col = Math.max(0, Math.min(COLS - 1, Math.floor(x / CELL)));
  const row = Math.max(0, Math.min(ROWS - 1, Math.floor(y / CELL)));
  return row * COLS + col;
}

/** Waypoints from `from` to `to`; a tap on a building leads to the closest free point. */
export function findPath(from, to) {
  const start = cellOf(from);
  const goal = cellOf(to);
  const cameFrom = new Map([[start, null]]);
  const queue = [start];
  const distance = (i) => Math.hypot(centre(i)[0] - to[0], centre(i)[1] - to[1]);
  let best = start;
  for (let head = 0; head < queue.length && best !== goal; head += 1) {
    const current = queue[head];
    const col = current % COLS;
    const row = Math.floor(current / COLS);
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const c = col + dc;
      const r = row + dr;
      const next = r * COLS + c;
      if (c < 0 || r < 0 || c >= COLS || r >= ROWS || cameFrom.has(next)) continue;
      if (blocked(...centre(next))) continue;
      // No cutting corners diagonally.
      if (dc && dr && (blocked(...centre(row * COLS + c)) || blocked(...centre(r * COLS + col)))) continue;
      cameFrom.set(next, current);
      queue.push(next);
      if (distance(next) < distance(best)) best = next;
      if (next === goal) best = goal;
    }
  }
  const path = [];
  for (let i = best; i !== null && i !== start; i = cameFrom.get(i)) path.unshift(centre(i));
  if (!blocked(...to)) {
    if (best === goal) path.pop();
    path.push([...to]);
  }
  return path;
}

/** Vision cone, stopped by walls. */
export function canSee(guard, point, range = 170, halfAngle = 0.6) {
  const dx = point[0] - guard.x;
  const dy = point[1] - guard.y;
  const dist = Math.hypot(dx, dy);
  if (dist > range) return false;
  const off = Math.atan2(dy, dx) - guard.facing;
  if (Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) > halfAngle) return false;
  for (let d = 20; d < dist; d += 20) {
    if (blocked(guard.x + (dx * d) / dist, guard.y + (dy * d) / dist, 0)) return false;
  }
  return true;
}
