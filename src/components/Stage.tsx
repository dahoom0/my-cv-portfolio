import { useEffect, useRef } from 'react';
import { prefersReduced } from '../lib';
import { useLive, world } from '../world';
import type { Place } from './scene';

function canRun3D() {
  // Core counts aren't used: phones often report a low number even when they are fast.
  // Devices that turn out to be slow lower their own quality while running (see watch in scene.ts).
  const nav = navigator as Navigator & { deviceMemory?: number };
  return !prefersReduced() && (nav.deviceMemory ?? 8) > 1;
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
    let gone = false, raf = 0, play = 0, lift = 0, last = 0, lastMove = performance.now(), stop = () => {};

    import('./scene').then(({ createScene }) => {
      if (gone) return;
      const phone = innerWidth < 768 || !matchMedia('(hover: hover)').matches;
      const t0 = performance.now(), w = createScene(el, phone);
      if (import.meta.env.MODE === 'test') console.info('scene built in', Math.round(performance.now() - t0));
      world.attach(w); clearTimeout(giveUp); endLoader();

      // Each section can hold a [data-anchor] box: on narrow screens its shape stays inside that box
      let anchor: Element | null = null;
      w.follow(() => {
        if (!anchor) return null;
        const r = anchor.getBoundingClientRect();
        return { middle: r.top + r.height / 2, height: r.height };
      });
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        const place = (e.target as HTMLElement).dataset.scene as Place;
        w.go(place); anchor = e.target.querySelector('[data-anchor]');
        // No hover on touch screens, so each chapter plays its effect by itself
        clearTimeout(play);
        if (phone && (place === 'ai' || place === 'security' || place === 'cloud')) play = window.setTimeout(() => w.burst(), 750);
      }), { rootMargin: innerWidth < innerHeight ? '-58% 0px -40% 0px' : '-48% 0px -48% 0px' });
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
      // A touch pushes the particles away and turns the shape toward the finger
      const touch = (e: PointerEvent) => {
        if (e.pointerType === 'mouse') return;
        lastMove = performance.now(); clearTimeout(lift);
        w.pointer((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, true);
        lift = window.setTimeout(leave, 900);
      };
      const size = new ResizeObserver(() => w.resize());
      const lost = (e: Event) => { e.preventDefault(); stop(); world.attach(null); };
      const tick = (now: number) => {
        raf = requestAnimationFrame(tick);
        if (hidden) { last = now; return; }
        const ms = now - last, idle = now - lastMove;
        // Save battery: phones drop to 30 frames a second when nothing changes, then 15
        const gap = w.busy() || idle < 12000 ? 0 : phone ? (idle > 40000 ? 48 : 31) : idle > 30000 ? 31 : 0;
        if (ms < gap) return;
        last = now;
        if (ms < 200 && !gap) w.watch(ms);
        w.render(Math.min(ms / 1000, 0.05));
      };
      const wake = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
      scroll(); size.observe(el); el.addEventListener('webglcontextlost', lost);
      addEventListener('scroll', scroll, { passive: true }); addEventListener('pointermove', move, { passive: true });
      addEventListener('pointerdown', touch, { passive: true }); addEventListener('pointermove', touch, { passive: true });
      document.documentElement.addEventListener('pointerleave', leave); document.addEventListener('visibilitychange', wake);
      if (import.meta.env.MODE === 'test') Object.assign(window, { __w: w }); else wake();
      stop = () => {
        cancelAnimationFrame(raf); io.disconnect(); size.disconnect(); el.removeEventListener('webglcontextlost', lost);
        removeEventListener('scroll', scroll); removeEventListener('pointermove', move); removeEventListener('pointerdown', touch); removeEventListener('pointermove', touch);
        clearTimeout(play); clearTimeout(lift);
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
