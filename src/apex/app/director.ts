import { gsap } from '../core/gsap';
import { Stage } from '../scene/Stage';
import { BASE_STATE, STATE_KEYS, type SceneState } from '../scene/state';
import { SHOTS, type ShotName } from '../scene/shots';
import { Rail } from '../core/rail';
import { damp, clamp } from '../core/math';
import { deviceBudget, isFine, mqReduced, root } from '../core/env';
import type { ConfigScene, ConfigView, Paint } from './scene-api';

const HERO_DRAG_LIMIT = 0.7; // rad – how far the hero can be turned before it resists

/**
 * Turns scroll position (or the configurator) into a SceneState each frame, eases toward it, and draws.
 * The scene only renders when something actually changed, and never while an opaque section covers it.
 */
export class Director implements ConfigScene {
  readonly stage: Stage;
  rail = new Rail();
  /** hero opening modifiers (0 = the dark studio, 1 = composed) */
  intro = { k: 1, beam: 0, beamX: 0 };
  /** [start,end] scroll ranges where an opaque stage fully covers the canvas */
  covers: [number, number][] = [];
  onFrame: ((y: number, drew: boolean) => void)[] = [];
  onContextLost?: () => void;

  private target: SceneState = { ...BASE_STATE };
  private cur: SceneState = { ...BASE_STATE };
  private out: SceneState = { ...BASE_STATE };
  private cfg: { view: ConfigView; yaw: number; instant: boolean } | null = null;
  private pt = { x: 0, y: 0 };
  private pd = { x: 0, y: 0 };
  private dragRaw = 0;
  private dragging = false;
  private dragDirty = false;
  private first = true;
  private time = 0;
  private lastY = -1;
  private lastBg = -1;
  private lastMask = -1;
  private disposed = false;
  private wrap: HTMLElement;
  private letterbox: HTMLElement[];
  private covered = false;
  private running = false;
  scrollDriven = true;
  breathe = true;

  constructor(private canvas: HTMLCanvasElement, opts: { scrollDriven?: boolean } = {}) {
    this.scrollDriven = opts.scrollDriven ?? true;
    const b = deviceBudget();
    this.stage = new Stage(canvas, { dpr: b.dpr, antialias: b.antialias });
    this.stage.onContextLost = () => this.onContextLost?.();
    this.wrap = canvas.parentElement as HTMLElement;
    this.letterbox = Array.from(document.querySelectorAll<HTMLElement>('.letterbox i'));
    this.resize();
    const ro = new ResizeObserver(() => this.resize());
    ro.observe(this.wrap);
    this.cleanups.push(() => ro.disconnect());
    if (isFine() && !mqReduced.matches) {
      const mv = (e: PointerEvent) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        this.pt.x = (e.clientX / window.innerWidth) * 2 - 1;
        this.pt.y = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener('pointermove', mv, { passive: true });
      this.cleanups.push(() => window.removeEventListener('pointermove', mv));
    }
  }

  private cleanups: (() => void)[] = [];

