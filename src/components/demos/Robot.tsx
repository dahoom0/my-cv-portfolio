import { useEffect, useRef, useState } from 'react';
import { prefersReduced, useOnScreen } from '../../lib';
import { SECTORS, createSim, type Block, type Map } from './robotSim';

const WIDE: Map = {
  w: 1240, h: 720, size: 82,
  blocks: [{ x: 330, y: 240, r: 58 }, { x: 560, y: 505, r: 66 }, { x: 800, y: 235, r: 62 }, { x: 985, y: 520, r: 54 }],
  goals: [[110, 560], [1130, 170], [1110, 625], [130, 130], [700, 370]],
};
const TALL: Map = {
  w: 420, h: 640, size: 54,
  blocks: [{ x: 125, y: 190, r: 38 }, { x: 300, y: 325, r: 42 }, { x: 120, y: 470, r: 36 }],
  goals: [[340, 575], [70, 60], [350, 110], [60, 330], [215, 590]],
};
const FLAT = 0.7; // the floor is seen at an angle, so depth is squashed
const CLEAR = '#35e0ff', WARN = '#ffb547', STOP = '#ff5d73';
const tone = (v: number) => (v > 0.72 ? CLEAR : v > 0.4 ? WARN : STOP);
const SIDE = ['on the left', 'on the left', 'ahead', 'on the right', 'on the right'];

