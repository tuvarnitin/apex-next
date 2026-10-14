import { gsap } from '../core/gsap';
import { $$, $ } from '../core/dom';
import { mqFine, mqReduced } from '../core/env';

const RADIUS = 70; // px beyond the button's edge where the pull begins
const PULL = 0.3;
const MAX = 14;

/**
 * Magnetic pull for [data-magnetic] controls. Transform only, so layout never moves; the label drifts a little
 * further than the button for depth. Disabled for touch and reduced motion.
 */
export function initMagnetic(): () => void {
  const items = new Map<HTMLElement, { x: (v: number) => void; y: (v: number) => void; ix: (v: number) => void; iy: (v: number) => void; inside: boolean }>();
  let active = false;

  const attach = () => {
    for (const el of $$<HTMLElement>('[data-magnetic]')) {
      if (items.has(el)) continue;
      const inner = $('span', el) ?? el;
      const o = { duration: 0.5, ease: 'power3.out' };
      items.set(el, {
        x: gsap.quickTo(el, 'x', o), y: gsap.quickTo(el, 'y', o),
        ix: gsap.quickTo(inner, 'x', o), iy: gsap.quickTo(inner, 'y', o),
        inside: false,
      });
    }
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    for (const [el, q] of items) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || el.offsetParent === null && getComputedStyle(el).position !== 'fixed') continue;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const near = Math.abs(dx) < r.width / 2 + RADIUS && Math.abs(dy) < r.height / 2 + RADIUS;
      if (near) {
        q.inside = true;
        const mx = Math.max(-MAX, Math.min(MAX, dx * PULL));
        const my = Math.max(-MAX, Math.min(MAX, dy * PULL));
        q.x(mx); q.y(my); q.ix(mx * 0.4); q.iy(my * 0.4);
      } else if (q.inside) {
        q.inside = false;
        q.x(0); q.y(0); q.ix(0); q.iy(0);
      }
    }
  };
  const reset = () => {
    for (const q of items.values()) { q.inside = false; q.x(0); q.y(0); q.ix(0); q.iy(0); }
  };

  const sync = () => {
    const want = mqFine.matches && !mqReduced.matches;
    if (want === active) return;
    active = want;
    if (want) {
      attach();
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerleave', reset);
    } else {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', reset);
      reset();
    }
  };
  mqFine.addEventListener('change', sync);
  mqReduced.addEventListener('change', sync);
  sync();
  return () => {
    window.removeEventListener('pointermove', onMove);
    mqFine.removeEventListener('change', sync);
    mqReduced.removeEventListener('change', sync);
  };
}
