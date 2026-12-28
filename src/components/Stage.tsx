import { useEffect, useRef } from 'react';
import { prefersReduced } from '../lib';
import { useLive, world } from '../world';
import type { Place } from './scene';

function canRun3D() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return !prefersReduced() && !nav.connection?.saveData && (nav.deviceMemory ?? 8) > 2 && (nav.hardwareConcurrency ?? 8) > 2;
}
function endLoader() {
  const el = document.getElementById('loader');
  world.markReady();
  if (!el) return;
  el.classList.add('done');
  setTimeout(() => el.remove(), 400);
}

/** The fixed 3D world behind the page. Sections choose its shape with data-scene. */
export default function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useLive();

  useEffect(() => {
    const el = canvas.current!;
    const giveUp = setTimeout(endLoader, 900); // the page never waits long for 3D; it fades in when ready
    if (!canRun3D()) { clearTimeout(giveUp); endLoader(); return () => clearTimeout(giveUp); }
    let gone = false, raf = 0, last = 0, lastMove = performance.now(), stop = () => {};

    import('./scene').then(({ createScene }) => {
      if (gone) return;
      const phone = innerWidth < 768 || !matchMedia('(hover: hover)').matches;
      const t0 = performance.now(), w = createScene(el, phone);
      if (import.meta.env.MODE === 'test') console.info('scene built in', Math.round(performance.now() - t0));
      world.attach(w); clearTimeout(giveUp); endLoader();

      const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && w.go((e.target as HTMLElement).dataset.scene as Place)), { rootMargin: '-48% 0px -48% 0px' });
      document.querySelectorAll('[data-scene]').forEach((s) => io.observe(s));
      // Solid sections hide the 3D world completely, so it rests while they fill the screen
      const covers = [...document.querySelectorAll('[data-cover]')];
      let hidden = false;
      const scroll = () => {
        lastMove = performance.now(); w.scrollTo(scrollY / innerHeight);
        hidden = covers.some((c) => { const r = c.getBoundingClientRect(); return r.top <= 0 && r.bottom >= innerHeight; });
      };
      const move = (e: PointerEvent) => {
        lastMove = performance.now();
        if (e.pointerType === 'mouse') w.pointer((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, true);
      };
      const leave = () => w.pointer(0, 0, false);
      const size = new ResizeObserver(() => w.resize());
      const lost = (e: Event) => { e.preventDefault(); stop(); world.attach(null); };
      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        if (hidden) { last = now; return; }
        const ms = now - last, idle = now - lastMove;
        // Save battery: phones drop to 30 frames a second when nothing changes, then 15
        const gap = w.busy() || idle < 900 ? 0 : phone ? (idle > 15000 ? 64 : 31) : idle > 30000 ? 31 : 0;
        if (ms < gap) return;
        last = now;
        if (ms < 200 && !gap) w.watch(ms);
        w.render(Math.min(ms / 1000, 0.05));
      };
      const wake = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
      scroll(); size.observe(el); el.addEventListener('webglcontextlost', lost);
      addEventListener('scroll', scroll, { passive: true }); addEventListener('pointermove', move, { passive: true });
      document.documentElement.addEventListener('pointerleave', leave); document.addEventListener('visibilitychange', wake);
      if (import.meta.env.MODE === 'test') Object.assign(window, { __w: w }); else wake();
      stop = () => {
        cancelAnimationFrame(raf); io.disconnect(); size.disconnect(); el.removeEventListener('webglcontextlost', lost);
        removeEventListener('scroll', scroll); removeEventListener('pointermove', move);
        document.documentElement.removeEventListener('pointerleave', leave); document.removeEventListener('visibilitychange', wake);
      };
    }).catch(() => { clearTimeout(giveUp); endLoader(); }); // no WebGL: the still pictures stay

    return () => { gone = true; clearTimeout(giveUp); stop(); world.current?.dispose(); world.attach(null); };
  }, []);

  return (
    <div className="fixed inset-0 -z-10 h-lvh" aria-hidden>
      {!live && <div className="grid-bg" />}
      <canvas ref={canvas} className={`size-full transition-opacity duration-1000 ${live ? '' : 'opacity-0'}`} />
    </div>
  );
}
