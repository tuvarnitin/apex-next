import * as THREE from 'three';
import { cachedSection } from './shell';
import { ROOF, GLASS_HALF, GLASS_X0, GLASS_X1, beltY, CAR, N1, N2 } from './profile';

/** Height of the painted shell's upper surface at lateral offset |z| (or -1 where there is no body). */
function shellTop(x: number, z: number): number {
  if (x < CAR.tail || x > CAR.nose) return -1;
  const sec = cachedSection(x);
  const az = Math.abs(z);
  const last = N1 + N2;
  if (az > sec.z[last] && az > sec.z[N1]) {
    // beyond the widest point of the flank
    let wmax = 0;
    for (let i = 0; i <= last; i++) wmax = Math.max(wmax, sec.z[i]);
    if (az > wmax) return -1;
  }
  for (let i = 1; i <= last; i++) {
    if (sec.z[i] >= az) {
      const t = (az - sec.z[i - 1]) / Math.max(sec.z[i] - sec.z[i - 1], 1e-6);
      return sec.y[i - 1] + (sec.y[i] - sec.y[i - 1]) * Math.min(1, Math.max(0, t));
    }
  }
  return -1;
}

/** Combined height of shell, canopy and rear wing for a streamline at lateral offset z. */
function surface(x: number, z: number): number {
  let y = shellTop(x, z);
  const az = Math.abs(z);
  if (x >= GLASS_X0 && x <= GLASS_X1) {
    const yb = beltY(x) - 0.01;
    const zg = GLASS_HALF(x);
    if (az < zg) {
      const top = ROOF(x);
      y = Math.max(y, yb + (top - yb) * Math.pow(1 - Math.pow(az / zg, 2.25), 1 / 2.25));
    }
  }
  if (az < 0.84 && x > -2.06 && x < -1.62) y = Math.max(y, 1.03);
  return y;
}

/** Gaussian blur along a polyline of heights – the stream "feels" the body ahead of it. */
function blur(src: number[], radius: number, step: number): number[] {
  const k = Math.round(radius / step);
  const out = new Array(src.length).fill(0);
  for (let i = 0; i < src.length; i++) {
    let sum = 0;
    let wsum = 0;
    for (let j = -k * 2; j <= k * 2; j++) {
      const idx = Math.min(src.length - 1, Math.max(0, i + j));
      const w = Math.exp(-(j * j) / (2 * k * k));
      sum += src[idx] * w;
      wsum += w;
    }
    out[i] = sum / wsum;
  }
  return out;
}

const VERT = /* glsl */ `
attribute float aS;
attribute float aPhase;
attribute float aTone;
varying float vS;
varying float vPhase;
varying float vTone;
void main() {
  vS = aS; vPhase = aPhase; vTone = aTone;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAG = /* glsl */ `
uniform float uTime;
uniform float uOpacity;
varying float vS;
varying float vPhase;
varying float vTone;
void main() {
  float head = fract(vS * 2.6 - uTime * 0.16 + vPhase);
  float comet = smoothstep(0.0, 0.015, head) * (1.0 - smoothstep(0.015, 0.42, head));
  float ends = smoothstep(0.0, 0.07, vS) * (1.0 - smoothstep(0.88, 1.0, vS));
  float a = (0.07 + comet * 0.9) * ends;
  vec3 cold = vec3(0.78, 0.88, 1.0);
  vec3 hot = vec3(1.0, 0.36, 0.34);
  vec3 col = mix(cold, hot, vTone * comet);
  gl_FragColor = vec4(col * (0.8 + comet), a * uOpacity);
}`;

/**
 * Airflow streamlines around the body, computed from the same analytic profile that lofts the
 * bodywork: each line is pushed over the real surface (shell, canopy, wing), then released into a
 * gently turbulent wake. Pulses travel along the lines; the base line stays faintly visible.
 */
export class Airflow {
  readonly object: THREE.LineSegments;
  private mat: THREE.ShaderMaterial;

  constructor() {
    const positions: number[] = [];
    const sArr: number[] = [];
    const phase: number[] = [];
    const tone: number[] = [];
    const step = 0.05;
    const x0 = -4.2;
    const x1 = 4.4;
    const n = Math.round((x1 - x0) / step);
    let seed = 11;
    const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

    const planes = [0, 0.34, 0.68, 1.12];
    const levels = [0.32, 0.52, 0.76, 1.02, 1.3, 1.62];
    for (const pz of planes) {
      for (const sgn of pz === 0 ? [1] : [1, -1]) {
        const z = pz * sgn;
        for (const y0 of levels) {
          // only keep lines that are interesting for this lateral position
          if (pz > 0.9 && y0 > 1.1) continue;
          const xs: number[] = [];
          const raw: number[] = [];
          for (let i = 0; i <= n; i++) {
            const x = x0 + i * step;
            xs.push(x);
            const s = surface(x, z);
            raw.push(Math.max(y0, s < 0 ? 0 : s + 0.035 + 0.02 * (y0 - 0.3)));
          }
          const soft = blur(raw, 0.5, step);
          const ys = soft.map((v, i) => {
            const s = surface(xs[i], z);
            let y = Math.max(y0 * 0.96, v);
            if (s >= 0) y = Math.max(y, s + 0.03);
            // turbulent wake behind the tail
            if (xs[i] < CAR.tail) {
              const d = CAR.tail - xs[i];
              y += Math.sin(d * 5.5 + z * 4 + y0 * 7) * 0.035 * Math.min(1, d * 0.8);
            }
            return y;
          });
          const lateral = xs.map((x) => (x < CAR.tail ? Math.sin((CAR.tail - x) * 4 + y0 * 9) * 0.03 * Math.min(1, (CAR.tail - x) * 0.7) : 0));
          const ph = rnd();
          const hotness = y0 < 0.6 ? 0.35 : 0;
          for (let i = 0; i < n; i++) {
            positions.push(xs[i], ys[i], z + lateral[i], xs[i + 1], ys[i + 1], z + lateral[i + 1]);
            sArr.push(i / n, (i + 1) / n);
            phase.push(ph, ph);
            tone.push(hotness, hotness);
          }
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('aS', new THREE.Float32BufferAttribute(sArr, 1));
    geo.setAttribute('aPhase', new THREE.Float32BufferAttribute(phase, 1));
    geo.setAttribute('aTone', new THREE.Float32BufferAttribute(tone, 1));
    this.mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 } },
    });
    this.object = new THREE.LineSegments(geo, this.mat);
    this.object.frustumCulled = false;
    this.object.visible = false;
    this.object.renderOrder = 5;
  }

  update(time: number, flow: number) {
    this.mat.uniforms.uTime.value = time;
    this.mat.uniforms.uOpacity.value = flow;
    this.object.visible = flow > 0.01;
  }

  dispose() {
    this.object.geometry.dispose();
    this.mat.dispose();
  }
}