export default function Robot() {
  const [box, on] = useOnScreen<HTMLDivElement>();
  const [map] = useState(() => (innerWidth < 768 ? TALL : WIDE));
  const [sim] = useState(() => createSim(map));
  const [status, setStatus] = useState({ text: 'Path clear, driving to the goal', color: CLEAR });
  const [count, setCount] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const lift = map.size * 0.7, H = map.h * FLAT + lift; // room for tall things at the back
  const repaint = useRef(() => {});

  useEffect(() => {
    if (!on) return;
    const cv = canvas.current!, ctx = cv.getContext('2d')!;
    const { w: W, size } = map, { s } = sim;
    const fit = () => {
      const k = Math.min(devicePixelRatio, 2) * (cv.clientWidth / W);
      cv.width = Math.round(W * k); cv.height = Math.round(H * k); ctx.setTransform(k, 0, 0, k, 0, 0);
    };
    const Y = (y: number, z = 0) => lift + y * FLAT - z;

    // The floor never changes, so it is drawn once
    const floor = document.createElement('canvas');
    const paintFloor = () => {
      floor.width = cv.width; floor.height = cv.height;
      const f = floor.getContext('2d')!; f.setTransform(ctx.getTransform());
      const g = f.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#04101f'); g.addColorStop(1, '#0a2447');
      f.fillStyle = g; f.fillRect(0, 0, W, H);
      f.strokeStyle = '#2b6bff'; f.lineWidth = 1; f.globalAlpha = 0.28;
      for (let x = 0; x <= W; x += size) { f.beginPath(); f.moveTo(x, Y(0)); f.lineTo(x, H); f.stroke(); }
      for (let y = 0; y <= map.h; y += size) { f.beginPath(); f.moveTo(0, Y(y)); f.lineTo(W, Y(y)); f.stroke(); }
    };
    const oval = (x: number, y: number, r: number, z = 0) => { ctx.beginPath(); ctx.ellipse(x, Y(y, z), r, r * FLAT, 0, 0, 7); };

    const pillar = (b: Block, now: number) => {
      const near = Math.hypot(b.x - s.x, b.y - s.y) - b.r < sim.reach * 0.62;
      const drop = b.born ? Math.max(0, 1 - (now - b.born) / 320) : 0;
      const tall = b.r * 0.95, z = drop * drop * size * 2;
      const [light, dark] = b.mine ? ['#b9a5ff', '#4b34a8'] : ['#5b95ff', '#123a93'];
      ctx.globalAlpha = 0.5 - drop * 0.3; ctx.fillStyle = '#000814'; oval(b.x + 9, b.y + 9, b.r * 1.08); ctx.fill(); ctx.globalAlpha = 1;
      if (near) { ctx.strokeStyle = STOP; ctx.lineWidth = 5; oval(b.x, b.y, b.r + 10 + Math.sin(now / 130) * 3); ctx.stroke(); }
      const g = ctx.createLinearGradient(b.x - b.r, 0, b.x + b.r, 0); g.addColorStop(0, light); g.addColorStop(0.45, dark); g.addColorStop(1, '#0a1e52');
      ctx.beginPath(); ctx.ellipse(b.x, Y(b.y, z), b.r, b.r * FLAT, 0, 0, Math.PI); ctx.lineTo(b.x - b.r, Y(b.y, z + tall)); ctx.ellipse(b.x, Y(b.y, z + tall), b.r, b.r * FLAT, 0, Math.PI, 0, true); ctx.closePath();
      ctx.fillStyle = g; ctx.fill();
      oval(b.x, b.y, b.r, z + tall); ctx.fillStyle = light; ctx.fill();
      oval(b.x, b.y, b.r * 0.66, z + tall); ctx.fillStyle = dark; ctx.fill();
    };

    const car = () => {
      const L = size * 0.56, B = size * 0.38, c = Math.cos(s.a), n = Math.sin(s.a);
      const at = (u: number, v: number, z: number): [number, number] => [s.x + c * u - n * v, Y(s.y + n * u + c * v, z)];
      const shape = (pts: [number, number][], z: number, fill: string) => { ctx.beginPath(); pts.forEach(([u, v]) => ctx.lineTo(...at(u, v, z))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
      const hull: [number, number][] = [[-L, -B * 0.8], [-L * 0.8, -B], [L * 0.62, -B], [L, -B * 0.5], [L, B * 0.5], [L * 0.62, B], [-L * 0.8, B], [-L, B * 0.8]];
      ctx.globalAlpha = 0.55; shape(hull.map(([u, v]) => [u * 1.12 + 4, v * 1.2 + 5]), 0, '#000814'); ctx.globalAlpha = 1;
      for (const u of [-L * 0.55, L * 0.5]) for (const v of [-B, B]) for (let z = 0; z <= size * 0.16; z += 2) shape([[u - L * 0.24, v - B * 0.2], [u + L * 0.24, v - B * 0.2], [u + L * 0.24, v + B * 0.2], [u - L * 0.24, v + B * 0.2]], z, z > size * 0.12 ? '#3c4f78' : '#141d33');
      const low = size * 0.1, high = size * 0.36;
      for (let z = low; z < high; z += 1.5) shape(hull, z, '#8fa9d6');
      shape(hull, high, '#ffffff');
      shape(hull.map(([u, v]) => [u * 0.52 - L * 0.12, v * 0.62]), high, '#2b6bff');
      for (const v of [-B * 0.5, B * 0.5]) { const [x, y] = at(L * 0.86, v, high * 0.72); ctx.beginPath(); ctx.arc(x, y, size * 0.075, 0, 7); ctx.fillStyle = '#fff3c4'; ctx.fill(); }
      const [mx, my] = at(-L * 0.12, 0, high + size * 0.2), [bx, by] = at(-L * 0.12, 0, high);
      ctx.strokeStyle = '#dbe8ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(mx, my); ctx.stroke();
      ctx.beginPath(); ctx.arc(mx, my, size * 0.1, 0, 7); ctx.fillStyle = tone(Math.min(...s.sense)); ctx.fill();
    };

    // Like a car's parking sensor: bands light up to the nearest thing, and change colour as it gets close
    const sensors = () => {
      ctx.save(); ctx.translate(s.x, Y(s.y)); ctx.scale(1, FLAT);
      SECTORS.forEach((dir, i) => {
        const v = s.sense[i], col = tone(v), a = s.a + dir;
        for (let k = 0; k < 5; k++) {
          const r0 = size * 0.78 + ((sim.reach - size * 0.78) * k) / 5, r1 = r0 + (sim.reach - size * 0.78) / 5 - 6;
          const lit = r0 / sim.reach < v;
          ctx.beginPath(); ctx.arc(0, 0, r1, a - 0.21, a + 0.21); ctx.arc(0, 0, r0, a + 0.21, a - 0.21, true); ctx.closePath();
          ctx.globalAlpha = lit ? (v > 0.72 ? 0.34 - k * 0.045 : 0.72 - k * 0.07) : 0.07; ctx.fillStyle = col; ctx.fill();
        }
      });
      ctx.restore(); ctx.globalAlpha = 1;
    };

    const goal = (now: number) => {
      const [x, y] = map.goals[s.goal], p = (now / 1300) % 1;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.globalAlpha = 1 - p; oval(x, y, size * (0.25 + p * 0.6)); ctx.stroke(); ctx.globalAlpha = 1;
      oval(x, y, size * 0.27); ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, Y(y)); ctx.lineTo(x, Y(y, size * 0.95)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, Y(y, size * 0.97)); ctx.lineTo(x + size * 0.52, Y(y, size * 0.78)); ctx.lineTo(x, Y(y, size * 0.58)); ctx.fillStyle = CLEAR; ctx.fill();
    };

    const draw = (now: number) => {
      ctx.globalAlpha = 1; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(floor, 0, 0); ctx.restore();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const [gx, gy] = map.goals[s.goal];
      ctx.setLineDash([4, 14]); ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = 0.5; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s.x, Y(s.y)); ctx.lineTo(gx, Y(gy)); ctx.stroke(); ctx.setLineDash([]);
      const t = s.trail; ctx.lineCap = 'butt'; ctx.strokeStyle = CLEAR; ctx.lineWidth = 7;
      for (let i = 4; i < t.length; i += 4) { ctx.globalAlpha = (i / t.length) * 0.85; ctx.beginPath(); ctx.moveTo(t[i - 4][0], Y(t[i - 4][1])); ctx.lineTo(t[i][0], Y(t[i][1])); ctx.stroke(); }
      ctx.globalAlpha = 1;
      sensors();
      // Far things first, so near ones cover them
      [...sim.all().map((b) => ({ y: b.y, go: () => pillar(b, now) })), { y: s.y, go: car }, { y: gy, go: () => goal(now) }].sort((a, b) => a.y - b.y).forEach((o) => o.go());
    };

    let id = 0, last = 0, told = 0, words = '';
    const tell = (now: number) => {
      const near = Math.min(...s.sense), i = s.sense.indexOf(near);
      const away = (i < 2 && s.turn > 0.12) || (i > 2 && s.turn < -0.12) || (i === 2 && Math.abs(s.turn) > 0.12);
      const act = away ? `steering ${s.turn > 0 ? 'right' : 'left'}` : near < 0.25 && i === 2 ? 'slowing down' : 'passing safely';
      const text = near > 0.72 ? 'Path clear, driving to the goal' : `Obstacle ${SIDE[i]}, ${act}`;
      if (text !== words && now - told > 380) { told = now; words = text; setStatus({ text, color: tone(near) }); }
    };
    const size0 = () => { fit(); paintFloor(); draw(performance.now()); };
    const ro = new ResizeObserver(size0); ro.observe(cv); size0();
    if (prefersReduced()) {
      const settle = () => { for (let i = 0; i < 130; i++) sim.step(1 / 60); draw(1e9); tell(1e9 + told + 1000); };
      repaint.current = settle; settle();
      return () => ro.disconnect();
    }
    const loop = (now: number) => {
      id = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      for (let k = 0, n = Math.max(1, Math.ceil(dt * 60)); k < n; k++) sim.step(dt / n);
      draw(now); tell(now);
    };
    last = performance.now(); id = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(id); ro.disconnect(); };
  }, [on, map, sim, H, lift]);

  const place = (x: number, y: number) => { sim.place(x, y); setCount(sim.s.mine.length); repaint.current(); };
  const press = (e: React.MouseEvent) => {
    const r = canvas.current!.getBoundingClientRect(), k = map.w / r.width;
    place((e.clientX - r.left) * k, ((e.clientY - r.top) * k - lift) / FLAT);
  };
  return (
    <div ref={box} className="edge">
      <div className="overflow-hidden bg-[#04101f]">
        <div className="flex min-h-20 flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-[#1c3a6b] px-5 py-4 md:px-7">
          <p className="flex min-h-12 items-center gap-3 leading-tight font-semibold md:min-h-0 md:text-2xl"><span className="size-4 shrink-0 rounded-full transition-colors" style={{ background: status.color }} aria-hidden />{status.text}</p>
          <div className="flex gap-2.5">
            <button className="btn btn-main min-h-11 text-[15px]" onClick={() => { const { x, y, a } = sim.s; place(x + Math.cos(a) * map.size * 2.6, y + Math.sin(a) * map.size * 2.6); }}>Block its path</button>
            <button className="btn btn-line min-h-11 text-[15px] disabled:opacity-40" disabled={!count} onClick={() => { sim.clear(); setCount(0); repaint.current(); }}>Clear</button>
          </div>
        </div>
        <canvas ref={canvas} data-grab onClick={press} className="block w-full cursor-crosshair touch-manipulation" style={{ aspectRatio: `${map.w} / ${H}` }}
          role="img" aria-label="A robot car driving to a flag. Coloured sensor bands show how close obstacles are, and it steers around them." />
        <ul className="flex flex-wrap gap-x-7 gap-y-2 border-t border-[#1c3a6b] px-5 py-4 text-[15px] md:px-7">
          {[[CLEAR, 'Clear'], [WARN, 'Getting close'], [STOP, 'Too close, turn away'], ['#a68cff', 'Your blocks']].map(([c, t]) => (
            <li key={t} className="flex items-center gap-2.5"><span className="size-3 rounded-full" style={{ background: c }} aria-hidden />{t}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
