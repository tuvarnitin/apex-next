import * as THREE from 'three';
import { $, $$ } from '../core/dom';
import { smoothstep, clamp } from '../core/math';
import type { Director } from './director';
import { pinRange } from './sections';
import { mqNarrow } from '../core/env';

const NS = 'http://www.w3.org/2000/svg';

interface Note {
  el: HTMLElement;
  anchor: string;
  dx: number;
  dy: number;
  win: [number, number, number, number];
  g: SVGGElement;
  line: SVGPolylineElement;
  dot: SVGCircleElement;
  pulse: SVGCircleElement;
  w: number;
  h: number;
}
interface Layer {
  section: HTMLElement;
  notes: Note[];
  range: [number, number];
}

/**
 * Technical annotations: each note is pinned to a named point on the car (which follows the part when it is exploded),
 * connected with a hairline leader, and faded by chapter progress so it always belongs to the moment on screen.
 */
export class Notes {
  private layers: Layer[] = [];
  private v = new THREE.Vector3();
  private p = { x: 0, y: 0, z: 0 };

  constructor(private dir: Director, sections: HTMLElement[]) {
    for (const section of sections) {
      const svg = $<SVGSVGElement>('.notes__svg', section);
      const els = $$<HTMLElement>('.note', section);
      if (!svg || !els.length) continue;
      const notes: Note[] = els.map((el) => {
        const g = document.createElementNS(NS, 'g');
        const line = document.createElementNS(NS, 'polyline');
        const dot = document.createElementNS(NS, 'circle');
        const pulse = document.createElementNS(NS, 'circle');
        dot.setAttribute('r', '3');
        pulse.setAttribute('r', '3');
        pulse.setAttribute('class', 'pulse');
        g.append(line, pulse, dot);
        svg.append(g);
        const win = (el.dataset.at ?? '0,0.1,0.9,1').split(',').map(Number) as [number, number, number, number];
        return { el, anchor: el.dataset.anchor ?? '', dx: Number(el.dataset.dx ?? 0), dy: Number(el.dataset.dy ?? 0), win, g, line, dot, pulse, w: 0, h: 0 };
      });
      this.layers.push({ section, notes, range: [0, 1] });
    }
    this.measure();
  }

  /** Recompute chapter ranges and label sizes (after a layout change). */
  measure() {
    for (const l of this.layers) {
      l.range = pinRange(l.section);
      for (const n of l.notes) {
        n.w = n.el.offsetWidth;
        n.h = n.el.offsetHeight;
      }
    }
  }

  update(y: number) {
    const car = this.dir.stage.car;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const k = mqNarrow.matches ? 0.55 : 1;
    for (const l of this.layers) {
      const [a, b] = l.range;
      const p = (y - a) / (b - a);
      const live = p > -0.02 && p < 1.02;
      for (const n of l.notes) {
        let alpha = 0;
        if (live) {
          const [i0, i1, o0, o1] = n.win;
          alpha = smoothstep(i0, i1, p) * (1 - smoothstep(o0, o1, p));
        }
        if (alpha < 0.003 || !car.anchorWorld(n.anchor, this.v)) {
          if (n.g.style.display !== 'none') { n.g.style.display = 'none'; n.el.style.opacity = '0'; }
          continue;
        }
        this.dir.stage.project(this.v, this.p);
        const ax = this.p.x;
        const ay = this.p.y;
        const onScreen = this.p.z < 1 && ax > 8 && ax < vw - 8 && ay > 8 && ay < vh - 8;
        if (!onScreen) {
          n.g.style.display = 'none';
          n.el.style.opacity = '0';
          continue;
        }
        let dx = n.dx * k;
        const dy = n.dy * k;
        // keep the label inside the frame, flipping to the other side rather than clipping
        const w = Math.min(n.w || 200, 248);
        if (ax + dx + w > vw - 14 && dx > 0) dx = -Math.abs(dx);
        if (ax + dx - w < 14 && dx < 0) dx = Math.abs(dx);
        const lx = clamp(ax + dx, dx < 0 ? w + 14 : 14, dx < 0 ? vw - 14 : vw - w - 14);
        const ly = clamp(ay + dy, 84, vh - 70);
        const left = dx < 0;
        const mx = ax + (lx - ax) * 0.45;
        n.line.setAttribute('points', `${ax},${ay} ${mx},${ly} ${lx},${ly}`);
        n.dot.setAttribute('cx', String(ax)); n.dot.setAttribute('cy', String(ay));
        n.pulse.setAttribute('cx', String(ax)); n.pulse.setAttribute('cy', String(ay));
        n.g.style.display = '';
        n.g.style.opacity = String(alpha);
        n.el.classList.toggle('is-left', left);
        const tx = left ? lx - w : lx;
        n.el.style.width = w + 'px';
        n.el.style.transform = `translate(${tx}px, ${ly - (n.h || 40) - 6}px)`;
        n.el.style.opacity = String(alpha);
      }
    }
  }
}
