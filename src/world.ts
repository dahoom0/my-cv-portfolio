import { useSyncExternalStore } from 'react';
import type { Shape, World } from './components/scene';

// One small shared store: the page tells the 3D world what to do through it.
let live: World | null = null;
let ready = false;
const subs = new Set<() => void>();
const tell = () => subs.forEach((f) => f());

export const world = {
  get current() { return live; },
  attach(w: World | null) { live = w; tell(); },
  preview(s: Shape | null) { live?.preview(s); },
  burst() { live?.burst(); },
  markReady() { if (!ready) { ready = true; tell(); } },
};
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
/** True once the 3D world runs. False means the page shows still pictures. */
export const useLive = () => useSyncExternalStore(sub, () => live !== null);
/** True once the opening screen has gone. */
export const useReady = () => useSyncExternalStore(sub, () => ready);
