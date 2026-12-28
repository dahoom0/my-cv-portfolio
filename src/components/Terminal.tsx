import { useEffect, useRef, useState } from 'react';
import { facts, profile, projects, skills } from '../data';
import { prefersReduced, useOnScreen } from '../lib';

const BOOT = [
  'Initializing AI systems...', 'Loading agentic architecture...', 'Connecting security modules...',
  'Cloud infrastructure: Ready', 'AI systems: Online',
];
const list = (f: string) => skills.filter((s) => s.field === f).map((s) => s.name).join(', ');
const COMMANDS: Record<string, () => string[]> = {
  whoami: () => [profile.name, profile.role, `Based in ${profile.location}`],
  skills: () => [`Security: ${list('security')}`, `AI: Python, ${list('ai')}`, `Cloud: ${list('cloud')}`],
  projects: () => projects.map((p) => p.title),
  certs: () => ['eJPTv2, Junior Penetration Tester', 'Google Cloud', `CGPA ${facts[1].value}`],
  contact: () => [profile.email, profile.phone],
};
type Line = { text: string; cmd?: boolean };

export default function Terminal() {
  const [box, seen] = useOnScreen<HTMLDivElement>('-15% 0px');
  const [lines, setLines] = useState<Line[]>([]);
  const [typed, setTyped] = useState('');
  const [ready, setReady] = useState(false);
  const [input, setInput] = useState('');
  const started = useRef(false);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!seen || started.current) return;
    started.current = true;
    if (prefersReduced()) { setLines(BOOT.map((text) => ({ text }))); setReady(true); return; }
    let line = 0, char = 0;
    const step = () => {
      if (line === BOOT.length) { setReady(true); return; }
      char++;
      setTyped(BOOT[line].slice(0, char));
      if (char < BOOT[line].length) return void setTimeout(step, 14 + Math.random() * 26);
      const text = BOOT[line++]; char = 0;
      setTimeout(() => { setLines((l) => [...l, { text }]); setTyped(''); step(); }, 220);
    };
    step();
  }, [seen]);

  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [lines]);

  const run = (raw: string) => {
    const name = raw.trim().toLowerCase();
    setInput('');
    if (!name) return;
    if (name === 'clear') return setLines([]);
    const out = Object.hasOwn(COMMANDS, name) ? COMMANDS[name]() : [`No command called "${name}". Try: ${Object.keys(COMMANDS).join(', ')}, clear`];
    setLines((l) => [...l, { text: name, cmd: true }, ...out.map((text) => ({ text }))]);
  };

  return (
    <div ref={box}>
      <div className="edge">
        <div className="bg-panel p-5 font-mono text-[15px] leading-7 md:p-6">
          <div ref={log} role="log" aria-label="Terminal output" tabIndex={0} className="h-64 overflow-y-auto [overflow-wrap:anywhere]">
            {lines.map((l, i) => (
              <p key={i} className={l.cmd ? 'text-cyan' : /Ready|Online/.test(l.text) ? 'text-white' : 'text-soft'}>
                {l.cmd ? '$ ' : '> '}{l.text}
              </p>
            ))}
            {!ready && <p className="text-soft" aria-hidden>{'> '}{typed}<span className="caret text-cyan">▍</span></p>}
          </div>
          <form className="mt-3 flex items-center gap-2 border-t border-line pt-3" onSubmit={(e) => { e.preventDefault(); run(input); }}>
            <label htmlFor="cmd" className="text-cyan">$</label>
            <input id="cmd" value={input} onChange={(e) => setInput(e.target.value)} disabled={!ready} autoComplete="off" autoCapitalize="none" spellCheck={false}
              aria-label="Type a command" placeholder="type a command" className="min-h-11 w-full bg-transparent text-base text-white outline-none placeholder:text-[#7484a6]" />
          </form>
          <div className="mt-2 flex flex-wrap gap-2">
            {Object.keys(COMMANDS).map((c) => (
              <button key={c} disabled={!ready} onClick={() => run(c)} className="min-h-10 rounded-md border border-line px-3 text-sm text-sky transition-colors hover:border-cyan hover:text-cyan disabled:opacity-50">{c}</button>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-3 text-sm text-soft">A visual simulation. It answers from this page and isn’t connected to a real system.</p>
    </div>
  );
}
