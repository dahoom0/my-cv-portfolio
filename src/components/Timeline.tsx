import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { timeline } from '../data';

export default function Timeline() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] });
  const grow = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  return (
    <ol ref={ref} className="relative mt-12 md:mt-16">
      <span className="absolute top-2 bottom-2 left-[7px] w-0.5 bg-line md:left-[calc(25%+7px)]" aria-hidden />
      <motion.span className="absolute top-2 bottom-2 left-[7px] w-0.5 origin-top bg-cyan md:left-[calc(25%+7px)]" style={{ scaleY: grow }} aria-hidden />
      {timeline.map((t) => (
        <li key={t.title} className="relative pb-12 pl-10 last:pb-0 md:grid md:grid-cols-[25%_1fr] md:pl-0">
          <motion.span className="absolute top-1.5 left-0 size-4 rounded-full border-2 bg-black md:left-1/4" aria-hidden
            initial={{ borderColor: '#34476f', backgroundColor: '#000000' }} whileInView={{ borderColor: '#35e0ff', backgroundColor: '#2b6bff' }} viewport={{ once: true, margin: '0px 0px -38% 0px' }} />
          <p className="text-soft md:pr-6">{t.period}</p>
          <div className="mt-1 md:mt-0 md:pl-12">
            <h3 className="text-xl md:text-2xl">{t.title}</h3>
            {t.place && <p className="mt-1.5 text-sky">{t.place}</p>}
            {t.points.map((p) => <p key={p} className="mt-2.5 max-w-[68ch] text-soft">{p}</p>)}
          </div>
        </li>
      ))}
    </ol>
  );
}
