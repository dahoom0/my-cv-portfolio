import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import ai from '../assets/ai.webp';
import cloud from '../assets/cloud.webp';
import security from '../assets/security.webp';
import { chapters } from '../data';
import { prefersReduced } from '../lib';
import { useLive, world } from '../world';
import { Magnetic, Title } from './ui';

const stills = { ai, security, cloud };
const accent = { ai: '#a68cff', security: '#6f9bff', cloud: '#35e0ff' };

/**
 * One chapter. It pins to the screen on every device, so the 3D shape and its text are always seen together.
 * On narrow screens the shape sits in the space above the text (data-anchor), and the text fades
 * out before the next shape forms.
 */
function Chapter({ c }: { c: (typeof chapters)[number] }) {
  const live = useLive();
  const ref = useRef<HTMLElement>(null);
  const right = c.side === 'right';
  const enter = useScroll({ target: ref, offset: ['start end', 'start start'] }).scrollYProgress;
  const leave = useScroll({ target: ref, offset: ['end end', 'end start'] }).scrollYProgress;
  const fade = useTransform([enter, leave], ([a, b]: number[]) =>
    innerWidth >= 1024 || prefersReduced() ? 1 : Math.min(1, Math.max(0, (a - 0.5) / 0.38)) * Math.min(1, Math.max(0, 1 - b / 0.34)));

  return (
    <section ref={ref} id={c.id} data-scene={c.id} aria-label={c.name} className="relative min-h-[170svh] lg:min-h-[165vh]">
      <div className={`pointer-events-none absolute inset-0 hidden lg:block ${right ? 'shade-r' : 'shade-l'}`} />
      <div className="sticky top-0 flex min-h-svh flex-col overflow-hidden lg:h-svh lg:justify-center">
        <div data-anchor className="relative mt-[4.75rem] min-h-[27svh] flex-1 lg:hidden">
          {!live && <img src={stills[c.id]} alt="" loading="lazy" className="absolute inset-0 size-full object-contain mix-blend-screen" />}
        </div>
        {!live && <img src={stills[c.id]} alt="" loading="lazy" className={`absolute top-1/2 hidden h-[78svh] -translate-y-1/2 object-contain mix-blend-screen lg:block ${right ? 'left-[4vw]' : 'right-[4vw]'}`} />}
        <motion.div style={{ opacity: fade }} className="wrap relative pt-2 pb-6 md:pb-12 lg:py-0">
          <div className={`lg:w-[49%] ${right ? 'lg:ml-auto' : ''}`}>
            <p className="font-semibold md:text-xl" style={{ color: accent[c.id] }}>{c.name}</p>
            <Title className="mt-1.5 text-[clamp(1.85rem,8.4vw,2.6rem)] md:text-[3.4rem] lg:mt-3 lg:text-[clamp(2.35rem,5.2vw,4.8rem)]" drift={right ? 46 : -46}>{c.title}</Title>
            <p className="mt-3 max-w-[50ch] text-[15.5px] leading-[1.5] text-[#d3def4] md:text-xl md:leading-relaxed lg:mt-5">{c.text}</p>
            <ul className="mt-3 flex max-w-[36rem] flex-wrap gap-x-4 gap-y-0.5 text-[15.5px] font-semibold md:gap-x-5 md:gap-y-1.5 md:text-xl lg:mt-6">
              {c.tools.map((t, i) => (
                <motion.li key={t} initial={{ opacity: 0, x: right ? 26 : -26 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.15 + i * 0.05, duration: 0.5 }}>{t}</motion.li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 lg:mt-8">
              {live && <Magnetic onClick={world.burst} className="btn btn-line min-h-11 bg-black/50 px-4 text-[15px] md:min-h-13 md:px-5 md:text-[17px]">{c.action}</Magnetic>}
              <a href={`#${c.project[0]}`} className="flex min-h-11 items-center px-1 text-[15px] font-semibold underline decoration-2 underline-offset-8 hover:text-cyan md:px-2 md:text-[17px]" style={{ textDecorationColor: accent[c.id] }}>{c.project[1]}</a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default function Chapters() {
  return <div id="fields">{chapters.map((c) => <Chapter key={c.id} c={c} />)}</div>;
}
