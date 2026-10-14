import { pchip } from './math';

export type Vals = Record<string, number>;

/** Anything with a scroll range in document pixels. */
export interface Span {
  range(): [number, number];
}

/**
 * The director's timeline. Authors place keyframes by chapter progress (0..1); at layout time each one is
 * resolved to a page-scroll position and every channel becomes a monotone cubic curve through its keys.
 * Channels interpolate smoothly across chapter boundaries, so the camera glides between scenes instead of cutting.
 */
export class Rail {
  private keys: { span: Span; p: number; v: Vals }[] = [];
  private curves = new Map<string, (y: number) => number>();

  /** Add a keyframe: channels listed in `v` take those values at progress `p` of `span`. */
  at(span: Span, p: number, v: Vals) {
    this.keys.push({ span, p, v });
    return this;
  }

  build() {
    const per = new Map<string, Map<number, number>>();
    for (const k of this.keys) {
      const [a, b] = k.span.range();
      const y = Math.round((a + (b - a) * k.p) * 2) / 2;
      for (const ch in k.v) {
        let m = per.get(ch);
        if (!m) per.set(ch, (m = new Map()));
        m.set(y, k.v[ch]); // a later key at the same position wins
      }
    }
    this.curves.clear();
    for (const [ch, m] of per) {
      const pts = [...m.entries()].sort((p, q) => p[0] - q[0]);
      this.curves.set(ch, pchip(pts.map((p) => p[0]), pts.map((p) => p[1])));
    }
  }

  sample(y: number, out: Vals) {
    for (const [ch, f] of this.curves) out[ch] = f(y);
    return out;
  }

  get channels() {
    return [...this.curves.keys()];
  }
}
