import { useEffect, useRef, useState } from 'react';
import { Check, LoaderCircle, TriangleAlert } from 'lucide-react';
import { prefersReduced } from '../../lib';

/* Flip a sample setting, run the scan, see the finding change */
const CHECKS = [
  { cloud: 'AWS', name: 'S3 bucket access', bad: 'Public', good: 'Private', risk: 'Anyone can read the files', at: [70, 60] },
  { cloud: 'AWS', name: 'Security group, port 22', bad: '0.0.0.0/0', good: 'Office only', risk: 'Open to the whole internet', at: [70, 150] },
  { cloud: 'AWS', name: 'Server address', bad: 'Public IP', good: 'Internal', risk: 'Reachable from outside', at: [150, 235] },
  { cloud: 'Google Cloud', name: 'Server address', bad: 'Public IP', good: 'Internal', risk: 'Reachable from outside', at: [390, 60] },
  { cloud: 'Azure', name: 'Server address', bad: 'Public IP', good: 'Internal', risk: 'Reachable from outside', at: [390, 235] },
] as const;
const CLOUDS = { AWS: [150, 130], 'Google Cloud': [318, 80], Azure: [318, 212] } as const;
const TABS = ['All', 'AWS', 'Azure', 'Google Cloud'] as const;

export default function Scanner() {
  const [bad, setBad] = useState<boolean[]>([true, true, false, false, true]);
  const [tab, setTab] = useState<(typeof TABS)[number]>('All');
  const [at, setAt] = useState<number>(CHECKS.length); // how many checks are finished
  const timer = useRef(0);
  useEffect(() => () => clearInterval(timer.current), []);

  const scanning = at < CHECKS.length;
  const shown = CHECKS.map((c, i) => ({ ...c, i })).filter((c) => tab === 'All' || c.cloud === tab);
  const n = shown.filter((c) => bad[c.i]).length;
  const scan = () => {
    clearInterval(timer.current);
    if (prefersReduced()) return setAt(CHECKS.length);
    setAt(0);
    let k = 0;
    timer.current = window.setInterval(() => { setAt(++k); if (k >= CHECKS.length) clearInterval(timer.current); }, 520);
  };
  const colour = (i: number) => (i >= at ? '#5673b0' : bad[i] ? '#ff7a8a' : '#35e0ff');

  return (
    <div className="grid lg:grid-cols-[1.05fr_1fr]">
      <div className="relative border-b border-line bg-[#040a1a] lg:border-r lg:border-b-0">
        <svg viewBox="0 0 460 300" className="block h-full w-full" role="img" aria-label="Map of the sample resources in AWS, Azure and Google Cloud, coloured by result">
          {(Object.keys(CLOUDS) as (keyof typeof CLOUDS)[]).map((c) => (
            <line key={c} x1={235} y1={150} x2={CLOUDS[c][0]} y2={CLOUDS[c][1]} stroke="#2b6bff" strokeWidth={1.6} className={scanning ? 'dash' : ''} />
          ))}
          {CHECKS.map((c, i) => (
            <g key={i} style={{ opacity: tab === 'All' || tab === c.cloud ? 1 : 0.2, transition: 'opacity .3s' }}>
              <line x1={CLOUDS[c.cloud][0]} y1={CLOUDS[c.cloud][1]} x2={c.at[0]} y2={c.at[1]} stroke={colour(i)} strokeWidth={1.4} className={at === i ? 'dash' : ''} />
              {at === i && <circle cx={c.at[0]} cy={c.at[1]} r={20} fill="none" stroke="#35e0ff" strokeWidth={1.5} className="dash" />}
              <circle cx={c.at[0]} cy={c.at[1]} r={11} fill="#040a1a" stroke={colour(i)} strokeWidth={2.5} />
              <circle cx={c.at[0]} cy={c.at[1]} r={4} fill={colour(i)} />
            </g>
          ))}
          {(Object.keys(CLOUDS) as (keyof typeof CLOUDS)[]).map((c) => {
            const w = c === 'Google Cloud' ? 104 : 62;
            return (
              <g key={c}>
                <rect x={CLOUDS[c][0] - w / 2} y={CLOUDS[c][1] - 15} width={w} height={30} rx={7} fill="#0c1a3c" stroke="#5b8dff" />
                <text x={CLOUDS[c][0]} y={CLOUDS[c][1] + 5} textAnchor="middle" fontSize={14} fontWeight={600} fill="#eef4ff">{c}</text>
              </g>
            );
          })}
          <circle cx={235} cy={150} r={27} fill="#2b6bff" />
          <text x={235} y={155} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fff">Scan</text>
        </svg>
      </div>
      <div className="p-5 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="text-2xl font-semibold md:text-3xl" style={{ fontStretch: '118%' }}>
            {scanning ? `Checking ${at + 1} of ${CHECKS.length}` : n ? `${n} high-risk ${n === 1 ? 'finding' : 'findings'}` : 'No high-risk findings'}
          </p>
          <button onClick={scan} disabled={scanning} className="btn btn-main min-h-11 text-[15px] disabled:opacity-60">Run scan</button>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5" role="group" aria-label="Filter by cloud">
          {TABS.map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)} className={`min-h-11 border-b-2 text-[15px] transition-colors ${tab === t ? 'border-cyan text-white' : 'border-transparent text-soft hover:text-white'}`}>{t}</button>
          ))}
        </div>
        <ul className="min-h-[22rem] border-t border-line">
          {shown.map((c) => {
            const wait = c.i >= at, b = bad[c.i];
            return (
              <li key={c.i} className="flex items-center gap-3 border-b border-line py-3">
                {wait ? <LoaderCircle className={`size-5 shrink-0 text-soft ${at === c.i ? 'animate-spin' : 'opacity-40'}`} aria-hidden />
                  : b ? <TriangleAlert className="size-5 shrink-0 text-[#ff7a8a]" aria-hidden /> : <Check className="size-5 shrink-0 text-cyan" aria-hidden />}
                <div className="min-w-0 flex-1 leading-snug">
                  <p>{c.name} <span className="text-soft">({c.cloud})</span></p>
                  <p className={`text-sm ${!wait && b ? 'text-[#ff9aa6]' : 'text-soft'}`}>{wait ? 'Waiting' : b ? c.risk : 'Passed'}</p>
                </div>
                <button role="switch" aria-checked={b} aria-label={`${c.cloud} ${c.name}: ${b ? c.bad : c.good}`} onClick={() => setBad(bad.map((x, j) => (j === c.i ? !x : x)))}
                  className={`min-h-11 w-26 shrink-0 rounded-lg border text-sm transition-colors ${b ? 'border-[#a83a4a] text-[#ffb3bc] hover:bg-[#a83a4a]/25' : 'border-[#1d7f95] text-cyan hover:bg-[#1d7f95]/25'}`}>{b ? c.bad : c.good}</button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
