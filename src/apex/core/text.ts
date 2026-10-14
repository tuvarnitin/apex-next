import { gsap, SplitText } from './gsap';

type Tl = gsap.core.Timeline;

/**
 * Line-by-line reveal through a clipping mask, composed into a (usually scrubbed) timeline.
 * Splitting happens inside the caller's gsap.context, so a rebuild reverts the DOM cleanly.
 */
export function revealLines(tl: Tl, el: Element | null, at: number, dur = 0.12, stagger = 0.02): SplitText | null {
  if (!el) return null;
  const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln' });
  // A staggered from() only pre-renders its first target, which left every later line visible before its moment
  // (and bleeding into the previous chapter where stages overlap). So hide every line explicitly and tween with
  // explicit ends; the tween itself must not render at build time.
  gsap.set(split.lines, { yPercent: 112 });
  tl.fromTo(split.lines, { yPercent: 112 }, { yPercent: 0, duration: dur, stagger, ease: 'power3.out', immediateRender: false }, at);
  return split;
}

/**
 * Fade an element (or list) up into place. Opacity only drives visibility so text stays in the accessibility tree.
 * Every target is hidden explicitly (see revealLines) and returns to the values it had when the timeline was built.
 */
export function fadeUp(tl: Tl, targets: gsap.TweenTarget, at: number, dur = 0.1, y = 24, stagger = 0) {
  const els = gsap.utils.toArray<Element>(targets);
  if (!els.length) return;
  const endOpacity = els.map((e) => Number(gsap.getProperty(e, 'opacity')));
  const endY = els.map((e) => Number(gsap.getProperty(e, 'y')) || 0);
  gsap.set(els, { opacity: 0, y: (i: number) => endY[i] + y });
  tl.fromTo(
    els,
    { opacity: 0, y: (i: number) => endY[i] + y },
    { opacity: (i: number) => endOpacity[i], y: (i: number) => endY[i], duration: dur, stagger, ease: 'power2.out', immediateRender: false },
    at,
  );
}

export function fadeOut(tl: Tl, targets: gsap.TweenTarget, at: number, dur = 0.08, y = -16) {
  // y = 0 means "don't move": naming y at all would make GSAP convert a CSS translate(-50%) into px and slide the element.
  tl.to(targets, { opacity: 0, ...(y ? { y } : {}), duration: dur, ease: 'power2.in' }, at);
}
