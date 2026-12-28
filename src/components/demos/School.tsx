import { useCallback, useEffect, useRef, useState } from 'react';

/* A real comparison of the technique: scroll the small page and parts load as they come into view */
const PARTS = 8;
const shapes = ['h-28', 'h-20', 'h-32', 'h-24', 'h-28', 'h-20', 'h-32', 'h-24'];

export default function School() {
  const [lazy, setLazy] = useState(true);
  const [round, setRound] = useState(0);
  const [loaded, setLoaded] = useState<Set<number>>(new Set());
  const view = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = view.current!;
    const timers: number[] = [];
    root.scrollTop = 0;
    setLoaded(new Set());
    if (!lazy) { timers.push(window.setTimeout(() => setLoaded(new Set(shapes.keys())), 2600)); return () => timers.forEach(clearTimeout); }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const i = Number((e.target as HTMLElement).dataset.i);
      timers.push(window.setTimeout(() => setLoaded((s) => new Set(s).add(i)), 420));
    }), { root, threshold: 0.15 });
    root.querySelectorAll('[data-i]').forEach((el) => io.observe(el));
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, [lazy, round]);

  const pickMode = useCallback((l: boolean) => { setLazy(l); setRound((r) => r + 1); }, []);
  const n = loaded.size;
  return (
    <div className="grid gap-7 lg:grid-cols-[1fr_1.25fr] lg:gap-12">
      <div className="flex flex-col justify-center">
        <div className="inline-grid grid-cols-2 self-start rounded-xl bg-[#c9d8f5] p-1" role="group" aria-label="Loading method">
          {[true, false].map((l) => (
            <button key={String(l)} aria-pressed={lazy === l} onClick={() => pickMode(l)} className={`min-h-11 rounded-lg px-4 text-[15px] font-semibold transition-colors ${lazy === l ? 'bg-[#0b2f8f] text-white' : 'text-[#12305f] hover:bg-white/60'}`}>{l ? 'Lazy loading' : 'All at once'}</button>
          ))}
        </div>
        <p aria-live="polite" className="mt-6 text-3xl font-semibold md:text-5xl" style={{ fontStretch: '120%', letterSpacing: '-.02em' }}>{n} of {PARTS} parts loaded</p>
        <p className="mt-4 max-w-[44ch] text-[#2c4470]">
          {lazy ? 'Only what you can see gets loaded, so the first view appears right away. Scroll the small page to load the rest.' : n ? 'Everything arrived together, including parts you may never look at.' : 'Nothing shows until every part has arrived.'}
        </p>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#b4c7ea] bg-white shadow-[0_40px_80px_-40px_#0b2f8f88]">
        <div className="flex h-11 items-center gap-1.5 border-b border-[#d5e0f4] px-4" aria-hidden>{[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full bg-[#b4c7ea]" />)}</div>
        <div ref={view} tabIndex={0} role="region" aria-label="Sample page. Scroll to load more parts" className="h-80 overflow-y-auto overscroll-auto p-4 focus-visible:-outline-offset-4 md:h-96 md:p-6">
          <div className="grid grid-cols-6 gap-3 md:gap-4">
            {shapes.map((h, i) => {
              const on = loaded.has(i);
              return (
                <div key={i} data-i={i} className={`${h} overflow-hidden rounded-xl transition-all duration-500 ${i % 3 === 0 ? 'col-span-6' : 'col-span-3'} ${on ? 'bg-[#e3ecfd]' : 'shimmer'}`}>
                  {on && (
                    <div className="flex h-full gap-3 p-3.5">
                      <span className={`aspect-square h-full max-h-14 rounded-lg ${['bg-[#2b6bff]', 'bg-[#0b2f8f]', 'bg-[#20b8d8]'][i % 3]}`} />
                      <span className="grid flex-1 content-start gap-2 pt-1"><span className="h-2.5 w-3/4 rounded bg-[#8eabde]" /><span className="h-2.5 rounded bg-[#bfd0f0]" /><span className="h-2.5 w-1/2 rounded bg-[#bfd0f0]" /></span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
