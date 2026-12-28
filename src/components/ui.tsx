import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { prefersReduced } from '../lib';

const spring = { stiffness: 220, damping: 18, mass: 0.6 };

/** A link or button that leans toward the pointer. */
export function Magnetic({ href, className, children, onClick }: { href?: string; className: string; children: React.ReactNode; onClick?: () => void }) {
  const x = useSpring(useMotionValue(0), spring), y = useSpring(useMotionValue(0), spring);
  const props = {
    className, onClick, style: { x, y },
    onPointerMove: (e: React.PointerEvent) => {
      if (e.pointerType !== 'mouse' || prefersReduced()) return;
      const r = e.currentTarget.getBoundingClientRect();
      x.set((e.clientX - r.left - r.width / 2) * 0.28); y.set((e.clientY - r.top - r.height / 2) * 0.4);
    },
    onPointerLeave: () => { x.set(0); y.set(0); },
  };
  return href ? <motion.a href={href} {...props}>{children}</motion.a> : <motion.button type="button" {...props}>{children}</motion.button>;
}

/** Heading whose words rise into place once. With drift, it also slides sideways as you scroll. */
export function Title({ children, className = '', drift = 0 }: { children: string; className?: string; drift?: number }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0, 1], [drift, -drift]);
  return (
    <motion.h2 ref={ref} className={className} style={{ x: prefersReduced() || !drift || innerWidth < 1024 ? 0 : x }}>
      {children.split(' ').map((w, i) => (
        <span key={i}>
          <span className="-mb-[.16em] inline-block overflow-hidden pb-[.16em] align-top">
            <motion.span className="inline-block" initial={{ y: '112%' }} whileInView={{ y: 0 }} viewport={{ once: true }}
              transition={{ duration: 0.75, delay: i * 0.055, ease: [0.2, 0.8, 0.2, 1] }}>{w}</motion.span>
          </span>{' '}
        </span>
      ))}
    </motion.h2>
  );
}

/** Desktop only: a light ring that trails the pointer and opens over anything clickable. */
export function Cursor() {
  const x = useSpring(useMotionValue(-100), { stiffness: 420, damping: 34 }), y = useSpring(useMotionValue(-100), { stiffness: 420, damping: 34 });
  const [on, setOn] = useState(false);
  const [over, setOver] = useState(false);
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || prefersReduced()) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX); y.set(e.clientY); setOn(true);
      setOver(!!(e.target as Element).closest?.('a, button, input, [data-grab]'));
    };
    const out = () => setOn(false);
    addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', out);
    return () => { removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', out); };
  }, [x, y]);
  return (
    <motion.div aria-hidden className="pointer-events-none fixed top-0 left-0 z-[70]" style={{ x, y, opacity: on ? 1 : 0 }}>
      <div className={`-translate-1/2 rounded-full border transition-[width,height,border-color,background-color] duration-300 ${over ? 'size-13 border-cyan bg-cyan/10' : 'size-7 border-sky/70'}`} />
    </motion.div>
  );
}
