import { gsap } from '../core/gsap';
import { getMode, mqReduced } from '../core/env';
import { landingY } from '../app/sections';
import { dur } from '../core/motion';

/** Smoothly travel to a chapter. Native smooth-scroll is avoided so the duration scales with distance and can be interrupted. */
export function scrollToId(id: string, opts: { push?: boolean } = {}) {
  const y = landingY(id);
  if (y === null) return;
  if (opts.push) {
    try { history.pushState(null, '', '#' + id); } catch { /* history unavailable (sandboxed frame) */ }
  }
  const el = document.getElementById(id);
  if (getMode() !== 'cine' || mqReduced.matches) {
    // Static layout: let the browser align the section, then offset for the fixed header.
    window.scrollTo({ top: y, behavior: 'auto' });
    if (el && getMode() !== 'cine') el.focus?.({ preventScroll: true });
    return;
  }
  const dist = Math.abs(window.scrollY - y);
  gsap.to(window, {
    scrollTo: { y, autoKill: true },
    duration: Math.min(2.6, Math.max(0.9, 0.7 + dist / 3800)),
    ease: 'power3.inOut',
    overwrite: true,
  });
}

/** Hook up every in-page link, plus back/forward and direct-hash navigation. */
export function initNav(onNavigate: () => void) {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || a.hasAttribute('data-open')) return;
    const id = a.getAttribute('href')!.slice(1);
    if (!id || !document.getElementById(id)) return;
    e.preventDefault();
    onNavigate();
    scrollToId(id, { push: true });
  });
  window.addEventListener('popstate', () => {
    const id = location.hash.slice(1);
    if (id) scrollToId(id);
    else gsap.to(window, { scrollTo: 0, duration: dur.large, ease: 'power3.inOut' });
  });
}
