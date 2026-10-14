/**
 * Motion tokens: one vocabulary for every animation on the page. CSS custom properties in tokens.css mirror
 * the short durations so hover/focus transitions feel identical to the GSAP-driven ones.
 */
export const dur = {
  micro: 0.2,
  ui: 0.38,
  reveal: 0.85,
  large: 1.15,
  hero: 2.2,
} as const;

export const ease = {
  /** entrances: fast departure, long settle */
  out: 'expo.out',
  /** camera-like moves */
  io: 'power3.inOut',
  /** gentle exits */
  in: 'power2.in',
  soft: 'power2.out',
  /** anything that must track scroll 1:1 */
  lin: 'none',
} as const;

export const stagger = { lines: 0.09, chars: 0.03, items: 0.07 } as const;
