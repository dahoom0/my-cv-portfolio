import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';

const links = [
  ['about', 'About'], ['fields', 'Fields'], ['skills', 'Skills'], ['projects', 'Projects'], ['experience', 'Experience'], ['contact', 'Contact'],
] as const;

function Logo() {
  return (
    <a href="#top" className="group flex min-h-11 items-center gap-2.5 font-semibold" aria-label="Abdirahman, back to top">
      <svg viewBox="0 0 32 32" className="size-7 transition-transform duration-700 group-hover:rotate-[120deg]" aria-hidden>
        <path d="M16 6 6 24h20z" fill="none" stroke="#2b6bff" strokeWidth="1.5" className="dash" />
        <circle cx="16" cy="6" r="3.6" fill="#35e0ff" /><circle cx="6" cy="24" r="3.6" fill="#2b6bff" /><circle cx="26" cy="24" r="3.6" fill="#a68cff" />
      </svg>
      <span style={{ fontStretch: '115%' }}>Abdirahman</span>
    </a>
  );
}

export default function Nav() {
  const [active, setActive] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    document.querySelectorAll('main > [id]').forEach((s) => io.observe(s));
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', key);
    return () => { io.disconnect(); removeEventListener('keydown', key); };
  }, []);

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3">
      <nav aria-label="Main" className="mx-auto max-w-[1000px] rounded-2xl border border-line bg-[#03060ed9] px-4 backdrop-blur-lg">
        <div className="flex h-14 items-center justify-between">
          <Logo />
          <ul className="hidden gap-1 md:flex">
            {links.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={active === id ? 'true' : undefined}
                  className={`relative flex min-h-10 items-center rounded-lg px-3.5 text-[15px] transition-colors hover:text-white ${active === id ? 'text-white' : 'text-soft'}`}>
                  {active === id && <motion.span layoutId="here" className="absolute inset-0 rounded-lg bg-blue/35" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}
                  <span className="relative">{label}</span>
                </a>
              </li>
            ))}
          </ul>
          <button className="-mr-2 grid size-11 place-items-center md:hidden" aria-expanded={open} aria-controls="menu"
            aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <AnimatePresence>
          {open && (
            <motion.ul id="menu" className="overflow-hidden md:hidden" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.25 }}>
              {links.map(([id, label]) => (
                <li key={id} className="border-t border-line">
                  <a href={`#${id}`} onClick={(e) => {
                    // Close first, then travel: closing the menu would otherwise cancel the smooth scroll
                    e.preventDefault(); setOpen(false);
                    setTimeout(() => { document.getElementById(id)?.scrollIntoView(); history.replaceState(null, '', `#${id}`); }, 280);
                  }} className="flex min-h-13 items-center text-lg">{label}</a>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
