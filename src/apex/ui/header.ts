import { gsap } from '../core/gsap';
import { $, $$, lockScroll, focusables, must } from '../core/dom';
import { getMode, mqReduced, mqNarrow } from '../core/env';
import { dur, ease, stagger } from '../core/motion';
import { activeSection, type Section } from '../app/sections';
import { scrollToId } from './nav';

/**
 * Site header: compacts on scroll, tracks the current chapter (nav highlight, HUD label, progress hairline),
 * and owns the full-screen menu with focus management.
 */
export class Header {
  private header = must('[data-header]');
  private menu = must('#menu');
  private toggle = must<HTMLButtonElement>('[data-menu-toggle]');
  private progress = must('[data-scroll-progress]');
  private hudIdx = $('[data-hud-idx]');
  private hudLabel = $('[data-hud-label]');
  private links = $$<HTMLAnchorElement>('.nav a[data-section]');
  private current = '';
  private open = false;
  private releaseTrap: (() => void) | null = null;
  private tl: gsap.core.Timeline | null = null;
  private lastFocus: HTMLElement | null = null;
  private raf = 0;
  private sections: Section[];

  constructor(sections: Section[]) {
    this.sections = sections;
    this.toggle.addEventListener('click', () => (this.open ? this.close() : this.openMenu()));
    this.menu.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        this.close();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.open) this.close();
    });
    // Menu links: close first, then travel – so the page is scrollable again when the move begins.
    this.menu.addEventListener('click', (e) => {
      const a = (e.target as Element).closest<HTMLElement>('[data-menu-link]');
      if (!a) return;
      const href = a.getAttribute('href');
      const opens = a.dataset.open;
      e.preventDefault();
      e.stopPropagation();
      this.close(true).then(() => {
        if (opens) document.dispatchEvent(new CustomEvent('apex:open', { detail: opens }));
        else if (href?.startsWith('#')) scrollToId(href.slice(1), { push: true });
      });
    });
    mqNarrow.addEventListener('change', () => {
      if (!mqNarrow.matches && this.open) this.close(true);
    });
    window.addEventListener('scroll', this.onScroll, { passive: true });
    window.addEventListener('resize', this.onScroll, { passive: true });
    this.update();
  }

  private onScroll = () => {
    if (this.raf) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      this.update();
    });
  };

  update() {
    const y = window.scrollY;
    this.header.classList.toggle('is-compact', y > 60);
    const sec = activeSection(this.sections);
    this.header.classList.toggle('is-solid', sec.id === 'specs' || sec.id === 'footer');
    const max = document.documentElement.scrollHeight - window.innerHeight;
    this.progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    if (sec.id !== this.current) {
      this.current = sec.id;
      for (const a of this.links) {
        const ids = (a.dataset.section ?? '').split(',');
        if (ids.includes(sec.id)) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }
      this.setHud(sec);
    }
  }

  private setHud(sec: Section) {
    if (!this.hudIdx || !this.hudLabel || getMode() !== 'cine') return;
    const idx = this.hudIdx;
    const label = this.hudLabel;
    const text = sec.id === 'footer' ? '—' : sec.idx || '—';
    if (idx.textContent === text && label.textContent === sec.label) return;
    gsap.killTweensOf([idx, label]);
    gsap.to([idx, label], {
      opacity: 0, y: -6, duration: 0.18, ease: ease.in,
      onComplete: () => {
        idx.textContent = text;
        label.textContent = sec.label;
        gsap.fromTo([idx, label], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: dur.ui, ease: ease.out, stagger: 0.04 });
      },
    });
  }

  get isOpen() { return this.open; }

  openMenu() {
    if (this.open) return;
    this.open = true;
    this.lastFocus = document.activeElement as HTMLElement | null;
    this.menu.hidden = false;
    this.toggle.setAttribute('aria-expanded', 'true');
    this.toggle.querySelector('.menu-btn__label')!.textContent = 'Close';
    lockScroll(true);
    // The toggle stays above the overlay as its close control, so it joins the focus cycle (after the menu items).
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !this.open) return;
      const items = [...focusables(this.menu), this.toggle];
      const first = items[0];
      const last = items[items.length - 1];
      const cur = document.activeElement;
      if (e.shiftKey && cur === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && cur === last) { e.preventDefault(); first.focus(); }
      else if (!items.includes(cur as HTMLElement)) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    this.releaseTrap = () => document.removeEventListener('keydown', onKey);
    this.header.style.zIndex = '25';
    const items = $$('.menu__list li', this.menu);
    const fast = mqReduced.matches;
    this.tl?.kill();
    this.tl = gsap.timeline();
    this.tl
      .fromTo(this.menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: fast ? 0 : dur.large * 0.8, ease: ease.io })
      .from(items, { yPercent: 40, opacity: 0, duration: fast ? 0 : dur.reveal * 0.8, stagger: fast ? 0 : stagger.items, ease: ease.out }, fast ? 0 : 0.25)
      .from('.menu__eyebrow, .menu__foot', { opacity: 0, duration: fast ? 0 : 0.5 }, fast ? 0 : 0.5);
    (this.menu.querySelector('a, button') as HTMLElement | null)?.focus({ preventScroll: true });
  }

  close(skipFocusRestore = false): Promise<void> {
    if (!this.open) return Promise.resolve();
    this.open = false;
    this.toggle.setAttribute('aria-expanded', 'false');
    this.toggle.querySelector('.menu-btn__label')!.textContent = 'Menu';
    this.releaseTrap?.();
    this.releaseTrap = null;
    this.tl?.kill();
    const fast = mqReduced.matches;
    return new Promise((resolve) => {
      this.tl = gsap.timeline({
        onComplete: () => {
          this.menu.hidden = true;
          gsap.set(this.menu, { clearProps: 'clipPath' });
          gsap.set($$('.menu__list li, .menu__eyebrow, .menu__foot', this.menu), { clearProps: 'all' });
          this.header.style.zIndex = '';
          lockScroll(false);
          if (!skipFocusRestore) (this.lastFocus ?? this.toggle).focus({ preventScroll: true });
          resolve();
        },
      });
      this.tl.to(this.menu, { clipPath: 'inset(0 0 100% 0)', duration: fast ? 0 : dur.large * 0.6, ease: ease.io });
    });
  }
}
