/**
 * APEX ONE – analytic body profile.
 *
 * Car space: +X is the nose, +Y is up, ±Z are the flanks, metres.
 * The bodywork is lofted from these curves, so every panel shares exactly the same
 * surface and the seams line up when the car is assembled.
 */
import { pchip, clamp, smoothstep, lerp } from '../../core/math';

export const CAR = {
  nose: 2.3,
  tail: -2.3,
  xCowl: 0.78, // front clamshell ends / door panels begin
  xRC: -0.62, // door panels end / rear clamshell begins
  gap: 0.0045, // panel gap
  beltZ: 0.55, // half-width of the cabin opening
  thickness: 0.011,
  wheel: {
    F: { x: 1.4, r: 0.345, w: 0.265, z: 0.865 },
    R: { x: -1.38, r: 0.355, w: 0.325, z: 0.887 },
  },
  archClear: 0.047,
} as const;

// ---- primary curves --------------------------------------------------------------------------
// Centre-line height of the body shell (the greenhouse sits on top of this).
export const H = pchip(
  [-2.3, -2.1, -1.8, -1.4, -1.0, -0.6, 0.0, 0.6, 1.0, 1.3, 1.6, 1.95, 2.15, 2.3],
  [0.72, 0.8, 0.88, 0.925, 0.9, 0.84, 0.79, 0.745, 0.69, 0.635, 0.565, 0.445, 0.37, 0.3],
);

// Half-width before the nose/tail closure is applied.
const W0 = pchip(
  [-2.3, -2.15, -1.95, -1.6, -1.1, -0.4, 0.3, 0.95, 1.4, 1.9, 2.3],
  [0.8, 0.9, 0.99, 1.045, 1.04, 0.985, 0.94, 0.965, 1.03, 0.95, 0.7],
);

// Lower edge of the shell (sill line).
export const B = pchip([-2.3, -2.0, -1.7, 1.7, 2.0, 2.3], [0.25, 0.185, 0.15, 0.15, 0.15, 0.17]);

// Super-ellipse exponent of the upper section: low = round, high = slab-sided.
const N = pchip([-2.3, -1.4, -0.4, 0.8, 1.6, 2.3], [3.4, 3.1, 2.7, 2.5, 2.4, 2.3]);
// Inward tuck of the lower flank.
const TUCK = pchip([-2.3, -1.4, -0.4, 0.8, 1.6, 2.3], [0.1, 0.12, 0.17, 0.12, 0.075, 0.05]);

/** Planform half-width including the rounded nose and Kamm-style tail. */
export function W(x: number): number {
  let c = 1;
  if (x > 1.7) {
    const t = clamp((x - 1.7) / (CAR.nose - 1.7));
    c = Math.pow(Math.max(0, 1 - Math.pow(t, 2.15)), 1 / 2.15);
  } else if (x < -2.02) {
    const t = clamp((-2.02 - x) / (-2.02 - CAR.tail));
    c = Math.pow(Math.max(0, 1 - Math.pow(t, 3.3)), 1 / 3.3);
  }
  return W0(x) * c;
}

// ---- sculpting -------------------------------------------------------------------------------
const sg = (v: number, p = 4) => Math.exp(-Math.pow(Math.abs(v), p));

/** Applies fender crests and the side channel to a section point. Returns the new [y, z]. */
function sculpt(x: number, y: number, z: number, b: number, h: number): [number, number] {
  const az = Math.abs(z);
  const sign = z < 0 ? -1 : 1;
  // Fender crests rise above the bonnet so the wheels have somewhere to live.
  const hi = smoothstep(b + 0.1, b + 0.32, y);
  // (taller and a little wider than the tyre's arch cutter needs, so the cut passes through the flank rather than nicking the fender top)
  const crestF = 0.27 * sg((x - 1.4) / 0.56) * Math.exp(-Math.pow((az - 0.84) / 0.29, 2));
  const crestR = 0.075 * sg((x + 1.38) / 0.55) * Math.exp(-Math.pow((az - 0.9) / 0.26, 2));
  y += (crestF + crestR) * hi;
  // Bonnet spine and the two shallow channels feeding the windscreen – kept broad and gentle so the clear-coat reflects them as long clean lines.
  const hood = smoothstep(0.55, 1.0, x) * (1 - smoothstep(1.9, 2.25, x));
  y += hood * (0.007 * Math.exp(-Math.pow(az / 0.2, 2)) - 0.009 * Math.exp(-Math.pow((az - 0.38) / 0.12, 2)));
  // Side channel that carries air from the door to the rear intake.
  const scoop = sg((x + 0.82) / 0.46) * sg((y - 0.4) / 0.11);
  const wall = smoothstep(0.7, 0.9, az);
  let nz = az - 0.075 * scoop * wall;
  // The channel also lowers the shoulder just above it.
  y -= 0.012 * sg((x + 0.8) / 0.55) * sg((y - 0.52) / 0.1);
  return [y, nz * sign];
}

export interface HalfSection {
  y: Float32Array;
  z: Float32Array;
  s: Float32Array; // cumulative arc length from the centre line
  n1: number; // index of the belt edge
}

