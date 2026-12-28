import { useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { projects, type Project } from '../data';
import { prefersReduced } from '../lib';
import DemoView from './Demos';

function Tilt({ children }: { children: React.ReactNode }) {
  const rx = useSpring(useMotionValue(0), { stiffness: 160, damping: 20 });
  const ry = useSpring(useMotionValue(0), { stiffness: 160, damping: 20 });
  return (
    <motion.div className="edge" style={{ rotateX: rx, rotateY: ry, transformPerspective: 1100 }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || prefersReduced()) return;
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 5);
        rx.set((0.5 - (e.clientY - r.top) / r.height) * 5);
      }}
      onPointerLeave={() => { rx.set(0); ry.set(0); }}>
      <div className="overflow-hidden bg-panel">{children}</div>
    </motion.div>
  );
}

function Row({ p, flip, lead }: { p: Project; flip: boolean; lead: boolean }) {
  const [open, setOpen] = useState(lead);
  return (
    <motion.article className="grid items-center gap-7 lg:grid-cols-12 lg:gap-14"
      initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-12% 0px' }} transition={{ duration: 0.6, ease: 'easeOut' }}>
      <div className={`lg:col-span-7 ${flip ? 'lg:order-2' : ''}`}>
        <Tilt><DemoView kind={p.demo} /></Tilt>
        <p className="mt-3 text-sm text-soft">{p.demoNote}</p>
      </div>
      <div className="lg:col-span-5">
        <h3 className={lead ? 'text-3xl md:text-[2.4rem]' : 'text-2xl md:text-3xl'}>{p.title}</h3>
        <p className="mt-3 text-soft">{p.period}</p>
        <p className="mt-4 text-lg">{p.summary}</p>
        <p className="mt-4 text-sky">{p.tools.join(', ')}</p>
        <button aria-expanded={open} aria-controls={`more-${p.id}`} onClick={() => setOpen(!open)} className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold hover:text-cyan">
          {open ? 'Hide technical details' : 'Show technical details'}
          <ChevronDown className={`size-5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.ul id={`more-${p.id}`} className="overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
              {p.points.map((t) => <li key={t} className="mt-3 border-l-2 border-blue pl-4 text-soft">{t}</li>)}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}

export default function Projects() {
  return (
    <div className="mt-12 grid gap-20 md:mt-16 md:gap-28">
      {projects.map((p, i) => <Row key={p.id} p={p} flip={i % 2 === 1} lead={i === 0} />)}
    </div>
  );
}
