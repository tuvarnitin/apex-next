import { gsap, ScrollTrigger, SplitText } from '../core/gsap';
import { $, $$, svh } from '../core/dom';
import { isNarrow } from '../core/env';
import { dur, ease } from '../core/motion';
import { fadeOut, fadeUp, revealLines } from '../core/text';
import { clamp, smoothstep } from '../core/math';
import { formatNumber } from '../core/format';
import type { Director } from './director';

type Tl = gsap.core.Timeline;

const SHOT_TITLES = [
  'Light signature', 'Bonnet', 'Side panel', 'Wheel & brake', 'Carbon surface', 'Rear light signature', 'Rear three-quarter', 'Full vehicle',
];

let metricsDone = false;

/** One scrubbed timeline per chapter, running over that chapter's pinned scroll range (progress 0..1). */
function chapter(id: string, onProgress?: (p: number) => void): Tl {
  const el = document.getElementById(id)!;
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.5,
      invalidateOnRefresh: true,
      onUpdate: onProgress ? (self) => onProgress(self.progress) : undefined,
      onRefresh: onProgress ? (self) => onProgress(self.progress) : undefined,
    },
  });
  tl.set({}, {}, 1); // pad to exactly 1 so positions read as progress
  return tl;
}

export interface BuildOptions {
  /** play the opening sequence (first build only) */
  intro: boolean;
  dir: Director;
}

export interface Built {
  ctx: gsap.Context;
  intro: Tl | null;
}

/** Build every DOM animation for the cinematic layout. Called again after a width change. */
export function buildChapters(opts: BuildOptions): Built {
  let intro: Tl | null = null;
  const ctx = gsap.context(() => {
    if (opts.intro) intro = heroIntro(opts.dir);
    hero();
    brand();
    form();
    sequence();
    assembly();
    for (const id of ['aero', 'light', 'electric']) story(id);
    performance();
    exterior();
    interior();
    specs();
    intermission();
    final();
    footer();
    // the outlined wordmark drifts slowly against the page
    gsap.to('.backdrop__word', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: 'main', start: 'top top', end: 'bottom bottom', scrub: true } });
  });
  return { ctx, intro };
}

// ------------------------------------------------------------------------------------------------------------------------
function heroIntro(dir: Director): Tl {
  const tl = gsap.timeline({ paused: true, defaults: { ease: ease.out } });
  const letters = $$('.backdrop__word span');
  const ui = $$('[data-hero-ui] [data-reveal]');
  dir.intro.k = 0;
  dir.intro.beam = 0;
  gsap.set(letters, { opacity: 0, yPercent: 14 });
  gsap.set(ui, { opacity: 0, y: 18 });
  gsap.set('.site-header', { opacity: 0 });
  const split = SplitText.create('[data-hero-title]', { type: 'lines', mask: 'lines', linesClass: 'ln' });
  gsap.set(split.lines, { yPercent: 115 });

  tl.to('.site-header', { opacity: 1, duration: 1, ease: 'power2.out' }, 0.9)
    // 0.4–1.2 · the wordmark
    .to(letters, { opacity: 1, yPercent: 0, duration: 1.3, stagger: 0.08 }, 0.4)
    // 0.6–2.4 · a narrow beam crosses the bodywork, then the studio comes up around it
    .to(dir.intro, { beam: 1, duration: 0.35, ease: 'power2.out' }, 0.6)
    .fromTo(dir.intro, { beamX: -2.8 }, { beamX: 2.8, duration: 1.6, ease: 'power2.inOut' }, 0.7)
    .to(dir.intro, { beam: 0, duration: 0.5, ease: 'power2.in' }, 2.0)
    .to(dir.intro, { k: 1, duration: 1.5, ease: 'power2.inOut' }, 0.9)
    // 1.2–2.2 · headline, line by line
    .to(split.lines, { yPercent: 0, duration: 1.15, stagger: 0.12 }, 1.2)
    // 1.8–2.6 · supporting information, scroll cue last
    .to(ui, { opacity: 1, y: 0, duration: 0.9, stagger: 0.11 }, 1.8);
  return tl;
}

