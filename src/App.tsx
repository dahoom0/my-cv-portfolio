import { Fragment } from 'react';
import { MotionConfig, motion, useScroll } from 'motion/react';
import { Github, Linkedin, MapPin, MessageCircle, Phone } from 'lucide-react';
import photo from './assets/abdirahman.webp';
import { facts, profile } from './data';
import Chapters from './components/Chapters';
import Hero from './components/Hero';
import Nav from './components/Nav';
import Projects from './components/Projects';
import SkillMap from './components/SkillMap';
import Stage from './components/Stage';
import Terminal from './components/Terminal';
import Timeline from './components/Timeline';
import { Cursor, Magnetic, Title } from './components/ui';

function About() {
  return (
    <section id="about" data-scene="about" className="relative py-24 md:py-40">
      <div className="wrap">
        <Title drift={-50} className="max-w-[15ch]">A security graduate who builds with AI</Title>
        <div className="mt-12 grid gap-10 md:mt-20 md:grid-cols-12 md:gap-14">
          <motion.div className="self-start md:col-span-5" initial="hide" whileInView="show" viewport={{ once: true, amount: 0.15 }}>
            <motion.img src={photo} alt="Abdirahman Abdillahi" width={720} height={900} className="aspect-[4/5] w-full rounded-2xl object-cover"
              variants={{ hide: { clipPath: 'inset(100% 0% 0% 0% round 16px)' }, show: { clipPath: 'inset(0% 0% 0% 0% round 16px)' } }} transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }} />
          </motion.div>
          <div className="flex flex-col justify-between gap-10 md:col-span-7">
            <div>
              {profile.about.map((p, i) => <p key={p} className={i ? 'mt-6 max-w-[58ch] text-lg text-[#c0cde8]' : 'max-w-[34ch] text-2xl leading-snug font-medium md:text-[2.1rem]'}>{p}</p>)}
              <p className="mt-6 flex items-center gap-2 text-lg"><MapPin className="size-5 text-cyan" aria-hidden />{profile.location}</p>
            </div>
            <dl>
              {facts.map((f) => (
                <div key={f.value} className="grid items-baseline gap-x-8 border-t border-[#2a3b63] py-4 sm:grid-cols-[13rem_1fr] lg:grid-cols-[17rem_1fr]">
                  <dd className="text-3xl font-semibold sm:order-1 md:text-[2.5rem]" style={{ fontStretch: '120%', letterSpacing: '-.02em' }}>{f.value}</dd>
                  <dt className="text-soft sm:order-2">{f.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="mt-24 grid items-center gap-8 md:mt-36 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-4">
            <h3 className="text-3xl md:text-[2.6rem]">Ask the terminal</h3>
            <p className="mt-4 text-lg text-[#c0cde8]">Press a command or type one to get the short version of my CV.</p>
          </div>
          <div className="min-w-0 lg:col-span-8"><Terminal /></div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const rows = [
    { icon: Phone, label: 'Phone', text: profile.phone, href: `tel:${profile.phoneLink}` },
    { icon: MessageCircle, label: 'WhatsApp', text: 'Send a message', href: `https://wa.me/${profile.phoneLink.slice(1)}` },
    { icon: Linkedin, label: 'LinkedIn', text: 'View my profile', href: profile.linkedin },
    { icon: Github, label: 'GitHub', text: 'dahoom0', href: profile.github },
  ];
  return (
    <section id="contact" data-scene="contact" className="relative flex min-h-svh flex-col justify-center pt-28 pb-8">
      <div className="wrap flex flex-1 flex-col items-center justify-center py-16 text-center">
        <Title className="text-[clamp(2.7rem,8.4vw,8rem)]">Start a conversation</Title>
        <p className="mt-6 max-w-[46ch] text-lg text-[#d3def4] md:text-xl">I’m looking for an opportunity to build secure, intelligent and scalable digital solutions.</p>
        <Magnetic href={`mailto:${profile.email}`} className="btn btn-main mt-9 min-h-16 px-6 text-[1.05rem] md:px-9 md:text-2xl">
          <span>{profile.email.split('@').map((t, i) => (i ? <Fragment key={t}><wbr />@{t}</Fragment> : t))}</span>
        </Magnetic>
      </div>
      <ul className="wrap grid sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4">
        {rows.map(({ icon: Icon, label, text, href }) => (
          <li key={label} className="border-t border-[#2a3b63]">
            <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="group flex min-h-20 items-center gap-4 transition-colors hover:text-cyan">
              <Icon className="size-6 shrink-0 text-sky transition-transform duration-300 group-hover:scale-125" aria-hidden />
              <span><span className="block text-[15px] text-soft">{label}</span><span className="font-semibold">{text}</span></span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function App() {
  const { scrollYProgress } = useScroll();
  return (
    <MotionConfig reducedMotion="user">
      <a href="#about" className="btn btn-main fixed top-3 left-3 z-[60] -translate-y-24 focus:translate-y-0">Skip to content</a>
      <motion.div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-cyan" style={{ scaleX: scrollYProgress }} />
      <Stage />
      <Cursor />
      <Nav />
      <main id="top">
        <Hero />
        <About />
        <Chapters />
        <section id="skills" data-scene="skills" className="py-24 md:py-40">
          <div className="wrap"><Title drift={-50}>How it all connects</Title><SkillMap /></div>
        </section>
        <Projects />
        <section id="experience" data-scene="experience" className="py-24 md:py-40">
          <div className="wrap"><Title drift={-50} className="max-w-[12ch]">Experience and education</Title><Timeline /></div>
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
