import { $$, pageTop, svh } from '../core/dom';
import { getMode } from '../core/env';

export interface Section {
  id: string;
  el: HTMLElement;
  idx: string;
  label: string;
  pin: boolean;
}

/** Every chapter in document order, plus the footer. */
export function collectSections(): Section[] {
  const list: Section[] = $$<HTMLElement>('.chapter[id]').map((el) => ({
    id: el.id,
    el,
    idx: el.dataset.idx ?? '',
    label: el.dataset.label ?? '',
    pin: el.classList.contains('chapter--pin'),
  }));
  const foot = document.getElementById('footer');
  if (foot) list.push({ id: 'footer', el: foot, idx: '', label: 'APEX AUTOMOTIVE', pin: false });
  return list;
}

/** Scroll range, in document px, over which a chapter's stage is pinned (cinematic mode). */
export function pinRange(el: HTMLElement): [number, number] {
  const top = pageTop(el);
  return [top, top + Math.max(1, el.offsetHeight - svh())];
}

/** Where a visitor should land when navigating to a chapter – the moment its content is composed. */
const LAND: Record<string, number> = {
  hero: 0,
  brand: 0.42,
  form: 0.04,
  sequence: 0.02,
  assembly: 0.04,
  aero: 0.4,
  light: 0.4,
  electric: 0.4,
  performance: 0.72,
  exterior: 0,
  interior: 0.62,
  specs: 0,
  intermission: 0.5,
  final: 0.9,
};

export function landingY(id: string): number | null {
  const el = document.getElementById(id);
  if (!el) return null;
  if (getMode() !== 'cine') return pageTop(el);
  const sec = el as HTMLElement;
  if (id === 'footer' || id === 'specs') return pageTop(sec) - (id === 'specs' ? 0 : 0);
  const [a, b] = pinRange(sec);
  return Math.round(a + (b - a) * (LAND[id] ?? 0));
}

/** The chapter currently "in charge": the last one whose start has reached the viewport. */
export function activeSection(list: Section[]): Section {
  const cine = getMode() === 'cine';
  const line = cine ? 2 : window.innerHeight * 0.4;
  let cur = list[0];
  for (const s of list) {
    if (s.el.getBoundingClientRect().top <= line) cur = s;
  }
  return cur;
}
