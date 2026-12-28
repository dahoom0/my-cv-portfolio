import { useState } from 'react';
import { fields, projectSkills, projects, skills, type Field } from '../data';

const all = [...skills.map((s) => s.name), 'Python'];

export default function SkillMap() {
  const [project, setProject] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);

  const chosen = projectSkills.find((p) => p.id === project);
  const lit = new Set(hover ? [hover] : chosen ? chosen.uses : all);
  const usedIn = hover && projectSkills.filter((p) => p.uses.includes(hover)).map((p) => p.label);
  const idle = !hover && !chosen;
  const hubLit = (f: Field) => idle || skills.some((s) => s.field === f && lit.has(s.name));

  const caption = hover
    ? usedIn && usedIn.length ? `${hover}: used in ${usedIn.join(' and ')}.` : `${hover}: part of my toolkit.`
    : chosen ? projects.find((p) => p.id === project)!.summary
    : 'Python sits in the middle because it ties security, AI, cloud and web work together.';

  const nodeProps = (name: string) => ({
    onMouseEnter: () => setHover(name), onMouseLeave: () => setHover(null),
    onFocus: () => setHover(name), onBlur: () => setHover(null), onClick: () => setHover(name),
  });
  const line = (x1: number, y1: number, x2: number, y2: number, on: boolean, color: string, key: string) => (
    <line key={key} x1={`${x1}%`} y1={`${y1}%`} x2={`${x2}%`} y2={`${y2}%`} stroke={color} strokeWidth={on && !idle ? 2 : 1}
      className={on && !idle ? 'dash' : ''} style={{ opacity: idle ? 0.42 : on ? 1 : 0.1, transition: 'opacity .25s' }} />
  );

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center gap-2.5" role="group" aria-label="Light up the skills a project used">
        <span className="mr-1 text-soft">Light up a project:</span>
        {projectSkills.map((p) => (
          <button key={p.id} aria-pressed={project === p.id} onClick={() => setProject(project === p.id ? null : p.id)}
            className={`min-h-11 rounded-lg border px-4 text-[15px] transition-colors ${project === p.id ? 'border-blue bg-blue text-white' : 'border-[#34476f] hover:border-cyan hover:text-cyan'}`}>
            {p.label}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mt-4 min-h-14 max-w-[70ch] text-soft">{caption}</p>

      {/* Desktop: the map */}
      <div className="relative mt-4 hidden h-[600px] lg:block">
        <svg className="absolute inset-0 size-full" aria-hidden>
          {(Object.keys(fields) as Field[]).map((f) => line(50, 50, fields[f].x, fields[f].y, hubLit(f), fields[f].color, f))}
          {skills.map((s) => line(fields[s.field].x, fields[s.field].y, s.x, s.y, lit.has(s.name), fields[s.field].color, s.name))}
        </svg>
        {(Object.keys(fields) as Field[]).map((f) => (
          <h3 key={f} className="absolute -translate-1/2 rounded-xl border-2 bg-black px-4 py-2.5 text-lg whitespace-nowrap transition-opacity"
            style={{ left: `${fields[f].x}%`, top: `${fields[f].y}%`, borderColor: fields[f].color, opacity: hubLit(f) ? 1 : 0.35 }}>
            {fields[f].label}
          </h3>
        ))}
        {[...skills, { name: 'Python', field: null, x: 50, y: 50 }].map((s) => (
          <button key={s.name} {...nodeProps(s.name)}
            className={`absolute -translate-1/2 whitespace-nowrap transition-[opacity,color] hover:text-cyan ${s.field ? 'min-h-10 rounded-lg bg-black px-2.5 text-base' : 'size-28 rounded-full border-2 border-blue bg-blue text-xl font-semibold hover:text-white'}`}
            style={{ left: `${s.x}%`, top: `${s.y}%`, opacity: lit.has(s.name) ? 1 : 0.35 }}>
            {s.name}
          </button>
        ))}
      </div>

      {/* Phone and tablet: grouped lists with the same highlighting */}
      <div className="mt-4 grid gap-x-10 sm:grid-cols-2 lg:hidden">
        {(Object.keys(fields) as Field[]).map((f) => (
          <div key={f} className="border-t-2 py-5" style={{ borderColor: fields[f].color }}>
            <h3 className="text-xl">{fields[f].label}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {[...(f === 'web' ? ['Python'] : []), ...skills.filter((s) => s.field === f).map((s) => s.name)].map((n) => (
                <button key={n} {...nodeProps(n)} className="min-h-11 rounded-lg border border-line bg-panel px-3.5 text-[15px] transition-opacity"
                  style={{ opacity: lit.has(n) ? 1 : 0.35, borderColor: !idle && lit.has(n) ? fields[f].color : undefined }}>{n}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
