import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { ChevronDown, ExternalLink, Github } from 'lucide-react';
import { profile, projects, type Project } from '../data';
import { prefersReduced } from '../lib';
import Pipeline from './demos/Pipeline';
import Robot from './demos/Robot';
import Scanner from './demos/Scanner';
import School from './demos/School';
import { Magnetic, Title } from './ui';

const get = (id: string) => projects.find((p) => p.id === id)!;

/** Panel that grows into place as it scrolls in, and tilts slightly under the mouse. */
function Panel({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 100%', 'start 45%'] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const rx = useSpring(useMotionValue(0), { stiffness: 140, damping: 20 }), ry = useSpring(useMotionValue(0), { stiffness: 140, damping: 20 });
  return (
    <motion.div ref={ref} style={{ scale: prefersReduced() ? 1 : scale, rotateX: rx, rotateY: ry, transformPerspective: 1600 }} className="edge"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || prefersReduced()) return;
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 2.4); rx.set((0.5 - (e.clientY - r.top) / r.height) * 2.4);
      }}
      onPointerLeave={() => { rx.set(0); ry.set(0); }}>
      <div className="overflow-hidden bg-panel">{children}</div>
    </motion.div>
  );
}

function Tools({ list, tone }: { list: string[]; tone: string }) {
  return <ul className="mt-6 flex flex-wrap gap-2.5">{list.map((t) => <li key={t} className="rounded-lg px-3.5 py-1.5 text-[15px] font-semibold" style={{ background: `${tone}24`, color: tone, boxShadow: `inset 0 0 0 1px ${tone}66` }}>{t}</li>)}</ul>;
}

/** Expandable case study, plus code and demo links when data.ts has them. */
function Study({ p, light, start = false }: { p: Project; light?: boolean; start?: boolean }) {
  const [open, setOpen] = useState(start);
  const soft = light ? 'text-[#2c4470]' : 'text-[#c0cde8]';
  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
        <button aria-expanded={open} aria-controls={`more-${p.id}`} onClick={() => setOpen(!open)} className="inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-2 underline-offset-8">
          {open ? 'Hide the case study' : 'Read the case study'}<ChevronDown className={`size-5 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden />
        </button>
        {p.repo && <a href={p.repo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-semibold"><Github className="size-5" aria-hidden />Code on GitHub</a>}
        {p.live && <a href={p.live} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-semibold"><ExternalLink className="size-5" aria-hidden />Live demo</a>}
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul id={`more-${p.id}`} className="grid gap-x-10 overflow-hidden md:grid-cols-2" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}>
            {p.points.map((t) => <li key={t} className={`max-w-[58ch] pt-4 ${soft}`}>{t}</li>)}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
const Note = ({ p, light }: { p: Project; light?: boolean }) => <p className={`mt-4 text-sm ${light ? 'text-[#3d5683]' : 'text-soft'}`}>{p.demoNote}</p>;
const big = 'text-[clamp(2rem,4.7vw,4.1rem)]';

export default function Projects() {
  const [scanner, crypto, bmc, iot] = ['scanner', 'crypto', 'bmc', 'iot'].map(get);
  return (
    <section id="projects" data-scene="projects" className="relative">
      <div className="wrap pt-28 md:pt-44">
        <Title drift={-60} className="text-[clamp(2.8rem,9vw,8.6rem)]">Built, not just studied</Title>
      </div>

      {/* 1. Security console: full-width product screen */}
      <article id="scanner" className="wrap pt-16 md:pt-28">
        <div className="grid gap-x-14 lg:grid-cols-[1.5fr_1fr] lg:items-end">
          <h3 className={big}>{scanner.title}</h3>
          <div className="mt-4"><p className="text-soft">{scanner.period}</p><p className="mt-2 text-xl">{scanner.summary}</p></div>
        </div>
        <Tools list={scanner.tools} tone="#7fa6ff" />
        <div className="mt-9"><Panel><Scanner /></Panel></div>
        <Note p={scanner} /><Study p={scanner} start />
      </article>

      {/* 2. Violet node editor: the flow runs edge to edge */}
      <article id="crypto" className="mt-28 bg-[#0a0720] pt-16 pb-14 md:mt-44 md:pt-24 md:pb-20">
        <div className="wrap">
          <p className="text-[#b9aee6]">{crypto.period}</p>
          <h3 className={`mt-3 max-w-[17ch] ${big}`}>{crypto.title}</h3>
          <p className="mt-5 max-w-[54ch] text-xl text-[#ddd6f8]">{crypto.summary}</p>
          <Tools list={crypto.tools} tone="#bba8ff" />
        </div>
        <div className="mx-auto mt-8 max-w-[1440px]"><Pipeline /></div>
        <div className="wrap"><Note p={crypto} /><Study p={crypto} /></div>
      </article>

      {/* 3. The one daylight section */}
      <article id="bmc" className="bg-[#e6eefc] py-16 text-[#071a45] md:py-28">
        <div className="wrap">
          <div className="grid gap-x-14 lg:grid-cols-[1.35fr_1fr] lg:items-end">
            <h3 className={big}>{bmc.title}</h3>
            <div className="mt-4"><p className="text-[#3d5683]">{bmc.period}</p><p className="mt-2 text-xl">{bmc.summary}</p></div>
          </div>
          <Tools list={bmc.tools} tone="#0b3fb8" />
          <div className="mt-10 md:mt-14"><School /></div>
          <Note p={bmc} light /><Study p={bmc} light />
        </div>
      </article>

      {/* 4. Instrument view: the simulation fills the screen */}
      <article id="iot" className="bg-[#010a0e] pb-16 md:pb-24">
        <div className="wrap pt-16 md:pt-28">
          <h3 className="text-[clamp(2.4rem,7.4vw,6.8rem)] leading-[.96]">{iot.title}</h3>
          <div className="mt-5 grid gap-x-14 md:grid-cols-[1.4fr_1fr] md:items-end">
            <div><p className="text-soft">{iot.period}</p><p className="mt-2 max-w-[52ch] text-xl">{iot.summary}</p><Tools list={iot.tools} tone="#35e0ff" /></div>
            <p className="mt-6 text-lg font-semibold text-cyan md:text-right">Move your pointer or finger over it to block the robot’s path.</p>
          </div>
        </div>
        <div className="mt-8 border-y border-[#12404f] bg-[#02141b]"><Robot /></div>
        <div className="wrap"><Note p={iot} /><Study p={iot} /></div>
      </article>

      <div className="wrap flex flex-wrap items-center justify-between gap-6 py-16 md:py-24">
        <p className="text-2xl font-semibold md:text-4xl" style={{ fontStretch: '118%' }}>More of my code is on GitHub.</p>
        <Magnetic href={profile.github} className="btn btn-line bg-black/50"><Github className="size-5" aria-hidden />Visit dahoom0</Magnetic>
      </div>
    </section>
  );
}
