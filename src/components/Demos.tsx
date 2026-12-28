import { useEffect, useRef, useState } from 'react';
import { Check, TriangleAlert } from 'lucide-react';
import { prefersReduced, useOnScreen } from '../lib';
import type { Demo } from '../data';

/* Scanner: flip a sample setting, see the finding change */
const CHECKS = [
  { cloud: 'AWS', name: 'S3 bucket access', bad: 'Public', good: 'Private', risk: 'Anyone can read the files' },
  { cloud: 'AWS', name: 'Security group port 22', bad: '0.0.0.0/0', good: 'Office only', risk: 'Open to the whole internet' },
  { cloud: 'Google Cloud', name: 'Virtual machine address', bad: 'Public IP', good: 'Internal', risk: 'Reachable from outside' },
  { cloud: 'Azure', name: 'Virtual machine address', bad: 'Public IP', good: 'Internal', risk: 'Reachable from outside' },
];
function Scanner() {
  const [bad, setBad] = useState([true, true, false, true]);
  const n = bad.filter(Boolean).length;
  return (
    <div className="p-5 md:p-7">
      <p aria-live="polite" className="text-2xl font-semibold" style={{ fontStretch: '118%' }}>
        {n ? `${n} high-risk ${n === 1 ? 'finding' : 'findings'}` : 'No high-risk findings'}
      </p>
      <ul className="mt-4">
        {CHECKS.map((c, i) => (
          <li key={i} className="flex items-center gap-3 border-t border-line py-3">
            {bad[i] ? <TriangleAlert className="size-5 shrink-0 text-[#ff7a8a]" aria-hidden /> : <Check className="size-5 shrink-0 text-cyan" aria-hidden />}
            <div className="min-w-0 flex-1 leading-snug">
              <p>{c.name} <span className="text-soft">({c.cloud})</span></p>
              <p className={`text-sm ${bad[i] ? 'text-[#ff9aa6]' : 'text-soft'}`}>{bad[i] ? c.risk : 'Passed'}</p>
            </div>
            <button role="switch" aria-checked={bad[i]} aria-label={`${c.cloud} ${c.name}: ${bad[i] ? c.bad : c.good}`}
              onClick={() => setBad(bad.map((b, j) => (j === i ? !b : b)))}
              className={`min-h-11 w-28 shrink-0 rounded-lg border text-sm transition-colors ${bad[i] ? 'border-[#a83a4a] text-[#ffb3bc]' : 'border-[#1d7f95] text-cyan'}`}>
              {bad[i] ? c.bad : c.good}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Box({ x, y, w, title, color }: { x: number; y: number; w: number; title: string; color: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={54} rx={10} fill="#000" stroke={color} strokeWidth={2} />
      <text x={x + w / 2} y={y + 33} textAnchor="middle" fill="#eef4ff" fontSize={18} fontWeight={600}>{title}</text>
    </g>
  );
}

/* Pipeline: market data -> n8n -> Gemini AI -> channels */
function Pipeline() {
  const paths = ['M200 60V108', 'M200 162V210', 'M200 264C200 300 70 290 70 326', 'M200 264V326', 'M200 264C200 300 330 290 330 326'];
  return (
    <svg viewBox="0 0 400 390" className="mx-auto block h-[390px] w-full max-w-[460px] p-3" role="img" aria-label="Market data goes to n8n, then Gemini AI, then out to several channels">
      {paths.map((d, i) => <path key={i} d={d} fill="none" stroke={i < 2 ? '#35e0ff' : '#a68cff'} strokeWidth={2.5} className="dash" />)}
      <Box x={110} y={8} w={180} title="Market data" color="#2b6bff" />
      <Box x={110} y={108} w={180} title="n8n" color="#35e0ff" />
      <Box x={110} y={210} w={180} title="Gemini AI" color="#a68cff" />
      {[8, 138, 268].map((x) => <Box key={x} x={x} y={326} w={124} title="Channel" color="#2b6bff" />)}
    </svg>
  );
}

/* School: lazy loading, one part at a time */
const PARTS = ['Page frame', 'First view', 'Images', 'Other pages'];
function School() {
  const [box, on] = useOnScreen<HTMLDivElement>();
  const [n, setN] = useState(4);
  useEffect(() => {
    if (!on || prefersReduced()) return;
    setN(0);
    const id = setInterval(() => setN((v) => (v >= 4 ? (clearInterval(id), 4) : v + 1)), 650);
    return () => clearInterval(id);
  }, [on]);
  return (
    <div ref={box} className="flex min-h-[340px] flex-col justify-center gap-6 p-6 md:p-9">
      <div className="flex items-center gap-3 text-center font-semibold">
        <span className="flex-1 rounded-lg border-2 border-cyan px-2 py-3">React</span>
        <svg className="h-3 w-12 shrink-0 md:w-20" aria-hidden><line x1="0" y1="6" x2="100%" y2="6" stroke="#35e0ff" strokeWidth="2.5" className="dash" /></svg>
        <span className="flex-1 rounded-lg border-2 border-blue px-2 py-3">Django REST</span>
      </div>
      <ul className="grid gap-3">
        {PARTS.map((p, i) => (
          <li key={p} className="grid grid-cols-[7rem_1fr] items-center gap-3">
            <span className={i < n ? '' : 'text-[#7484a6]'}>{p}</span>
            <span className="h-3 rounded-full bg-[#101a33]">
              <span className="block h-full origin-left rounded-full bg-blue transition-transform duration-500" style={{ transform: `scaleX(${i < n ? 1 : 0})` }} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* Robot: five distance sensors, steers toward the clearest direction */
const W = 560, H = 360, RAYS = [-0.9, -0.45, 0, 0.45, 0.9], REACH = 105;
function Robot() {
  const [box, on] = useOnScreen<HTMLDivElement>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const bot = useRef({ x: 60, y: 180, a: 0, trail: [] as [number, number][] });
  const finger = useRef({ x: -999, y: -999 });

  useEffect(() => {
    if (!on) return;
    const ctx = canvas.current!.getContext('2d')!;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.current!.width = W * ratio; canvas.current!.height = H * ratio;
    ctx.scale(ratio, ratio);
    const fixed = [[150, 90, 30], [250, 250, 38], [370, 110, 34], [470, 260, 28], [90, 285, 24]];

    const sense = (obs: number[][], angle: number) => {
      const b = bot.current;
      for (let d = 12; d < REACH; d += 5) {
        const x = b.x + Math.cos(angle) * d, y = b.y + Math.sin(angle) * d;
        if (x < 8 || y < 8 || x > W - 8 || y > H - 8 || obs.some((o) => Math.hypot(x - o[0], y - o[1]) < o[2] + 7)) return d;
      }
      return REACH;
    };
    const step = () => {
      const b = bot.current;
      const obs = [...fixed, [finger.current.x, finger.current.y, 26]];
      const seen = RAYS.map((r) => sense(obs, b.a + r));
      const left = seen[0] + seen[1], right = seen[3] + seen[4];
      const near = Math.min(seen[1], seen[2], seen[3]);
      if (near < REACH) b.a += (right >= left ? 1 : -1) * 0.11 * (1.25 - near / REACH);
      else b.a += Math.sin(performance.now() / 1400) * 0.008;
      const speed = near < 24 ? 0 : 0.6 + (near / REACH) * 1.3;
      if (!speed) b.a += (right >= left ? 1 : -1) * 0.06;
      b.x += Math.cos(b.a) * speed; b.y += Math.sin(b.a) * speed;
      b.trail.push([b.x, b.y]); if (b.trail.length > 170) b.trail.shift();
      return { obs, seen };
    };
    const draw = ({ obs, seen }: ReturnType<typeof step>) => {
      const b = bot.current;
      ctx.clearRect(0, 0, W, H);
      obs.forEach(([x, y, r], i) => {
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
        ctx.fillStyle = i === fixed.length ? '#a68cff' : '#14234a'; ctx.fill();
        ctx.strokeStyle = i === fixed.length ? '#dcd2ff' : '#2b6bff'; ctx.lineWidth = 2; ctx.stroke();
      });
      b.trail.forEach(([x, y], i) => { ctx.globalAlpha = (i / b.trail.length) * 0.7; ctx.fillStyle = '#2b6bff'; ctx.fillRect(x - 1.5, y - 1.5, 3, 3); });
      ctx.globalAlpha = 1;
      seen.forEach((d, i) => {
        const a = b.a + RAYS[i], hit = d < REACH;
        ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d);
        ctx.strokeStyle = hit ? '#ff7a8a' : '#35e0ff88'; ctx.lineWidth = 1.5; ctx.stroke();
      });
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
      ctx.fillStyle = '#35e0ff'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-9, 9); ctx.lineTo(-5, 0); ctx.lineTo(-9, -9); ctx.fill();
      ctx.restore();
    };
    if (prefersReduced()) { let s = step(); for (let i = 0; i < 200; i++) s = step(); draw(s); return; }
    let id = 0, last = 0;
    const loop = (t: number) => { if (t - last > 14) { last = t; draw(step()); } id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [on]);

  const point = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    finger.current = { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  return (
    <div ref={box}>
      <canvas ref={canvas} className="block aspect-[14/9] w-full touch-pan-y" onPointerMove={point} onPointerDown={point}
        onPointerLeave={() => { finger.current = { x: -999, y: -999 }; }} role="img" aria-label="A small robot steering around obstacles using five distance sensors" />
    </div>
  );
}

const demos: Record<Demo, () => React.JSX.Element> = { scanner: Scanner, pipeline: Pipeline, school: School, robot: Robot };
export default function DemoView({ kind }: { kind: Demo }) { const D = demos[kind]; return <D />; }
