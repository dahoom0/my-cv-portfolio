import { useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import poster from '../assets/orb.webp';
import { chapters, profile } from '../data';
import { prefersReduced } from '../lib';
import { useLive, useReady, world } from '../world';
import type { Shape } from './scene';
import { Magnetic } from './ui';

const dot: Record<string, string> = { ai: '#a68cff', security: '#4d84ff', cloud: '#35e0ff' };

export default function Hero() {
  const live = useLive(), ready = useReady();
  const [picked, setPicked] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 800], [0, -110]), fade = useTransform(scrollY, [250, 700], [1, 0]);
  const active = chapters.find((c) => c.id === (over ?? picked));

  const show = (id: string | null) => world.preview(id as Shape | null);
  const rise = (delay: number) => ({ initial: { opacity: 0, y: 24 }, animate: ready ? { opacity: 1, y: 0 } : {}, transition: prefersReduced() ? { duration: 0 } : { duration: 0.8, delay } });

  return (
    <section data-scene="hero" className="relative flex min-h-svh flex-col overflow-hidden">
      {!live && <img src={poster} alt="" className="absolute top-14 left-1/2 w-[92vw] max-w-[560px] -translate-x-1/2 mix-blend-screen lg:top-1/2 lg:right-[2vw] lg:left-auto lg:w-[52vw] lg:max-w-[860px] lg:translate-x-0 lg:-translate-y-1/2" />}
      <div className="shade-b absolute inset-0 lg:hidden" />
      <div className="shade-l absolute inset-0 hidden lg:block" />
      <div className="absolute inset-x-0 bottom-0 hidden h-48 bg-gradient-to-t from-[#020409] to-transparent lg:block" />
      <motion.div style={{ y, opacity: fade }} className="wrap relative flex flex-1 flex-col justify-end pt-[44svh] pb-7 lg:justify-center lg:pt-28 lg:pb-6">
        <h1 className="text-[clamp(2.7rem,8.1vw,8.2rem)] leading-[.94] tracking-[-.035em]" aria-label={profile.name}>
          {profile.name.split(' ').map((w, i) => (
            <span key={w} className="-mb-[.12em] block overflow-hidden pb-[.16em]" aria-hidden>
              {[...w].map((c, j) => (
                <motion.span key={j} className="inline-block" initial={{ y: '115%' }} animate={ready ? { y: 0 } : {}} transition={{ duration: 0.95, delay: 0.25 + i * 0.12 + j * 0.028, ease: [0.16, 0.9, 0.2, 1] }}>{c}</motion.span>
              ))}
            </span>
          ))}
        </h1>
        <motion.div {...rise(0.9)}>
          <p className="mt-5 text-xl font-semibold text-sky md:text-[1.7rem]">{profile.role}</p>
          <p className="mt-3 max-w-[50ch] text-[#d3deF4] md:text-lg">{profile.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Magnetic href="#projects" className="btn btn-main">See my projects</Magnetic>
            <Magnetic href="#contact" className="btn btn-line bg-black/40">Contact me</Magnetic>
          </div>
        </motion.div>
      </motion.div>

      <motion.div {...rise(1.25)} className="wrap relative pb-5 md:pb-8">
        <div className="grid grid-cols-3 border-t border-[#2a3b63]" role="group" aria-label="Change what the 3D world shows">
          {chapters.map((c) => {
            const on = active?.id === c.id;
            return (
              <button key={c.id} aria-pressed={picked === c.id}
                onClick={() => { const next = picked === c.id ? null : c.id; setPicked(next); show(next); if (next) setTimeout(world.burst, 900); }}
                onPointerEnter={(e) => { if (e.pointerType === 'mouse') { setOver(c.id); show(c.id); } }}
                onPointerLeave={() => { setOver(null); show(picked); }}
                className="group relative min-h-16 pt-4 pr-2 text-left md:pr-6">
                <span className="absolute -top-px left-0 h-0.5 w-full origin-left transition-transform duration-500" style={{ background: dot[c.id], transform: `scaleX(${on ? 1 : 0})` }} />
                <span className={`block text-[15px] font-semibold transition-colors md:text-xl ${on ? 'text-white' : 'text-[#d3def4]'}`}>{c.name}</span>
                <span className="mt-0.5 hidden text-[15px] text-soft md:block">{c.short}</span>
              </button>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
