import { gsap } from '../core/gsap';
import { $, $$, must, lockScroll, focusables } from '../core/dom';
import { root, mqReduced, mqNarrow } from '../core/env';
import { dur, ease } from '../core/motion';
import type { ConfigProvider, ConfigScene, ConfigView, Paint } from '../app/scene-api';

const PAINT_NAMES: Record<Paint, string> = {
  graphite: 'Graphite', titanium: 'Titanium', obsidian: 'Obsidian', red: 'Performance Red', white: 'Studio White',
};
const FALLBACK_IMG: Record<ConfigView, string> = {
  front34: '/img/plate-final.jpg', side: '/img/plate-side.jpg', rear34: '/img/plate-rear.jpg', top: '/img/plate-exploded.jpg',
};

/**
 * The configuration prototype. It drives the live scene (paint + camera) when a 3D host is available, and degrades to
 * baked views with an honest note when WebGL is not. Nothing is ordered or transmitted.
 */
export class Configurator {
  private panel = must('#configurator');
  private body = must('.panel-dlg__body', this.panel);
  private scrim = must('.panel-dlg__scrim', this.panel);
  private drag = must('[data-drag-config]', this.panel);
  private slider = must<HTMLInputElement>('[data-rotate]', this.panel);
  private paintName = must('[data-paint-name]', this.panel);
  private swatches = $$<HTMLButtonElement>('.swatch', this.panel);
  private chips = $$<HTMLButtonElement>('.chip', this.panel);
  private note = must('.cfg__note', this.panel);
  private scene: ConfigScene | null = null;
  private opener: HTMLElement | null = null;
  private isOpen = false;
  private yaw = 0;
  private paint: Paint = 'graphite';
  private view: ConfigView = 'front34';
  private fallback: HTMLImageElement | null = null;
  private inert: HTMLElement[] = [];
  private tl: gsap.core.Timeline | null = null;
  onPaint?: (name: string) => void;