function hero() {
  const tl = chapter('hero');
  tl.to('[data-hero-ui]', { autoAlpha: 0, yPercent: -7, duration: 0.3, ease: 'power2.in' }, 0.1);
}

function brand() {
  const tl = chapter('brand');
  const title = $('[data-brand-title]');
  revealLines(tl, title, 0.1, 0.16, 0.06);
  fadeUp(tl, $$('[data-brand-copy]'), 0.3, 0.12, 22, 0.05);
  fadeUp(tl, $$('#brand [data-corner]'), 0.18, 0.1, 10, 0.03);
  fadeOut(tl, ['[data-brand-title]', ...$$('[data-brand-copy]'), ...$$('#brand [data-corner]')], 0.88, 0.1);
}

function form() {
  const ticks = $$('[data-tick]');
  const beats = $$('[data-beat]');
  const starts = [0.04, 0.28, 0.53, 0.78];
  const on = (p: number) => {
    const i = p < 0.26 ? 0 : p < 0.51 ? 1 : p < 0.76 ? 2 : 3;
    ticks.forEach((t, j) => t.classList.toggle('is-on', j === i));
  };
  const tl = chapter('form', on);
  fadeUp(tl, '[data-form-label]', 0.0, 0.05, 12);
  beats.forEach((b, i) => {
    const s = starts[i];
    tl.fromTo(b, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.06, ease: 'power2.out' }, s);
    tl.to(b, { opacity: 0, y: -18, duration: 0.05, ease: 'power2.in' }, i === beats.length - 1 ? 0.95 : s + 0.17);
  });
  fadeOut(tl, ['[data-form-label]', '.ticks'], 0.94, 0.05, 0);
}

function sequence() {
  const reel = $$('.reel li');
  for (const li of reel) if (!li.firstElementChild) li.append(document.createElement('i'));
  const bars = reel.map((li) => li.firstElementChild as HTMLElement);
  const n = $('[data-shot-n]');
  const t = $('[data-shot-t]');
  let last = -1;
  const update = (p: number) => {
    const x = clamp(p) * 8;
    bars.forEach((b, i) => (b.style.transform = `scaleX(${clamp(x - i)})`));
    const idx = Math.min(7, Math.floor(x));
    if (idx !== last && n && t) {
      last = idx;
      n.textContent = String(idx + 1).padStart(2, '0');
      t.textContent = SHOT_TITLES[idx];
    }
  };
  const tl = chapter('sequence', update);
  fadeUp(tl, ['.seq__shot', '.reel'], 0.01, 0.05, 0);
  const caps: [string, number, number][] = [['0', 0.03, 0.17], ['1', 0.4, 0.55], ['2', 0.87, 0.94]];
  for (const [k, a, b] of caps) {
    const el = $(`[data-cap="${k}"]`);
    revealLines(tl, el, a, 0.06, 0.012);
    tl.to(el, { opacity: 0, duration: 0.03 }, b);
  }
  fadeOut(tl, ['.seq__shot', '.reel'], 0.965, 0.03, 0);
}

function assembly() {
  const stateEl = $('[data-assm-state]');
  const bar = $('.assm__state');
  let label = '';
  const update = (p: number) => {
    const next = p < 0.17 ? 'Assembled' : p < 0.5 ? 'Separating' : p < 0.72 ? 'Exploded' : p < 0.9 ? 'Reassembling' : 'Assembled';
    if (next !== label && stateEl) { label = next; stateEl.textContent = next; }
    const e = p < 0.18 ? 0 : p < 0.5 ? smoothstep(0.18, 0.5, p) : p < 0.72 ? 1 : 1 - smoothstep(0.72, 0.9, p);
    bar?.style.setProperty('--p', e.toFixed(3));
  };
  const tl = chapter('assembly', update);
  fadeUp(tl, '[data-assm-k]', 0.0, 0.05, 12);
  revealLines(tl, $('[data-assm-title]'), 0.01, 0.09, 0.04);
  fadeUp(tl, '[data-assm-lede]', 0.06, 0.08, 16);
  fadeUp(tl, $$('[data-assm-index] > div'), 0.1, 0.06, 14, 0.015);
  fadeUp(tl, '.assm__state', 0.04, 0.06, 0);
  fadeOut(tl, ['.assm__head', '[data-assm-index]', '.assm__state'], 0.92, 0.06, 0);
}

