/** Capability and preference detection. The inline <head> script already picked the mode; this just reads it. */
export const root = document.documentElement;
export type Mode = 'cine' | 'static';

export const getMode = (): Mode => (root.dataset.mode === 'cine' ? 'cine' : 'static');
export const setStatic = (why: string) => {
  root.dataset.mode = 'static';
  root.dataset.why = why;
};

export const mqReduced = matchMedia('(prefers-reduced-motion: reduce)');
export const mqFine = matchMedia('(hover: hover) and (pointer: fine)');
export const mqNarrow = matchMedia('(max-width: 820px)');

export const isFine = () => mqFine.matches;
export const isNarrow = () => mqNarrow.matches;

export function storeGet(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
export function storeSet(key: string, value: string | null) {
  try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch { /* storage unavailable – preference simply isn't remembered */ }
}

/** Rough device class used to cap render cost. Not a security boundary – just a hint. */
export function deviceBudget(): { dpr: number; antialias: boolean } {
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 4;
  const small = isNarrow() || cores <= 4 || mem <= 4;
  const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
  return { dpr, antialias: dpr < 2 };
}

export const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
export const idle = (ms = 0) => new Promise<void>((r) => setTimeout(r, ms));
