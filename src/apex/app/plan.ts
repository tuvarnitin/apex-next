import { Rail, type Span } from '../core/rail';
import { SHOTS, type ShotName } from '../scene/shots';
import type { SceneState } from '../scene/state';
import { pinRange } from './sections';
import { pageTop, svh } from '../core/dom';

type Shot = ShotName | SceneState;
const HALF_PI = Math.PI / 2;

/** Scroll range of a chapter's pinned stage. */
const pin = (id: string): Span => {
  const el = document.getElementById(id) as HTMLElement;
  return { range: () => pinRange(el) };
};

/**
 * The film's camera script. Every chapter lists keyframes by its own progress; the Rail resolves them to scroll positions
 * and glides between them, so the last key of one chapter blends into the first of the next with no cut.
 * (Where two chapters meet at the same position the later chapter's first key wins – hence the repeated shots.)
 */
export function buildPlan(): { rail: Rail; covers: [number, number][] } {
  const rail = new Rail();
  const K = (id: string, p: number, shot: Shot, extra: Partial<SceneState> = {}) => {
    const s = typeof shot === 'string' ? SHOTS[shot] : shot;
    rail.at(pin(id), p, { ...s, ...extra } as unknown as Record<string, number>);
  };
  const M = (id: string, p: number, mask: number) => rail.at(pin(id), p, { mask });

  // 00 opening → brand
  K('hero', 0, 'heroDark');
  K('hero', 0.12, 'heroDark'); // hold: only the lamps are visible at rest
  K('hero', 0.6, 'heroRise');
  K('hero', 1, 'heroExit');
  K('brand', 0, 'heroExit');
  K('brand', 0.5, 'brand');
  K('brand', 0.82, 'brandEnd');

  // 01 / form: front, side, rear
  K('form', 0, 'formFront34');
  K('form', 0.14, 'formFront');
  K('form', 0.28, 'formFront');
  K('form', 0.5, 'formSide');
  K('form', 0.62, 'formSide');
  K('form', 0.8, 'formRear34');
  K('form', 0.9, 'formEnd');

  // 02 / motion: eight camera moves with holds, framed by letterbox bars
  const seq: ShotName[] = ['seq1', 'seq2', 'seq3', 'seq4', 'seq5', 'seq6', 'seq7', 'seq8'];
  seq.forEach((n, i) => {
    const c = (i + 0.5) / 8;
    if (i === 0) { K('sequence', 0, n); K('sequence', 0.085, n); }
    else if (i === 7) { K('sequence', 0.915, n); K('sequence', 1, n); }
    else { K('sequence', c - 0.032, n); K('sequence', c + 0.032, n); }
  });
  M('sequence', 0, 0);
  M('sequence', 0.07, 0.18);
  M('sequence', 0.93, 0.18);
  M('sequence', 1, 0);

  // 03 / assembly: part, hold, return
  K('assembly', 0, 'assembled');
  K('assembly', 0.18, 'assembled');
  K('assembly', 0.5, 'exploded');
  K('assembly', 0.72, 'exploded');
  K('assembly', 0.9, 'assembled');

  // engineering stories – each drifts slowly so the frame is never dead
  K('aero', 0, 'aero');
  K('aero', 0.88, 'aero', { az: HALF_PI + 0.14 });
  K('light', 0, 'light');
  K('light', 0.88, 'light', { az: SHOTS.light.az + 0.12 });
  K('electric', 0, 'electric');
  K('electric', 0.88, 'electric', { az: SHOTS.electric.az + 0.14 });

  K('performance', 0, 'perf');
  K('performance', 0.9, 'perf');

  // 08 / design – the canvas is covered; the camera readies itself for the cabin underneath
  K('exterior', 0, 'perf');
  K('exterior', 0.92, 'cabinOut');

  // 09 / cabin: outside → in. The aperture closes as the exterior goes dark and opens on the cockpit.
  K('interior', 0, 'cabinOut');
  K('interior', 0.2, 'cabinOut');
  K('interior', 0.62, 'cabinEye');
  K('interior', 0.9, 'cabinEye');
  M('interior', 0, 0);
  M('interior', 0.3, 0);
  M('interior', 0.46, 0.44);
  M('interior', 0.66, 0);

  // intermission: only the tail light
  K('intermission', 0, 'inter');
  K('intermission', 0.88, 'inter', { az: SHOTS.inter.az + 0.22, tx: SHOTS.inter.tx + 0.5 });
  M('intermission', 0, 0);
  M('intermission', 0.14, 0.18);
  M('intermission', 0.8, 0.18);
  M('intermission', 1, 0);

  // final reveal: darkness → light sweep → the car
  K('final', 0, 'finalDark');
  K('final', 0.2, 'finalDark');
  K('final', 0.34, 'finalSweep', { beamX: -2.0 });
  K('final', 0.6, 'finalSweep', { beamX: 2.0 });
  K('final', 0.8, 'final');
  K('final', 1, 'final');

  rail.build();

  // Where an opaque section completely hides the canvas, we stop drawing it.
  const covers: [number, number][] = [];
  const hx = document.getElementById('exterior');
  if (hx && hx.offsetHeight > svh()) covers.push(pinRange(hx));
  const specs = document.getElementById('specs');
  if (specs) { const t = pageTop(specs); covers.push([t, t + specs.offsetHeight - svh()]); }
  return { rail, covers };
}