function story(id: string) {
  const sec = document.getElementById(id)!;
  const tl = chapter(id);
  fadeUp(tl, $('[data-story-k]', sec), 0.0, 0.06, 12);
  revealLines(tl, $('[data-story-title]', sec), 0.02, 0.14, 0.05);
  fadeUp(tl, $$('[data-story-p]', sec), 0.12, 0.1, 18, 0.05);
  fadeOut(tl, $('.story__copy', sec), 0.9, 0.07, -10);
}

function performance() {
  const sec = document.getElementById('performance')!;
  const tl = chapter('performance');
  fadeUp(tl, '[data-perf-k]', 0.0, 0.08, 12);
  revealLines(tl, $('[data-perf-title]'), 0.03, 0.16, 0.06);

  if (metricsDone) return;
  const metrics = $$('[data-metric]', sec);
  const rule = $('[data-perf-rule]', sec);
  const note = $('[data-perf-note]', sec);
  const run = gsap.timeline({ paused: true, onComplete: () => { metricsDone = true; } });
  gsap.set(metrics, { opacity: 0 });
  gsap.set(rule, { scaleX: 0 });
  gsap.set(note, { opacity: 0 });
  metrics.forEach((m, i) => {
    const v = $('[data-count]', m)!;
    const unit = $('[data-unit]', m);
    const labels = $$('[data-label]', m);
    const final = Number(m.dataset.value);
    const decimals = Number(m.dataset.dec ?? 0);
    const group = m.dataset.group === '1';
    const o = { v: 0 };
    v.textContent = formatNumber(0, decimals, group);
    const at = i * 0.3;
    run
      .fromTo(m, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, at)
      .to(o, {
        v: final, duration: 1.5, ease: 'power3.out',
        onUpdate: () => { v.textContent = formatNumber(o.v, decimals, group); },
        onComplete: () => { v.textContent = formatNumber(final, decimals, group); }, // lands on the exact figure
      }, at + 0.1)
      .fromTo(unit, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.45, ease: 'power2.out' }, at + 1.2)
      .fromTo(labels, { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.08 }, at + 0.55);
  });
  run.to(rule, { scaleX: 1, duration: 1.1, ease: 'power3.inOut' }, '>-0.5').to(note, { opacity: 1, duration: 0.6 }, '<+0.3');
  // Fires once. A fast scroll past the section still completes the count; it is never restarted.
  // (Chapters overlap, so the section's top enters long before its stage is pinned – wait for the pin.)
  ScrollTrigger.create({ trigger: sec, start: 'top top', once: true, onEnter: () => run.play() });
}

