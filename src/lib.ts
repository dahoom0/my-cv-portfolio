import { useEffect, useRef, useState } from 'react';

export const prefersReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True while the element is on screen, so demos stop working when nobody sees them. */
export function useOnScreen<T extends Element>(margin = '0px') {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver((es) => setOn(es[es.length - 1].isIntersecting), { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [margin]);
  return [ref, on] as const;
}
