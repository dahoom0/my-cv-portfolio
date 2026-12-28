import { useCallback, useEffect, useRef, useState } from 'react';
import { ChartNoAxesCombined, RadioTower, Sparkles, Workflow } from 'lucide-react';
import { prefersReduced, useOnScreen } from '../../lib';

/* One update travels through the pipeline, step by step */
const STEPS = [
  { icon: ChartNoAxesCombined, name: 'Market data', text: 'New data comes in, in real time.' },
  { icon: Workflow, name: 'n8n', text: 'n8n picks it up and runs the workflow.' },
  { icon: Sparkles, name: 'Gemini AI', text: 'Gemini AI works on it inside the pipeline.' },
  { icon: RadioTower, name: 'Channels', text: 'The result goes out to several channels by itself.' },
];

export default function Pipeline() {
  const [box, seen] = useOnScreen<HTMLDivElement>('-25% 0px');
  const [at, setAt] = useState(-1);
  const timer = useRef(0), auto = useRef(false);
  const run = useCallback(() => {
    clearInterval(timer.current);
    if (prefersReduced()) return setAt(3);
    let k = 0; setAt(0);
    timer.current = window.setInterval(() => { setAt(++k); if (k >= 3) clearInterval(timer.current); }, 1050);
  }, []);
  useEffect(() => { if (seen && !auto.current) { auto.current = true; run(); } }, [seen, run]);
  useEffect(() => () => clearInterval(timer.current), []);

  return (
    <div ref={box} className="dots bg-[#0a0720] px-5 py-8 md:px-10 md:py-14">
      <ol className="flex flex-col items-stretch md:flex-row md:items-center">
        {STEPS.map(({ icon: Icon, name }, i) => (
          <li key={name} className="contents">
            {i > 0 && (
              <span key={`${i}-${at >= i}`} aria-hidden className={`wire mx-auto h-9 w-1 rounded md:mx-0 md:h-1 md:w-auto md:flex-1 max-md:[--dir:180deg] max-md:[--fx:0] max-md:[--fy:-100%] max-md:[--tx:0] max-md:[--ty:100%] ${at >= i ? 'run' : ''}`} style={at >= i ? { backgroundColor: '#6a55b8' } : undefined} />
            )}
            <span className="flex items-center gap-4 rounded-2xl border-2 bg-[#120c33] p-4 transition-[border-color,box-shadow,background-color] duration-500 md:w-[19%] md:flex-col md:items-start md:gap-6 md:p-4 lg:gap-8 lg:p-6"
              style={{ borderColor: at === i ? '#fff' : at > i ? '#a68cff' : '#3b3170', boxShadow: at === i ? '0 0 60px -6px #a68cffcc' : 'none', backgroundColor: at === i ? '#3a2a86' : undefined }}>
              <Icon className={`size-8 md:size-10 ${at >= i ? 'text-white' : 'text-[#a89bdc]'}`} strokeWidth={1.5} aria-hidden />
              <span className="text-lg font-semibold whitespace-nowrap md:text-base lg:text-[1.35rem]">{name}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 md:mt-12">
        <p aria-live="polite" className="min-h-14 flex-1 basis-64 text-lg md:min-h-0 md:text-xl">{at < 0 ? 'Press the button to send one update through.' : STEPS[at].text}</p>
        <button onClick={run} className="btn bg-violet text-[#120c33] hover:bg-white">Send one update</button>
      </div>
    </div>
  );
}
