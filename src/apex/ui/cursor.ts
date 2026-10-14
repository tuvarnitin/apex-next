import { gsap } from '../core/gsap';
import { $, must } from '../core/dom';
import { root, mqFine, mqReduced, getMode } from '../core/env';

const LABELS: Record<string, string> = { drag: 'DRAG', explore: 'EXPLORE' };
const INTERACTIVE = 'a[href], button, [role="radio"], summary, label[for], input[type="range"], select';

/**
 * A restrained cursor: dot + ring on fine pointers only. It never captures events, never replaces the native cursor
 * over form controls, and disappears the moment the device is not a mouse.
 */
export class Cursor {
  private el = must('.cursor');
  private ring = must('.cursor__ring', this.el);
  private label = must('.cursor__label', this.el);
  private x!: (v: number) => gsap.core.Tween;
  private y!: (v: number) => gsap.core.Tween;
  private on = false;
  private seen = false;

  constructor() {
    this.x = gsap.quickTo(this.el, 'x', { duration: 0.14, ease: 'power3.out' });
    this.y = gsap.quickTo(this.el, 'y', { duration: 0.14, ease: 'power3.out' });
    mqFine.addEventListener('change', () => this.sync());
    mqReduced.addEventListener('change', () => this.sync());
    document.addEventListener('apex:mode', () => this.sync());
    this.sync();
  }

  private sync() {
    const want = mqFine.matches && !mqReduced.matches && getMode() === 'cine';
    if (want === this.on) return;
    this.on = want;
    root.classList.toggle('has-cursor', want);
    const m = want ? 'addEventListener' : 'removeEventListener';
    window[m]('pointermove', this.move as EventListener, { passive: true });
    document[m]('pointerleave', this.leave);
    document[m]('pointerdown', this.down);
    window[m]('pointerup', this.up);
    window[m]('blur', this.leave);
    document.documentElement[m]('mouseenter', this.enter);
  }

  /** Remove every listener and give the native cursor back (used when the page drops to the static layout). */
  destroy() {
    this.sync();
    root.classList.remove('has-cursor');
  }

  private move = (e: PointerEvent) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (!this.seen) {
      this.seen = true;
      gsap.set(this.el, { x: e.clientX, y: e.clientY });
    }
    this.el.classList.remove('is-hidden');
    this.x(e.clientX);
    this.y(e.clientY);
    const t = e.target as Element | null;
    const tag = t?.closest<HTMLElement>('[data-cursor]');
    const label = tag ? LABELS[tag.dataset.cursor ?? ''] : '';
    const link = !label && !!t?.closest(INTERACTIVE);
    this.el.classList.toggle('has-label', !!label);
    this.el.classList.toggle('is-link', link);
    if (label && this.label.textContent !== label) this.label.textContent = label;
  };
  private leave = () => this.el.classList.add('is-hidden');
  private enter = () => this.el.classList.remove('is-hidden');
  private down = () => this.el.classList.add('is-down');
  private up = () => this.el.classList.remove('is-down');
}

export { $ };
