import { gsap, ScrollTrigger } from '../core/gsap';
import { $, must, svh } from '../core/dom';
import { root } from '../core/env';
import { collectSections } from './sections';
import { Director } from './director';
import { buildPlan } from './plan';
import { buildChapters, type Built } from './chapters';
import { Notes } from './notes';

export interface Experience {
  director: Director;
  /** play the opening sequence; resolves when the hero is composed */
  playIntro(skip: boolean): void;
  rebuild(): void;
  destroy(): void;
}

export interface Hooks {
  progress(p: number): void;
  /** called if the 3D scene dies (context lost) and the page must fall back to the static layout */
  fallback(why: string): void;
}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

/**
 * The cinematic experience: the 3D stage, the scroll director, every chapter timeline and the annotation layer.
 * Lives in its own lazily-loaded chunk so the static page never pays for Three.js.
 */
export async function createExperience(hooks: Hooks): Promise<Experience> {
  const sections = collectSections();
  for (const s of sections) if (s.el.dataset.len) s.el.style.setProperty('--len', s.el.dataset.len);

  await nextFrame();
  const canvas = must<HTMLCanvasElement>('#stage');
  const dir = new Director(canvas);
  dir.onContextLost = () => hooks.fallback('context-lost');
  hooks.progress(0.62);
  await nextFrame();

  let built: Built | null = null;
  let notes: Notes | null = null;
  let introTl: gsap.core.Timeline | null = null;
  let introStarted = false;

  const layout = () => {
    // chapters first (they size the horizontal section), then re-measure, then resolve the camera plan
    built = buildChapters({ intro: !introStarted && !introTl, dir });
    if (built.intro) introTl = built.intro;
    ScrollTrigger.refresh();
    const plan = buildPlan();
    dir.setRail(plan.rail);
    dir.covers = plan.covers;
    if (!notes) {
      notes = new Notes(dir, sections.map((s) => s.el));
      dir.onFrame.push((y, drew) => notes!.update(y));
    } else notes.measure();
  };

  layout();
  hooks.progress(0.82);
  dir.bindHeroDrag(must('[data-drag-hero]'), () => {
    gsap.to('[data-hint-drag]', { opacity: 0, duration: 0.4, overwrite: true });
  });
  // draw one real frame so shaders are compiled before the doors lift
  dir.start();
  await nextFrame();
  await nextFrame();
  hooks.progress(1);

  // rebuild when the width changes (line breaks, horizontal travel and pin lengths all depend on it)
  let lastW = window.innerWidth;
  let timer = 0;
  const onResize = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (window.innerWidth === lastW) return; // height-only changes (mobile browser chrome) need nothing
      lastW = window.innerWidth;
      exp.rebuild();
    }, 220);
  };
  window.addEventListener('resize', onResize);

  const exp: Experience = {
    director: dir,
    playIntro(skip) {
      introStarted = true;
      if (skip || !introTl) {
        // arrived mid-page (hash link / reload): show everything composed, no ceremony
        introTl?.progress(1);
        dir.intro.k = 1;
        dir.intro.beam = 0;
        return;
      }
      introTl.play(0);
    },
    rebuild() {
      if (introTl && introTl.progress() < 1) introTl.progress(1);
      built?.ctx.revert(); // reverting rewinds plain-object tweens too, so the intro values are restored afterwards
      dir.intro.k = 1;
      dir.intro.beam = 0;
      layout();
    },
    destroy() {
      clearTimeout(timer);
      window.removeEventListener('resize', onResize);
      built?.ctx.revert();
      introTl?.kill();
      ScrollTrigger.getAll().forEach((t) => t.kill());
      dir.dispose();
      root.style.removeProperty('--bg');
      for (const el of document.querySelectorAll<HTMLElement>('.chapter')) el.style.removeProperty('--len');
      document.getElementById('exterior')?.style.removeProperty('--hx-len');
      for (const i of document.querySelectorAll<HTMLElement>('.letterbox i')) i.style.transform = '';
      $('.viewport3d')?.removeAttribute('style');
    },
  };
  return exp;
}

export { svh };
