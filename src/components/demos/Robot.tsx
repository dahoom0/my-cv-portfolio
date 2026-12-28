import { useEffect, useRef, useState } from 'react';
import { prefersReduced, useOnScreen } from '../../lib';

/* Five distance sensors. The robot steers toward the clearest direction. */
const RAYS = [-0.9, -0.45, 0, 0.45, 0.9], NAMES = ['Far left', 'Left', 'Ahead', 'Right', 'Far right'], REACH = 135;
const WIDE = { w: 1240, h: 560, obs: [[250, 130, 44], [430, 400, 58], [640, 170, 50], [800, 430, 42], [980, 210, 60], [1120, 440, 38], [110, 420, 36]] };
const TALL = { w: 420, h: 480, obs: [[110, 110, 32], [300, 170, 38], [130, 300, 36], [310, 390, 34]] };

export default function Robot() {
  const [box, on] = useOnScreen<HTMLDivElement>();
  const [map] = useState(() => (innerWidth < 768 ? TALL : WIDE));
  const canvas = useRef<HTMLCanvasElement>(null), bars = useRef<(HTMLSpanElement | null)[]>([]);
  const bot = useRef({ x: 60, y: map.h / 2, a: 0, trail: [] as [number, number][] });
  const hand = useRef({ x: -999, y: -999 });

  useEffect(() => {
    if (!on) return;
    const { w: W, h: H, obs: fixed } = map;
    const ctx = canvas.current!.getContext('2d')!, ratio = Math.min(devicePixelRatio, 1.5);
    canvas.current!.width = W * ratio; canvas.current!.height = H * ratio; ctx.scale(ratio, ratio);

    const sense = (obs: number[][], angle: number) => {
      const b = bot.current;
      for (let d = 14; d < REACH; d += 5) {
        const x = b.x + Math.cos(angle) * d, y = b.y + Math.sin(angle) * d;
        if (x < 10 || y < 10 || x > W - 10 || y > H - 10 || obs.some((o) => Math.hypot(x - o[0], y - o[1]) < o[2] + 10)) return d;
      }
      return REACH;
    };
    const step = () => {
      const b = bot.current, obs = [...fixed, [hand.current.x, hand.current.y, 32]];
      const seen = RAYS.map((r) => sense(obs, b.a + r));
      const turn = seen[3] + seen[4] >= seen[0] + seen[1] ? 1 : -1, near = Math.min(seen[1], seen[2], seen[3]);
      b.a += near < REACH ? turn * 0.1 * (1.25 - near / REACH) : Math.sin(performance.now() / 1400) * 0.008;
      const speed = near < 26 ? 0 : 0.8 + (near / REACH) * 1.9;
      if (!speed) b.a += turn * 0.06;
      b.x += Math.cos(b.a) * speed; b.y += Math.sin(b.a) * speed;
      b.trail.push([b.x, b.y]); if (b.trail.length > 260) b.trail.shift();
      return { obs, seen };
    };
    const draw = ({ obs, seen }: ReturnType<typeof step>) => {
      const b = bot.current;
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = '#0d3a48'; ctx.lineWidth = 1;
      for (const r of [REACH / 3, (REACH * 2) / 3, REACH]) { ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 7); ctx.stroke(); }
      obs.forEach(([x, y, r], i) => {
        const mine = i === fixed.length;
        for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x, y, r * (1 - k * 0.3), 0, 7); ctx.strokeStyle = mine ? '#c9bbff' : '#2f8ea8'; ctx.globalAlpha = 1 - k * 0.32; ctx.lineWidth = k ? 1 : 2; ctx.stroke(); }
        ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = mine ? '#a68cff' : '#35e0ff'; ctx.fill(); ctx.globalAlpha = 1;
      });
      ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.strokeStyle = '#35e0ff';
      for (let i = 1; i < b.trail.length; i++) { ctx.globalAlpha = (i / b.trail.length) * 0.6; ctx.beginPath(); ctx.moveTo(...b.trail[i - 1]); ctx.lineTo(...b.trail[i]); ctx.stroke(); }
      ctx.globalAlpha = 1;
      seen.forEach((d, i) => {
        const a = b.a + RAYS[i], hit = d < REACH, x = b.x + Math.cos(a) * d, y = b.y + Math.sin(a) * d;
        ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(x, y); ctx.strokeStyle = hit ? '#ff7a8a' : '#35e0ff66'; ctx.lineWidth = 1.6; ctx.stroke();
        if (hit) { ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fillStyle = '#ff7a8a'; ctx.fill(); }
        const bar = bars.current[i];
        if (bar) { bar.style.transform = `scaleX(${d / REACH})`; bar.style.background = hit ? '#ff7a8a' : '#35e0ff'; }
      });
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(19, 0); ctx.lineTo(-13, 13); ctx.lineTo(-7, 0); ctx.lineTo(-13, -13); ctx.fill(); ctx.restore();
    };
    if (prefersReduced()) { let s = step(); for (let i = 0; i < 260; i++) s = step(); draw(s); return; }
    let id = 0, last = 0;
    const loop = (t: number) => { if (t - last > 14) { last = t; draw(step()); } id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [on, map]);

  const point = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    hand.current = { x: ((e.clientX - r.left) / r.width) * map.w, y: ((e.clientY - r.top) / r.height) * map.h };
  };
  return (
    <div ref={box}>
      <canvas ref={canvas} data-grab className="block w-full touch-pan-y" style={{ aspectRatio: `${map.w} / ${map.h}` }} onPointerMove={point} onPointerDown={point}
        onPointerLeave={() => { hand.current = { x: -999, y: -999 }; }} role="img" aria-label="A small robot steering around obstacles using five distance sensors" />
      <div className="wrap grid gap-x-10 gap-y-4 py-6 md:grid-cols-[auto_1fr] md:items-center">
        <p className="font-semibold">Distance sensors</p>
        <ul className="grid grid-cols-5 gap-3 md:gap-6">
          {NAMES.map((n, i) => (
            <li key={n} className="text-sm text-soft md:text-[15px]">
              <span className="mb-2 block h-1.5 overflow-hidden rounded-full bg-[#0d2a36]"><span ref={(el) => { bars.current[i] = el; }} className="block h-full origin-left rounded-full bg-cyan" /></span>{n}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
