/** The robot's brain: drive to the goal, look around, pick the clearest heading that still leads there. */
export type Block = { x: number; y: number; r: number; mine?: boolean; born?: number };
export type Map = { w: number; h: number; size: number; blocks: Block[]; goals: [number, number][] };

export const SECTORS = [-0.96, -0.48, 0, 0.48, 0.96]; // sensor directions, in radians from straight ahead
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export function createSim(map: Map) {
  const { w, h, size } = map;
  const body = size * 0.62, reach = size * 3.1, look = size * 4.6;
  const s = {
    x: map.goals[0][0], y: map.goals[0][1], a: 0, speed: 0, goal: 1, reached: 0, touches: 0,
    mine: [] as Block[], sense: SECTORS.map(() => 1), trail: [] as [number, number][], turn: 0, since: 0, stuck: 0, escape: 0,
  };
  const all = () => [...map.blocks, ...s.mine];

  /** Free distance along a direction before something with extra margin `pad` is hit. */
  const free = (ang: number, max: number, pad: number, list: Block[]) => {
    const dx = Math.cos(ang), dy = Math.sin(ang);
    let d = max;
    if (dx > 0) d = Math.min(d, (w - pad - s.x) / dx); else if (dx < 0) d = Math.min(d, (pad - s.x) / dx);
    if (dy > 0) d = Math.min(d, (h - pad - s.y) / dy); else if (dy < 0) d = Math.min(d, (pad - s.y) / dy);
    for (const b of list) {
      const cx = b.x - s.x, cy = b.y - s.y, along = cx * dx + cy * dy, r = b.r + pad;
      const off = cx * cx + cy * cy - along * along;
      if (along > 0 && off < r * r) d = Math.min(d, along - Math.sqrt(r * r - off));
    }
    return Math.max(0, d);
  };
  const nextGoal = () => {
    s.since = 0;
    for (let i = 0; i < map.goals.length; i++) {
      s.goal = (s.goal + 1) % map.goals.length;
      const [gx, gy] = map.goals[s.goal];
      if (!s.mine.some((b) => Math.hypot(b.x - gx, b.y - gy) < b.r + body * 1.5)) return;
    }
  };

  const step = (dt: number) => {
    const list = all(), [gx, gy] = map.goals[s.goal];
    const toGoal = Math.hypot(gx - s.x, gy - s.y), goalAng = Math.atan2(gy - s.y, gx - s.x);
    s.since += dt;
    if (toGoal < size * 0.55) { s.reached++; nextGoal(); return; }
    if (s.since > 16 || s.mine.some((b) => Math.hypot(b.x - gx, b.y - gy) < b.r + body)) { nextGoal(); return; }

    // Boxed in: forget the goal for a moment and head for open space
    s.stuck = s.speed < size * 0.12 ? s.stuck + dt : 0; s.escape = Math.max(0, s.escape - dt);
    if (s.stuck > 0.9 && s.escape <= 0) { s.escape = 1.8; nextGoal(); }
    if (s.stuck > 3) { s.mine.shift(); s.stuck = 0; }

    let best = 0, top = -1e9;
    for (let i = -24; i <= 24; i++) {
      const off = i * 0.13, d = Math.min(free(s.a + off, look, body + 7, list), toGoal);
      const score = (d / Math.min(look, toGoal)) * 2.4 - Math.abs(wrap(s.a + off - goalAng)) * (s.escape > 0 ? 0.05 : 0.62) - Math.abs(off) * (s.escape > 0 ? 0.05 : 0.2);
      if (score > top) { top = score; best = off; }
    }
    s.turn += (Math.max(-1, Math.min(1, best * 2.2)) - s.turn) * Math.min(1, dt * 9);
    s.a = wrap(s.a + s.turn * 2.7 * dt);
    const ahead = free(s.a, look, body + 2, list);
    const want = size * 3.3 * Math.min(1, ahead / (size * 1.8)) * (1 - 0.55 * Math.abs(s.turn));
    s.speed += (want - s.speed) * Math.min(1, dt * 7);
    if (ahead < 4) s.speed = 0;
    s.x += Math.cos(s.a) * s.speed * dt; s.y += Math.sin(s.a) * s.speed * dt;
    // A block dropped on top of the robot nudges it aside
    for (const b of list) {
      const dx = s.x - b.x, dy = s.y - b.y, d = Math.hypot(dx, dy) || 1, min = b.r + body;
      if (d < min) { if (min - d > 0.6) s.touches++; s.x = b.x + (dx / d) * min; s.y = b.y + (dy / d) * min; }
    }
    s.x = Math.max(body, Math.min(w - body, s.x)); s.y = Math.max(body, Math.min(h - body, s.y));
    s.sense = SECTORS.map((c) => Math.min(...[-0.18, 0, 0.18].map((o) => free(s.a + c + o, reach, 0, list))) / reach);
    s.trail.push([s.x, s.y]); if (s.trail.length > 150) s.trail.shift();
  };
  return {
    s, step, all, body, reach,
    place(x: number, y: number) {
      const r = size * 0.62, d = Math.hypot(x - s.x, y - s.y), min = r + body + size * 0.35;
      if (d < min) { const a = d > 1 ? Math.atan2(y - s.y, x - s.x) : s.a; x = s.x + Math.cos(a) * min; y = s.y + Math.sin(a) * min; }
      s.mine.push({ x: Math.max(r, Math.min(w - r, x)), y: Math.max(r, Math.min(h - r, y)), r, mine: true, born: performance.now() });
      if (s.mine.length > 3) s.mine.shift();
    },
    clear() { s.mine = []; },
  };
}