  constructor(private provider: ConfigProvider) {
    must('[data-close]', this.panel).addEventListener('click', () => this.close());
    this.panel.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); this.close(); }
      if (e.key === 'Tab') this.trap(e);
    });

    for (const sw of this.swatches) {
      sw.addEventListener('click', () => this.setPaint(sw.dataset.paint as Paint));
      sw.addEventListener('keydown', (e) => this.arrow(e, this.swatches, sw));
    }
    for (const c of this.chips) c.addEventListener('click', () => this.setView(c.dataset.view as ConfigView));
    this.slider.addEventListener('input', () => {
      this.yaw = (Number(this.slider.value) * Math.PI) / 180;
      this.scene?.setYaw(this.yaw, true);
    });

    // drag to rotate
    let down = false;
    let lastX = 0;
    this.drag.addEventListener('pointerdown', (e) => {
      down = true; lastX = e.clientX;
      this.drag.setPointerCapture(e.pointerId);
    });
    this.drag.addEventListener('pointermove', (e) => {
      if (!down) return;
      this.yaw += (e.clientX - lastX) * 0.0085;
      lastX = e.clientX;
      this.syncSlider();
      this.scene?.setYaw(this.yaw, true);
    });
    const up = () => { down = false; };
    this.drag.addEventListener('pointerup', up);
    this.drag.addEventListener('pointercancel', up);
  }

  get paintLabel() { return PAINT_NAMES[this.paint]; }

  private arrow(e: KeyboardEvent, list: HTMLButtonElement[], cur: HTMLButtonElement) {
    const i = list.indexOf(cur);
    let n = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % list.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + list.length) % list.length;
    if (n < 0) return;
    e.preventDefault();
    list[n].focus();
    list[n].click();
  }

  private syncSlider() {
    let d = (this.yaw * 180) / Math.PI;
    d = ((((d + 180) % 360) + 360) % 360) - 180;
    this.slider.value = String(Math.round(d));
  }

  private setPaint(p: Paint) {
    if (!PAINT_NAMES[p]) return;
    this.paint = p;
    for (const sw of this.swatches) {
      const on = sw.dataset.paint === p;
      sw.setAttribute('aria-checked', String(on));
      sw.tabIndex = on ? 0 : -1;
    }
    this.paintName.textContent = PAINT_NAMES[p];
    this.scene?.setPaint(p);
    this.onPaint?.(PAINT_NAMES[p]);
  }

  private setView(v: ConfigView) {
    this.view = v;
    this.yaw = 0;
    this.slider.value = '0';
    for (const c of this.chips) c.setAttribute('aria-pressed', String(c.dataset.view === v));
    this.scene?.setView(v);
    this.scene?.setYaw(0);
    if (this.fallback) this.fallback.src = FALLBACK_IMG[v];
  }

  private trap(e: KeyboardEvent) {
    const items = focusables(this.body);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const cur = document.activeElement;
    if (e.shiftKey && (cur === first || !this.body.contains(cur))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (cur === last || !this.body.contains(cur))) { e.preventDefault(); first.focus(); }
  }

  async open(opener: HTMLElement | null) {
    if (this.isOpen) return;
    this.isOpen = true;
    this.opener = opener;
    lockScroll(true);
    // make the rest of the page inert while the panel is up
    this.inert = $$<HTMLElement>('main, .site-header, .site-footer, .hud, #menu').filter((el) => !el.hasAttribute('inert'));
    for (const el of this.inert) el.setAttribute('inert', '');
    root.classList.add('is-config');
    this.panel.hidden = false;
    for (const sw of this.swatches) sw.tabIndex = sw.getAttribute('aria-checked') === 'true' ? 0 : -1;

    const fast = mqReduced.matches;
    const narrow = mqNarrow.matches;
    this.tl?.kill();
    this.tl = gsap.timeline();
    this.tl
      .fromTo(this.scrim, { opacity: 0 }, { opacity: 1, duration: fast ? 0 : dur.large * 0.6 }, 0)
      .fromTo(this.body, narrow ? { yPercent: 100 } : { xPercent: 100 }, { xPercent: 0, yPercent: 0, duration: fast ? 0 : dur.large * 0.8, ease: ease.out }, 0.05)
      .from('.panel-dlg__stagehint', { opacity: 0, duration: fast ? 0 : 0.6 }, 0.5);
    this.body.querySelector<HTMLElement>('[data-close]')?.focus({ preventScroll: true });

    this.scene = await this.provider();
    if (!this.isOpen) return;
    if (this.scene) {
      this.scene.enter();
      this.scene.setPaint(this.paint);
      this.scene.setView(this.view);
      this.scene.setYaw(this.yaw);
      this.note.textContent = 'Prototype · no order is created and nothing is sent.';
    } else {
      this.showFallback();
    }
  }

  /** Without WebGL the panel still works: baked views, and a plain statement that paint can't be previewed. */
  private showFallback() {
    if (!this.fallback) {
      const img = document.createElement('img');
      img.alt = 'APEX ONE, prototype configurator preview';
      img.width = 1920; img.height = 1080;
      img.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1;opacity:.9';
      this.panel.prepend(img);
      this.fallback = img;
    }
    this.fallback.src = FALLBACK_IMG[this.view];
    this.note.textContent = 'Prototype · live paint preview needs WebGL, so your selection is recorded but not rendered. No order is created.';
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    const fast = mqReduced.matches;
    const narrow = mqNarrow.matches;
    this.tl?.kill();
    this.tl = gsap.timeline({
      onComplete: () => {
        this.panel.hidden = true;
        root.classList.remove('is-config');
        for (const el of this.inert) el.removeAttribute('inert');
        this.inert = [];
        lockScroll(false);
        this.scene?.exit();
        gsap.set([this.body, this.scrim], { clearProps: 'all' });
        (this.opener && document.contains(this.opener) ? this.opener : null)?.focus({ preventScroll: true });
        this.panel.dispatchEvent(new CustomEvent('apex:closed'));
      },
    });
    this.tl
      .to(this.body, narrow ? { yPercent: 100, duration: fast ? 0 : 0.5, ease: ease.io } : { xPercent: 100, duration: fast ? 0 : 0.5, ease: ease.io }, 0)
      .to(this.scrim, { opacity: 0, duration: fast ? 0 : 0.5 }, 0);
  }

  get active() { return this.isOpen; }
}
export { $ };