  resize() {
    const r = this.wrap.getBoundingClientRect();
    this.stage.resize(Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height)));
    this.first = true;
  }

  /** Start/stop the render clock. */
  start() {
    if (this.running) return;
    this.running = true;
    gsap.ticker.add(this.tick);
  }
  stop() {
    if (!this.running) return;
    this.running = false;
    gsap.ticker.remove(this.tick);
  }

  /** Replace the scroll plan (after a layout change). */
  setRail(rail: Rail) {
    this.rail = rail;
    this.lastY = -1;
    this.first = true;
  }

  // ---- hero drag ---------------------------------------------------------------------------------------------------
  bindHeroDrag(el: HTMLElement, onFirstDrag: () => void) {
    let startX = 0;
    let id = -1;
    let used = false;
    const down = (e: PointerEvent) => {
      if (this.cfg || (e.pointerType && e.pointerType === 'mouse' && e.button !== 0)) return;
      if ((e.target as Element).closest('a, button, input, select, textarea, label')) return;
      this.dragging = true;
      id = e.pointerId;
      startX = e.clientX;
      gsap.killTweensOf(this, 'dragRaw');
    };
    const move = (e: PointerEvent) => {
      if (!this.dragging || e.pointerId !== id) return;
      const dx = e.clientX - startX;
      startX = e.clientX;
      this.dragRaw += dx * 0.006;
      this.dragDirty = true;
      if (!used && Math.abs(this.dragRaw) > 0.03) { used = true; onFirstDrag(); }
    };
    const up = (e: PointerEvent) => {
      if (!this.dragging || (e.pointerId !== id && e.type !== 'blur')) return;
      this.dragging = false;
      gsap.to(this, { dragRaw: 0, duration: 1.3, ease: 'power3.out', onUpdate: () => { this.dragDirty = true; } });
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    this.cleanups.push(() => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    });
  }

  // ---- ConfigScene -------------------------------------------------------------------------------------------------
  enter() {
    this.cfg = { view: 'front34', yaw: 0, instant: false };
    this.dragRaw = 0;
    this.dragDirty = true;
  }
  exit() {
    this.cfg = null;
    this.lastY = -1;
    this.stage.car.setPaint('graphite');
    this.stage.dragYaw = 0;
  }
  setPaint(k: Paint) { this.stage.car.setPaint(k); }
  setView(v: ConfigView) { if (this.cfg) { this.cfg.view = v; this.cfg.instant = false; } }
  setYaw(rad: number, instant = false) { if (this.cfg) { this.cfg.yaw = rad; this.cfg.instant = instant; } }

  private cap(v: number) { return clamp(v, -HERO_DRAG_LIMIT * 3, HERO_DRAG_LIMIT * 3); }

  // ---- frame ---------------------------------------------------------------------------------------------------------
  private tick = (_t: number, deltaMs: number) => {
    if (this.disposed || this.stage.contextLost) return;
    const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1000));
    this.time += dt;
    const y = window.scrollY;
    const s = this.target;

    if (this.cfg) {
      Object.assign(s, SHOTS[('cfg' + this.cfg.view[0].toUpperCase() + this.cfg.view.slice(1)) as ShotName] ?? SHOTS.cfgFront34);
      s.yaw = this.cfg.yaw;
    } else if (this.scrollDriven) {
      this.rail.sample(y, s as unknown as Record<string, number>);
    }

    // occlusion: nothing to draw while an opaque stage covers the viewport
    let covered = false;
    if (!this.cfg && this.scrollDriven) for (const [a, b] of this.covers) if (y > a + 2 && y < b - 2) covered = true;
    if (covered !== this.covered) {
      this.covered = covered;
      this.wrap.style.visibility = covered ? 'hidden' : '';
    }
    if (covered) { this.callFrame(y, false); return; }

    // ease toward target
    const c = this.cur;
    let moved = this.first;
    const rate = this.cfg?.instant ? 40 : mqReduced.matches ? 30 : 5.2;
    for (const k of STATE_KEYS) {
      const t = s[k];
      const v = c[k];
      if (v === t) continue;
      const n = this.first ? t : damp(v, t, k === 'yaw' && this.cfg?.instant ? 40 : rate, dt);
      if (Math.abs(n - t) < 1e-4) { c[k] = t; moved ||= v !== t; } else { c[k] = n; moved = true; }
    }

    // pointer / idle breathing / touch-scroll drift
    const fine = isFine() && !mqReduced.matches;
    const heroW = clamp(1 - y / (window.innerHeight * 1.1)); // parallax is strongest on the opening
    let px = 0;
    let py = 0;
    if (!this.cfg && this.scrollDriven) {
      if (fine) { px = this.pt.x * (0.35 + 0.65 * heroW); py = this.pt.y * (0.35 + 0.65 * heroW); }
      else px = Math.sin(y * 0.0022) * 0.45; // touch: a slow scroll-linked sway instead of a pointer
      if (this.breathe && heroW > 0) px += Math.sin(this.time * 0.45) * 0.28 * heroW;
    }
    const pdx = damp(this.pd.x, px, 3.2, dt);
    const pdy = damp(this.pd.y, py, 3.2, dt);
    if (Math.abs(pdx - this.pd.x) > 1e-4 || Math.abs(pdy - this.pd.y) > 1e-4) moved = true;
    this.pd.x = pdx; this.pd.y = pdy;
    this.stage.pointer.x = pdx; this.stage.pointer.y = pdy;

    const drag = this.cfg ? 0 : HERO_DRAG_LIMIT * Math.tanh(this.dragRaw / HERO_DRAG_LIMIT);
    if (drag !== this.stage.dragYaw || this.dragDirty) { this.stage.dragYaw = drag; this.dragDirty = false; moved = true; }

    // hero opening modifiers
    const o = this.out;
    for (const k of STATE_KEYS) o[k] = c[k];
    const i = this.intro;
    if (i.k < 1 || i.beam > 0) {
      const k = i.k;
      o.envInt *= 0.04 + 0.96 * k;
      o.keyInt *= k * k;
      o.rimInt *= k;
      o.lamp *= 0.25 + 0.75 * k;
      o.dist *= 1 + (1 - k) * 0.16;
      o.az += (1 - k) * -0.2;
      o.beam = Math.max(o.beam, i.beam);
      o.beamX = i.beam > 0 ? i.beamX : o.beamX;
      moved = true;
    }

    const animated = o.flow > 0.01 || o.energy > 0.01 || (this.breathe && heroW > 0 && !this.cfg);
    const draw = moved || animated;
    if (draw) {
      this.stage.draw(dt, o);
      // page-level channels
      const bg = Math.round(o.bg * 500) / 500;
      if (bg !== this.lastBg) { this.lastBg = bg; root.style.setProperty('--bg', String(bg)); }
      const mask = Math.round(o.mask * 400) / 400;
      if (mask !== this.lastMask) {
        this.lastMask = mask;
        const sc = mask / 0.18;
        for (const el of this.letterbox) el.style.transform = `scaleY(${sc})`;
      }
    }
    this.first = false;
    this.lastY = y;
    this.callFrame(y, draw);
  };

  private callFrame(y: number, drew: boolean) {
    for (const f of this.onFrame) f(y, drew);
  }

  /** Where each scripted anchor lands on screen – used by the annotation layer. */
  get camera() { return this.stage.camera; }

  dispose() {
    this.disposed = true;
    this.stop();
    gsap.killTweensOf(this);
    for (const c of this.cleanups) c();
    this.cleanups.length = 0;
    this.stage.dispose();
  }
}