export const N1 = 38; // samples from centre line to belt edge
export const N2 = 46; // samples from belt edge to sill

/** Right-hand half of the cross-section at station x, resampled uniformly by arc length. */
export function halfSection(x: number): HalfSection {
  const w = Math.max(W(x), 1e-4);
  const h = H(x);
  const b = B(x);
  const ys = b + (h - b) * 0.5;
  const n = N(x);
  const tk = TUCK(x);
  const zb = Math.min(CAR.beltZ, w * 0.55);

  // dense base curve ------------------------------------------------------------------------
  const D1 = 220;
  const dz: number[] = [];
  const dy: number[] = [];
  for (let i = 0; i <= D1; i++) {
    const phi = (i / D1) * (Math.PI / 2);
    dz.push(w * Math.pow(Math.sin(phi), 2 / n));
    dy.push(ys + (h - ys) * Math.pow(Math.cos(phi), 2 / n));
  }
  const D2 = 80;
  for (let i = 1; i <= D2; i++) {
    const eta = i / D2;
    dz.push(w - tk * Math.pow(eta, 1.8));
    dy.push(ys + (b - ys) * eta);
  }
  // locate belt crossing
  let kb = 1;
  while (kb < dz.length - 1 && dz[kb] < zb) kb++;
  // linear refine
  const f = (zb - dz[kb - 1]) / Math.max(dz[kb] - dz[kb - 1], 1e-9);
  const bz = lerp(dz[kb - 1], dz[kb], f);
  const by = lerp(dy[kb - 1], dy[kb], f);

  const segA: [number, number][] = [];
  for (let i = 0; i < kb; i++) segA.push([dz[i], dy[i]]);
  segA.push([bz, by]);
  const segB: [number, number][] = [[bz, by]];
  for (let i = kb; i < dz.length; i++) segB.push([dz[i], dy[i]]);

  const rA = resample(segA, N1);
  const rB = resample(segB, N2);

  const total = N1 + N2 + 1;
  const Y = new Float32Array(total);
  const Z = new Float32Array(total);
  const S = new Float32Array(total);
  for (let i = 0; i <= N1; i++) {
    Z[i] = rA[i][0];
    Y[i] = rA[i][1];
  }
  for (let i = 1; i <= N2; i++) {
    Z[N1 + i] = rB[i][0];
    Y[N1 + i] = rB[i][1];
  }
  // sculpt every point, then accumulate arc length for UVs
  for (let i = 0; i < total; i++) {
    const [ny, nz] = sculpt(x, Y[i], Z[i], b, h);
    Y[i] = ny;
    Z[i] = nz;
  }
  let acc = 0;
  for (let i = 1; i < total; i++) {
    acc += Math.hypot(Y[i] - Y[i - 1], Z[i] - Z[i - 1]);
    S[i] = acc;
  }
  return { y: Y, z: Z, s: S, n1: N1 };
}

function resample(pts: [number, number][], count: number): [number, number][] {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = cum[cum.length - 1];
  const out: [number, number][] = [];
  let k = 0;
  for (let i = 0; i <= count; i++) {
    const target = (i / count) * total;
    while (k < cum.length - 2 && cum[k + 1] < target) k++;
    const seg = cum[k + 1] - cum[k] || 1;
    const t = (target - cum[k]) / seg;
    out.push([lerp(pts[k][0], pts[k + 1][0], t), lerp(pts[k][1], pts[k + 1][1], t)]);
  }
  return out;
}

/** Station list with extra density at the nose and tail where the planform closes. */
export function stations(x0: number, x1: number): number[] {
  // One continuous density rule (never two overlaid grids, which leaves slivers and shows up as terracing in the reflections):
  // a steady 2 cm pitch along the body that tightens smoothly towards the nose and tail tips where the planform closes.
  const toTip = (x: number) => Math.min(CAR.nose - x, x - CAR.tail);
  const pitch = (x: number) => Math.min(0.02, 0.0035 + Math.max(0, toTip(x)) * 0.1);
  const out: number[] = [x0];
  let x = x0;
  while (x < x1 - 1e-9) {
    x = Math.min(x1, x + pitch(x));
    // avoid a sliver at the very end of the range
    if (x1 - x < pitch(x) * 0.5) x = x1;
    out.push(Math.round(x * 100000) / 100000);
  }
  return out;
}

// ---- greenhouse ------------------------------------------------------------------------------
export const ROOF = pchip(
  [-0.66, -0.5, -0.3, -0.1, 0.12, 0.4, 0.62, 0.86],
  [0.91, 0.97, 1.05, 1.1, 1.06, 0.93, 0.8, 0.715],
);
export const GLASS_X0 = -0.66;
export const GLASS_X1 = 0.86;
export const GLASS_HALF = pchip([-0.66, -0.5, -0.1, 0.4, 0.86], [0.46, 0.53, 0.56, 0.56, 0.52]);

/** Height of the body shell at the cabin edge – used as the beltline for the glass. */
export function beltY(x: number): number {
  const s = halfSection(clamp(x, CAR.xRC, CAR.xCowl));
  return s.y[s.n1];
}
