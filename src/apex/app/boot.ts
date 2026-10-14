import { gsap, ScrollTrigger } from '../core/gsap';
import { $, $$, svh } from '../core/dom';
import { root, getMode, setStatic, mqReduced, storeGet, storeSet } from '../core/env';
import { collectSections, landingY } from './sections';
import { Preloader } from '../ui/preloader';
import { Header } from '../ui/header';
import { Cursor } from '../ui/cursor';
import { initMagnetic } from '../ui/magnetic';
import { Dialogs, initRegister } from '../ui/dialogs';
import { Configurator } from '../ui/configurator';
import { initNav } from '../ui/nav';
import type { ConfigProvider, ConfigScene } from './scene-api';
import type { Experience } from './experience';

declare global {
  interface Window { __apexBooted?: boolean; __apex?: { exp: Experience | null; ready: boolean; gsap: typeof gsap } }
}

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
};

/** Entry point: build the always-working UI first, then (if the device allows) bring the cinematic layer up behind the loader. */
export async function boot() {
  window.__apexBooted = true;
  window.__apex = { exp: null, ready: false, gsap }; // handle for QA scripts
  const sections = collectSections();
  const cine = getMode() === 'cine';
  if (cine) history.scrollRestoration = 'manual';

  const header = new Header(sections);
  const dialogs = new Dialogs();
  const reg = initRegister(() => config.paintLabel);
  let exp: Experience | null = null;
  let lite: ConfigScene | null | undefined;

  const provider: ConfigProvider = async () => {
    if (exp) return exp.director;
    if (lite !== undefined) return lite;
    if (!hasWebGL()) return (lite = null);
    const { createLiteHost } = await import('./lite-scene');
    return (lite = await createLiteHost());
  };
  const config = new Configurator(provider);
  config.onPaint = (name) => reg.setPaint(name);

  // ---- open/close actions (data-open="configurator|register|legal") --------------------------------------------
  const open = (what: string, opener: HTMLElement | null) => {
    if (header.isOpen) header.close(true);
    if (what === 'configurator') config.open(opener);
    else if (what === 'register') {
      reg.setPaint(config.paintLabel);
      dialogs.open('register', opener);
    } else if (what === 'legal') dialogs.open('legal', opener);
  };
  document.addEventListener('click', (e) => {
    const t = (e.target as Element).closest<HTMLElement>('[data-open]');
    if (!t || t.closest('#menu')) return;
    e.preventDefault();
    open(t.dataset.open!, t);
  });
  document.addEventListener('apex:open', ((e: CustomEvent<string>) => open(e.detail, header['toggle'] as HTMLElement)) as EventListener);
  document.getElementById('register')?.addEventListener('apex:closed', () => { reg.reset(); });
  initNav(() => { if (header.isOpen) header.close(true); });

  // Lite mode toggle (a plain preference; takes effect on reload)
  const liteBtn = $<HTMLButtonElement>('[data-lite-toggle]');
  if (liteBtn) {
    const lit = storeGet('apex:lite') === '1';
    liteBtn.setAttribute('aria-pressed', String(lit));
    const st = $('[data-lite-state]', liteBtn);
    if (st) st.textContent = lit ? 'On' : 'Off';
    liteBtn.addEventListener('click', () => {
      storeSet('apex:lite', lit ? null : '1');
      location.reload();
    });
  }

  // ---- static layout ------------------------------------------------------------------------------------------------
  if (!cine) {
    root.classList.remove('is-loading');
    new Preloader().dispose();
    scrollToHash();
    return;
  }

  // ---- cinematic layout ---------------------------------------------------------------------------------------------
  const pre = new Preloader();
  const cursor = new Cursor();
  const stopMagnetic = initMagnetic();
  pre.set(0.04);
  let cancelled = false;

  const toStatic = (why: string) => {
    cancelled = true;
    exp?.destroy();
    exp = null;
    window.__apex!.exp = null;
    setStatic(why);
    document.dispatchEvent(new Event('apex:mode'));
    cursor.destroy();
    stopMagnetic();
    gsap.set('.site-header', { clearProps: 'opacity' });
    pre.dispose();
    ScrollTrigger.getAll().forEach((t) => t.kill());
    header.update();
    history.scrollRestoration = 'auto';
  };
  mqReduced.addEventListener('change', () => { if (mqReduced.matches) toStatic('reduced-motion'); });

  const fonts = Promise.race([
    Promise.all(['650 1em "Archivo Variable"', '500 1em "Inter Tight Variable"', '500 1em "JetBrains Mono Variable"'].map((f) => document.fonts.load(f))),
    new Promise((r) => setTimeout(r, 3500)),
  ]);
  const init = (async () => {
    await fonts;
    pre.set(0.2);
    const mod = await import('./experience');
    pre.set(0.4);
    const e = await mod.createExperience({
      progress: (p) => pre.set(0.4 + p * 0.6),
      fallback: (why) => toStatic(why),
    });
    if (cancelled) { e.destroy(); return false; }
    exp = e;
    window.__apex!.exp = e;
    return true;
  })();

  // A hard ceiling: if the scene cannot be ready in time, the visitor gets the readable page rather than a stuck loader.
  const ok = await Promise.race([
    init.catch((err) => { console.error('[apex] cinematic layer failed:', err); return false; }),
    new Promise<boolean>((r) => setTimeout(() => r(false), 20000)),
  ]);
  if (!ok || !exp) {
    toStatic(cancelled ? 'context-lost' : 'load-failed');
    scrollToHash();
    return;
  }

  // direct navigation to a chapter: land there before the doors lift
  const hash = location.hash.slice(1);
  const y = hash ? landingY(hash) : null;
  if (y !== null && y > 0) window.scrollTo(0, y);
  ScrollTrigger.update();
  header.update();

  await pre.finish();
  if (!exp) return;
  (exp as Experience).playIntro(window.scrollY > svh() * 0.35);
  window.__apex!.ready = true;
  root.classList.add('is-ready');
}

function scrollToHash() {
  const id = location.hash.slice(1);
  if (!id) return;
  const el = document.getElementById(id);
  if (el) requestAnimationFrame(() => el.scrollIntoView());
}

export { $$ };
