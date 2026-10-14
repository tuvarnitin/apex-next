import { gsap } from '../core/gsap';
import { $, $$ } from '../core/dom';
import { root } from '../core/env';
import { ease } from '../core/motion';

const STATUS: [number, string][] = [
  [0, 'INITIALIZING SYSTEMS'],
  [0.3, 'CALIBRATING OPTICS'],
  [0.7, 'PREPARING APEX ONE'],
  [1, 'EXPERIENCE READY'],
];

/**
 * The studio doors. Progress is the real state of the real work (fonts, the 3D chunk, the scene build, the first frame),
 * eased for display. A short minimum keeps the brand moment from flashing past on a fast connection.
 */
export class Preloader {
  private el = document.getElementById('preloader');
  private shown = { v: 0 };
  private target = 0;
  private started = performance.now();
  private tween: gsap.core.Tween | null = null;
  private label: HTMLElement | null;
  private pct: HTMLElement | null;
  private bar: HTMLElement | null;
  private lastLabel = '';

  constructor() {
    const el = this.el;
    this.label = el && $('[data-pre-label]', el);
    this.pct = el && $('[data-pre-pct]', el);
    this.bar = el && $('[data-pre-bar]', el);
    if (!el) return;
    const letters = $$('.pre__mark span', el);
    gsap.set(letters, { opacity: 0, filter: 'blur(14px)', y: 8 });
    gsap.set('.pre__sub', { opacity: 0 });
    gsap.set('.pre__status', { opacity: 0 });
    gsap
      .timeline({ defaults: { ease: ease.out } })
      .to(letters, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 1.1, stagger: 0.08 }, 0.1)
      .to('.pre__sub', { opacity: 1, duration: 0.8 }, 0.7)
      .to('.pre__status', { opacity: 1, duration: 0.6 }, 0.3);
  }

  /** Real progress, 0..1. */
  set(p: number) {
    this.target = Math.max(this.target, Math.min(1, p));
    this.tween?.kill();
    this.tween = gsap.to(this.shown, { v: this.target, duration: 0.6, ease: 'power2.out', onUpdate: () => this.paint() });
  }

  private paint() {
    const v = this.shown.v;
    if (this.bar) this.bar.style.transform = `scaleX(${v})`;
    if (this.pct) this.pct.textContent = String(Math.round(v * 100)).padStart(3, '0');
    let text = STATUS[0][1];
    for (const [t, s] of STATUS) if (v >= t - 1e-6) text = s;
    if (this.label && text !== this.lastLabel) {
      this.lastLabel = text;
      this.label.textContent = text;
    }
  }

  /** Complete the bar, hold on "EXPERIENCE READY", then lift the doors. Resolves as the hero is being revealed. */
  async finish(minMs = 1500): Promise<void> {
    const el = this.el;
    if (!el) return;
    const wait = Math.max(0, this.started + minMs - performance.now());
    if (wait) await new Promise((r) => setTimeout(r, wait));
    this.target = 1;
    this.tween?.kill();
    await new Promise<void>((res) => {
      this.tween = gsap.to(this.shown, { v: 1, duration: 0.45, ease: 'power2.out', onUpdate: () => this.paint(), onComplete: () => res() });
    });
    this.paint();
    await new Promise((r) => setTimeout(r, 260));
    await new Promise<void>((resolve) => {
      const letters = $$('.pre__mark span', el);
      gsap
        .timeline({ defaults: { ease: ease.io } })
        .to(letters, { yPercent: -40, opacity: 0, duration: 0.6, stagger: 0.04 }, 0)
        .to('.pre__foot, .pre__sub', { opacity: 0, duration: 0.4, ease: 'power2.in' }, 0)
        .add(() => resolve(), 0.35)
        .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.0 }, 0.35)
        .add(() => this.dispose(), '>');
    });
  }

  /** Remove the loader immediately – used when the page falls back to the static layout. */
  dispose() {
    this.tween?.kill();
    root.classList.remove('is-loading');
    if (this.el) this.el.style.display = 'none';
  }
}
