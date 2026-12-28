import { useEffect, useRef, useState } from 'react';
import poster from '../assets/orb.webp';
import { prefersReduced, useOnScreen } from '../lib';
import type { Focus } from './orbScene';

type Scene = ReturnType<typeof import('./orbScene').createOrb>;

function canRun3D() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return !prefersReduced() && !nav.connection?.saveData && (nav.deviceMemory ?? 8) > 2 && (nav.hardwareConcurrency ?? 8) > 2;
}

/** The 3D orb. A still picture of it shows first, and stays on low-powered devices or with reduced motion. */
export default function Orb({ focus }: { focus: Focus }) {
  const [box, onScreen] = useOnScreen<HTMLDivElement>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!canRun3D()) return;
    const el = canvas.current!;
    let gone = false;
    const lost = () => setLive(false);
    const size = new ResizeObserver(() => scene.current?.resize());
    import('./orbScene')
      .then(({ createOrb }) => {
        if (gone) return;
        scene.current = createOrb(el, innerWidth < 768 ? 900 : 2600);
        size.observe(el);
        el.addEventListener('webglcontextlost', lost);
        setLive(true);
      })
      .catch(() => setLive(false)); // no WebGL: the picture stays
    return () => {
      gone = true; size.disconnect(); el.removeEventListener('webglcontextlost', lost);
      scene.current?.dispose(); scene.current = null;
    };
  }, []);

  useEffect(() => scene.current?.focus(focus), [focus, live]);

  useEffect(() => {
    if (!live || !onScreen) return;
    let id = 0;
    const tick = (ms: number) => { scene.current?.render(ms / 1000); id = requestAnimationFrame(tick); };
    id = requestAnimationFrame(tick);
    const move = (e: PointerEvent) => {
      const r = canvas.current!.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2;
      const c = (v: number) => Math.max(-1.4, Math.min(1.4, v));
      scene.current?.pointer(c(x), c(y), Math.abs(x) < 1 && Math.abs(y) < 1);
    };
    addEventListener('pointermove', move, { passive: true });
    return () => { cancelAnimationFrame(id); removeEventListener('pointermove', move); };
  }, [live, onScreen]);

  return (
    <div ref={box} className="absolute inset-0" role="img" aria-label="A glowing network of connected points in three regions: security, AI and cloud">
      <img src={poster} alt="" className={`absolute inset-0 size-full object-contain mix-blend-screen transition-opacity duration-700 ${live ? 'opacity-0' : ''}`} />
      <canvas ref={canvas} className={`absolute inset-0 size-full mix-blend-screen transition-opacity duration-700 ${live ? '' : 'opacity-0'}`} />
    </div>
  );
}
