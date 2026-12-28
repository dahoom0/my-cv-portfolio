import { Fragment, useEffect, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { Github, Linkedin, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import photo from './assets/abdirahman.webp';
import { facts, profile } from './data';
import Nav from './components/Nav';
import Orb from './components/Orb';
import type { Focus } from './components/orbScene';
import Projects from './components/Projects';
import SkillMap from './components/SkillMap';
import Terminal from './components/Terminal';
import Timeline from './components/Timeline';

const regions: { id: Focus; label: string; color: string }[] = [
  { id: 0, label: 'Security', color: '#2b6bff' }, { id: 1, label: 'AI agents', color: '#a68cff' }, { id: 2, label: 'Cloud', color: '#35e0ff' },
];

/** Heading that slides up from behind its own baseline, once. */
function Title({ children }: { children: string }) {
  return (
    <h2 className="overflow-hidden pb-1.5">
      <motion.span className="block" initial={{ y: '105%' }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}>{children}</motion.span>
    </h2>
  );
}

function Hero() {
  const [picked, setPicked] = useState<Focus>(-1);
  const [over, setOver] = useState<Focus>(-1);
  return (
    <section className="relative overflow-hidden pt-24 lg:pt-0">
      <div className="wrap grid items-center lg:min-h-[min(100svh,900px)] lg:grid-cols-12">
        <div className="relative z-10 lg:col-span-6">
          <h1 className="text-[clamp(2.6rem,6.2vw,5.1rem)]">
            {profile.name.split(' ').map((w, i) => (
              <span key={w} className="block overflow-hidden pb-1">
                <motion.span className="block" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ duration: 0.8, delay: 0.1 + i * 0.1, ease: [0.2, 0.8, 0.2, 1] }}>{w}</motion.span>
              </span>
            ))}
          </h1>
          <p className="mt-4 text-xl font-semibold text-sky md:text-2xl">{profile.role}</p>
          <p className="mt-4 max-w-[52ch] text-lg text-[#c6d3ec]">{profile.intro}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#projects" className="btn btn-main">See my projects</a>
            <a href="#contact" className="btn btn-line">Contact me</a>
          </div>
        </div>
        <div className="relative lg:col-span-6">
          <div className="relative mx-auto aspect-square w-full max-w-[520px] lg:-mr-24 lg:max-w-none">
            <div className="absolute -inset-[6%] [mask-image:radial-gradient(closest-side,#000_35%,transparent)] bg-[radial-gradient(circle_at_34%_38%,#2b6bff66,transparent_50%),radial-gradient(circle_at_68%_38%,#a68cff4d,transparent_45%),radial-gradient(circle_at_50%_72%,#35e0ff4d,transparent_45%)]" aria-hidden />
            <Orb focus={over !== -1 ? over : picked} />
          </div>
          <div className="relative -mt-4 flex flex-wrap justify-center gap-2 pb-10 lg:-mt-14 lg:translate-x-12" role="group" aria-label="Highlight a region of the network">
            {regions.map((r) => (
              <button key={r.id} aria-pressed={picked === r.id} onClick={() => setPicked(picked === r.id ? -1 : r.id)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(r.id)} onPointerLeave={() => setOver(-1)}
                className={`flex min-h-11 items-center gap-2.5 rounded-lg border bg-black/70 px-4 transition-colors hover:border-ink ${picked === r.id ? 'border-ink' : 'border-line'}`}>
                <span className="size-3 rounded-full" style={{ background: r.color }} aria-hidden />{r.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="border-t border-line bg-black/60 py-20 md:py-28">
      <div className="wrap">
        <div className="grid gap-10 md:grid-cols-12 md:gap-14">
          <img src={photo} alt="Abdirahman Abdillahi" width={720} height={900} loading="lazy" className="aspect-[4/5] w-full max-w-[380px] rounded-2xl object-cover md:col-span-4" />
          <div className="md:col-span-8">
            <Title>A security graduate who builds with AI</Title>
            {profile.about.map((p) => <p key={p} className="mt-5 max-w-[64ch] text-lg text-[#c6d3ec]">{p}</p>)}
            <p className="mt-5 flex items-center gap-2 text-soft"><MapPin className="size-5 text-cyan" aria-hidden />{profile.location}</p>
            <dl className="mt-8 grid gap-6 border-t border-line pt-7 sm:grid-cols-3">
              {facts.map((f) => (
                <div key={f.value} className="flex flex-col-reverse justify-end">
                  <dt className="mt-1 text-[15px] leading-snug text-soft">{f.label}</dt>
                  <dd className="text-2xl font-semibold" style={{ fontStretch: '118%' }}>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="mt-16 grid items-center gap-8 md:mt-24 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <h3 className="text-2xl md:text-3xl">Ask the terminal</h3>
            <p className="mt-3 text-soft">Press a command or type one to get the short version of my CV.</p>
          </div>
          <div className="min-w-0 lg:col-span-8"><Terminal /></div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const rows = [
    { icon: Mail, label: 'Email', text: profile.email, href: `mailto:${profile.email}` },
    { icon: Phone, label: 'Phone', text: profile.phone, href: `tel:${profile.phoneLink}` },
    { icon: MessageCircle, label: 'WhatsApp', text: 'Send a message', href: `https://wa.me/${profile.phoneLink.slice(1)}` },
    { icon: Linkedin, label: 'LinkedIn', text: 'View my profile', href: profile.linkedin },
    { icon: Github, label: 'GitHub', text: 'dahoom0', href: profile.github },
  ];
  return (
    <section id="contact" className="bg-[#1d57e6] py-20 md:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <Title>Let’s build something secure.</Title>
          <p className="mt-5 max-w-[44ch] text-lg">I’m looking for an opportunity to build secure, intelligent and scalable digital solutions. Tell me what you’re working on.</p>
        </div>
        <ul className="lg:col-span-7">
          {rows.map(({ icon: Icon, label, text, href }) => (
            <li key={label} className="border-t border-white/35 last:border-b">
              <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="flex min-h-16 items-center gap-3 px-1 transition sm:gap-4 sm:px-2-colors hover:bg-white hover:text-[#0b2f8f] focus-visible:outline-white">
                <Icon className="size-5 shrink-0" aria-hidden />
                <span className="w-[4.6rem] shrink-0 text-[15px] sm:w-28 sm:text-[17px]">{label}</span>
                <span className="min-w-0 text-[15px] font-semibold [overflow-wrap:anywhere] sm:text-lg">{text.split('@').map((t, i) => (i ? <Fragment key={t}><wbr />@{t}</Fragment> : t))}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function App() {
  useEffect(() => {
    if (!matchMedia('(hover: hover)').matches) return;
    const s = document.documentElement.style;
    const move = (e: PointerEvent) => { s.setProperty('--mx', `${e.clientX}px`); s.setProperty('--my', `${e.clientY}px`); };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <a href="#about" className="btn btn-main fixed top-3 left-3 z-[60] -translate-y-24 focus:translate-y-0">Skip to content</a>
      <div className="grid-bg" aria-hidden />
      <Nav />
      <main id="top">
        <Hero />
        <About />
        <section id="projects" className="border-t border-line py-20 md:py-28">
          <div className="wrap"><Title>Selected projects</Title><Projects /></div>
        </section>
        <section id="skills" className="border-t border-line bg-black/60 py-20 md:py-28">
          <div className="wrap"><Title>How my skills connect</Title><SkillMap /></div>
        </section>
        <section id="experience" className="border-t border-line py-20 md:py-28">
          <div className="wrap"><Title>Experience and education</Title><Timeline /></div>
        </section>
        <Contact />
      </main>
      <footer className="wrap flex flex-wrap justify-between gap-3 py-8 text-[15px] text-soft">
        <p>© 2026 Abdirahman Abdillahi</p>
        <a href="#top" className="hover:text-cyan">Back to top</a>
      </footer>
    </MotionConfig>
  );
}
