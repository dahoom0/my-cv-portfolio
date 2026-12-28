import { useRef } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import cap from '../assets/cap.webp';
import thrower from '../assets/cap-throw.webp';
import graduate from '../assets/graduate.webp';
import { prefersReduced } from '../lib';
import { Magnetic } from './ui';

const ease = [0.2, 0.8, 0.2, 1] as const;

/** Orbit lines and nodes in the same style as the 3D world. */
function Orbits({ className }: { className: string }) {
  return (
    <svg viewBox="-200 -200 400 400" className={className} fill="none" aria-hidden>
      {[92, 134, 178].map((r, i) => (
        <g key={r} className="orbit" style={{ animationDuration: `${26 + i * 14}s`, animationDirection: i % 2 ? 'reverse' : 'normal' }}>
          <circle r={r} stroke="#fff" strokeOpacity={0.5 - i * 0.12} strokeWidth={1.4} strokeDasharray={i === 1 ? '2 9' : undefined} />
          <circle cx={r} r={5 - i * 0.6} fill="#fff" /><circle cx={-r * 0.5} cy={r * 0.866} r={3.4} fill="#35e0ff" />
        </g>
      ))}
    </svg>
  );
}

/** About portrait: steps out of a blue panel, with a little depth under the mouse. */
export function Portrait() {
  const mx = useSpring(useMotionValue(0), { stiffness: 120, damping: 18 }), my = useSpring(useMotionValue(0), { stiffness: 120, damping: 18 });
  const bx = useTransform(mx, (v) => v * -20), by = useTransform(my, (v) => v * -14), fx = useTransform(mx, (v) => v * 9);
  return (
    <motion.div className="relative mx-auto aspect-[4/5] w-full max-w-[520px] self-start md:col-span-5" initial="hide" whileInView="show" viewport={{ once: true, amount: 0.2 }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || prefersReduced()) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => { mx.set(0); my.set(0); }}>
      <motion.div className="blue-panel absolute inset-x-0 top-[15%] bottom-0 origin-bottom overflow-hidden rounded-2xl" variants={{ hide: { scaleY: 0 }, show: { scaleY: 1 } }} transition={{ duration: 0.6, ease }}>
        <motion.div style={{ x: bx, y: by }} className="absolute -top-[14%] left-1/2 w-[118%] -translate-x-1/2"><Orbits className="w-full" /></motion.div>
      </motion.div>
      <div className="absolute inset-0 overflow-hidden rounded-b-2xl">
        <motion.div className="absolute inset-0" variants={{ hide: { y: '30%', opacity: 0 }, show: { y: '0%', opacity: 1 } }} transition={{ duration: 0.7, delay: 0.15, ease }}>
          <motion.img src={graduate} style={{ x: fx }} width={800} height={1196} alt="Abdirahman Abdillahi in his graduation gown, holding his degree" className="rim absolute bottom-0 left-1/2 -ml-[41.4%] h-[99%] w-auto max-w-none" />
        </motion.div>
      </div>
    </motion.div>
  );
}

/** Graduation banner: the cap flies up from his hand as the page scrolls. */
export function Graduation() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: innerWidth < 768 ? ['start 92%', 'start 50%'] : ['start 85%', 'end 60%'] });
  const p = useSpring(scrollYProgress, { stiffness: 160, damping: 26 });
  const still = prefersReduced();
  const y = useTransform(p, [0, 1], ['125%', '-42%']), x = useTransform(p, [0, 1], ['60%', '0%']), rotate = useTransform(p, [0, 1], [70, -6]);
  return (
    <div ref={ref} className="wrap relative mt-72 md:mt-80">
      <div className="blue-panel relative rounded-3xl">
        <div className="absolute inset-0 overflow-hidden rounded-3xl"><Orbits className="absolute top-[24%] left-1/2 w-[540px] opacity-70 md:top-1/2 md:w-[900px] max-w-none -translate-x-1/2 -translate-y-1/2 md:left-[74%]" /></div>
        <div className="relative grid md:min-h-[470px] md:grid-cols-[1.25fr_1fr] md:items-center">
          <div className="relative order-2 p-7 pt-2 md:order-1 md:p-14">
            <h3 className="text-[clamp(2.2rem,4.8vw,4.3rem)] leading-none">Graduated and ready to work</h3>
            <p className="mt-5 max-w-[42ch] text-lg md:text-xl">Bachelor of Computer Science, Cybersecurity Specialization, from Albukhary International University.</p>
            <Magnetic href="#contact" className="btn mt-7 bg-white text-[#0b2f8f] hover:bg-[#020409] hover:text-white">Work with me</Magnetic>
          </div>
          <div className="relative order-1 h-[330px] md:order-2 md:h-full">
            <div className="cut-base absolute bottom-0 left-1/2 aspect-[730/1690] h-[520px] -translate-x-1/2 md:h-[660px]">
              <img src={thrower} width={560} height={1296} loading="lazy" alt="Abdirahman throwing his graduation cap in the air" className="rim size-full" />
              <motion.img src={cap} width={264} height={220} loading="lazy" alt="" className="rim absolute -top-[17%] -left-[2%] w-[46%]" style={still ? { rotate: -6 } : { x, y, rotate }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