function exterior() {
  const sec = document.getElementById('exterior')!;
  const track = $('[data-hx-track]', sec)!;
  const panels = $$('[data-panel]', sec);
  const head = $('.hx__head', sec)!;

  if (isNarrow()) {
    sec.style.removeProperty('--hx-len');
    gsap.set(head.children, { opacity: 0, y: 20 });
    ScrollTrigger.create({ trigger: head, start: 'top 85%', once: true, onEnter: () => gsap.to(head.children, { opacity: 1, y: 0, duration: dur.reveal, stagger: 0.08, ease: ease.out }) });
    for (const p of panels) {
      const img = $('.panel__img, .panel__mats', p);
      const txt = $('.panel__txt', p);
      gsap.set(img, { clipPath: 'inset(0 0 100% 0)' });
      gsap.set(txt, { opacity: 0, y: 18 });
      ScrollTrigger.create({
        trigger: p, start: 'top 82%', once: true,
        onEnter: () => {
          gsap.to(img, { clipPath: 'inset(0 0 0% 0)', duration: dur.large, ease: ease.io });
          gsap.to(txt, { opacity: 1, y: 0, duration: dur.reveal, delay: 0.25, ease: ease.out });
        },
      });
    }
    return;
  }

  // Desktop: vertical scroll drives a horizontal track 1:1, so the section is exactly as tall as the distance travelled.
  gsap.set(track, { x: 0 });
  const stage = $('.hx', sec)!;
  const last = panels[panels.length - 1];
  const gutter = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gut')) || 48;
  const stageLeft = stage.getBoundingClientRect().left;
  const dist = Math.max(0, last.getBoundingClientRect().right - stageLeft + gutter - window.innerWidth);
  sec.style.setProperty('--hx-len', `${Math.round(svh() + dist)}px`);

  const travel = gsap.to(track, {
    x: -dist, ease: 'none',
    scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
  });
  gsap.to('[data-hx-bar]', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: true } });
  gsap.to(head, { xPercent: -14, opacity: 0.0, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => `+=${Math.round(dist * 0.35)}`, scrub: true } });

  panels.forEach((p) => {
    const imgBox = $('.panel__img, .panel__mats', p)!;
    const txt = $('.panel__txt', p)!;
    const img = $('.panel__img img', p);
    gsap.set(imgBox, { clipPath: 'inset(0 100% 0 0)' });
    gsap.set(txt, { opacity: 0, y: 18 });
    // panels already in view at rest are revealed as the section arrives; the rest as they slide in
    const inView = p.getBoundingClientRect().left < window.innerWidth * 0.9;
    const st = inView
      ? { trigger: sec, start: 'top 55%', toggleActions: 'play none none reverse' }
      : { trigger: p, containerAnimation: travel, start: 'left 88%', toggleActions: 'play none none reverse' };
    const reveal = gsap.timeline({ scrollTrigger: st as ScrollTrigger.Vars });
    reveal
      .to(imgBox, { clipPath: 'inset(0 0% 0 0)', duration: dur.large, ease: ease.io }, 0)
      .to(txt, { opacity: 1, y: 0, duration: dur.reveal, ease: ease.out }, 0.3);
    if (img) {
      gsap.fromTo(img, { scale: 1.14, xPercent: -4 }, {
        scale: 1.14, xPercent: 4, ease: 'none',
        scrollTrigger: { trigger: p, containerAnimation: travel, start: 'left right', end: 'right left', scrub: true },
      });
    }
  });
}

function interior() {
  const tl = chapter('interior');
  fadeUp(tl, '[data-cabin-k]', 0.34, 0.06, 12);
  revealLines(tl, $('[data-cabin-title]'), 0.36, 0.14, 0.06);
  fadeUp(tl, $$('[data-cabin-p]'), 0.5, 0.12, 18, 0.06);
  fadeUp(tl, $$('.matlist li'), 0.6, 0.08, 10, 0.03);
}

function specs() {
  const head = $$('.specs__head > *');
  const cols = $$('.specs__grid section');
  gsap.set([...head, ...cols], { opacity: 0, y: 36 });
  ScrollTrigger.batch([...head, ...cols], {
    start: 'top 90%', once: true,
    onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 1, stagger: 0.09, ease: ease.out, overwrite: true }),
  });
}

function intermission() {
  const tl = chapter('intermission');
  revealLines(tl, $('[data-inter-title]'), 0.22, 0.2, 0.08);
  fadeOut(tl, '[data-inter-title]', 0.8, 0.12, -12);
}

function final() {
  const tl = chapter('final');
  revealLines(tl, $('[data-final-title]'), 0.56, 0.16, 0.07);
  fadeUp(tl, '[data-final-p]', 0.66, 0.1, 18);
  tl.fromTo('[data-final-cta]', { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.1, ease: 'power2.out' }, 0.72);
  fadeUp(tl, '[data-final-sig]', 0.84, 0.1, 0);
}

function footer() {
  const word = $('.foot__brand');
  if (!word) return;
  gsap.set(word, { yPercent: 18, opacity: 0 });
  ScrollTrigger.create({ trigger: word, start: 'top 95%', once: true, onEnter: () => gsap.to(word, { yPercent: 0, opacity: 1, duration: 1.6, ease: ease.out }) });
}
