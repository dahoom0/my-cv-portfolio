import { motion } from 'motion/react';
import ai from '../assets/ai.webp';
import cloud from '../assets/cloud.webp';
import security from '../assets/security.webp';
import { chapters } from '../data';
import { useLive, world } from '../world';
import { Magnetic, Title } from './ui';

const stills = { ai, security, cloud };
const accent = { ai: '#a68cff', security: '#6f9bff', cloud: '#35e0ff' };

/** Three full-height chapters. The 3D world takes a new shape beside each one. */
export default function Chapters() {
  const live = useLive();
  return (
    <div id="fields">
      {chapters.map((c) => {
        const right = c.side === 'right';
        return (
          <section key={c.id} id={c.id} data-scene={c.id} aria-label={c.name} className="relative lg:min-h-[165vh]">
            <div className={`pointer-events-none absolute inset-0 hidden lg:block ${right ? 'shade-r' : 'shade-l'}`} />
            <div className="top-0 flex min-h-svh flex-col justify-end overflow-hidden lg:sticky lg:h-svh lg:justify-center">
              {!live && <img src={stills[c.id]} alt="" loading="lazy" className={`absolute top-14 left-1/2 h-[50svh] -translate-x-1/2 object-contain mix-blend-screen lg:top-1/2 lg:h-[78svh] lg:translate-x-0 lg:-translate-y-1/2 ${right ? 'lg:left-[4vw]' : 'lg:right-[4vw] lg:left-auto'}`} />}
              <div className="absolute inset-x-0 top-[44svh] bottom-0 bg-gradient-to-b from-transparent via-[#020409e6] via-[22%] to-[#020409e6] lg:hidden" />
              <div className="wrap relative pt-[60svh] pb-16 lg:py-0">
                <div className={`lg:w-[49%] ${right ? 'lg:ml-auto' : ''}`}>
                  <p className="text-lg font-semibold md:text-xl" style={{ color: accent[c.id] }}>{c.name}</p>
                  <Title className="mt-3 text-[clamp(2.35rem,5.2vw,4.8rem)]" drift={right ? 46 : -46}>{c.title}</Title>
                  <p className="mt-5 max-w-[50ch] text-[#d3def4] md:text-xl md:leading-relaxed">{c.text}</p>
                  <ul className="mt-6 flex max-w-[36rem] flex-wrap gap-x-5 gap-y-1.5 text-lg font-semibold md:text-xl">
                    {c.tools.map((t, i) => (
                      <motion.li key={t} initial={{ opacity: 0, x: right ? 26 : -26 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.15 + i * 0.05, duration: 0.5 }}>{t}</motion.li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    {live && <Magnetic onClick={world.burst} className="btn btn-line bg-black/50">{c.action}</Magnetic>}
                    <a href={`#${c.project[0]}`} className="flex min-h-11 items-center px-2 font-semibold underline decoration-2 underline-offset-8 hover:text-cyan" style={{ textDecorationColor: accent[c.id] }}>{c.project[1]}</a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
