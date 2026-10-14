import * as THREE from 'three';
import { mulberry32 } from '../../core/math';

/* ------------------------------------------------------------------------------------------------
 * Procedural carbon-fibre twill. Generated once on a canvas: a colour map, and a normal map derived
 * from the same height field so the weave catches light exactly where it appears to.
 * ---------------------------------------------------------------------------------------------- */
export function makeWeave(size = 512, tows = 8): { map: THREE.CanvasTexture; normal: THREE.CanvasTexture } {
  const rnd = mulberry32(7);
  const cell = size / tows;
  const hgt = new Float32Array(size * size);
  const tone = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cx = Math.floor(x / cell);
      const cy = Math.floor(y / cell);
      const horizontalOnTop = ((cx + cy) & 3) < 2; // 2x2 twill
      const fx = (x % cell) / cell;
      const fy = (y % cell) / cell;
      let h: number;
      let t: number;
      if (horizontalOnTop) {
        h = Math.sin(Math.PI * fy);
        t = 0.62 + 0.38 * Math.sin(Math.PI * fy);
      } else {
        h = Math.sin(Math.PI * fx);
        t = 0.45 + 0.4 * Math.sin(Math.PI * fx);
      }
      // fibre striations along the tow direction
      const fibre = (horizontalOnTop ? Math.sin(y * 2.7) : Math.sin(x * 2.7)) * 0.04 + (rnd() - 0.5) * 0.05;
      hgt[y * size + x] = h * 0.8 + fibre;
      tone[y * size + x] = t + fibre;
    }
  }
  const colour = document.createElement('canvas');
  colour.width = colour.height = size;
  const cctx = colour.getContext('2d')!;
  const cimg = cctx.createImageData(size, size);
  const norm = document.createElement('canvas');
  norm.width = norm.height = size;
  const nctx = norm.getContext('2d')!;
  const nimg = nctx.createImageData(size, size);
  const at = (x: number, y: number) => hgt[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const v = Math.max(0, Math.min(1, tone[y * size + x]));
      const g = 20 + v * 62;
      cimg.data[i] = g * 0.96;
      cimg.data[i + 1] = g;
      cimg.data[i + 2] = g * 1.06;
      cimg.data[i + 3] = 255;
      const dx = (at(x + 1, y) - at(x - 1, y)) * 2.6;
      const dy = (at(x, y + 1) - at(x, y - 1)) * 2.6;
      const l = Math.hypot(dx, dy, 1);
      nimg.data[i] = (-dx / l) * 127 + 128;
      nimg.data[i + 1] = (dy / l) * 127 + 128;
      nimg.data[i + 2] = (1 / l) * 127 + 128;
      nimg.data[i + 3] = 255;
    }
  }
  cctx.putImageData(cimg, 0, 0);
  nctx.putImageData(nimg, 0, 0);
  const map = new THREE.CanvasTexture(colour);
  map.colorSpace = THREE.SRGBColorSpace;
  const normal = new THREE.CanvasTexture(norm);
  for (const t of [map, normal]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
  }
  return { map, normal };
}

/* ------------------------------------------------------------------------------------------------
 * Shader cutters – smooth, pixel-exact openings in the bodywork (wheel arches, vents) without
 * having to boolean-subtract meshes.
 * ---------------------------------------------------------------------------------------------- */
export type Cutter =
  | { type: 'arch'; cx: number; cy: number; r: number; zin: number }
  | { type: 'side'; cx: number; cy: number; hx: number; hy: number; p: number; zmin: number; angle: number }
  | { type: 'xvent'; cy: number; cz: number; hy: number; hz: number; p: number; xlim: number; dir: 1 | -1 };

export function applyCutters(mat: THREE.Material, cutters: Cutter[]) {
  const uni: THREE.Vector4[] = [];
  for (let i = 0; i < 4; i++) {
    const c = cutters[i];
    if (!c) {
      uni.push(new THREE.Vector4(-1, 0, 0, 0), new THREE.Vector4());
    } else if (c.type === 'arch') {
      uni.push(new THREE.Vector4(0, c.cx, c.cy, c.r), new THREE.Vector4(c.zin, 0, 0, 0));
    } else if (c.type === 'side') {
      uni.push(new THREE.Vector4(1, c.cx, c.cy, c.p), new THREE.Vector4(c.hx, c.hy, c.zmin, c.angle));
    } else {
      uni.push(new THREE.Vector4(2, c.cy, c.cz, c.p), new THREE.Vector4(c.hy, c.hz, c.xlim, c.dir));
    }
  }
  mat.userData.cutters = cutters;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uCut = { value: uni };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObjPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjPos = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vObjPos;
uniform vec4 uCut[8];
bool apexCut(vec3 p){
  for (int i = 0; i < 4; i++) {
    vec4 a = uCut[i*2]; vec4 b = uCut[i*2+1];
    if (a.x < -0.5) continue;
    if (a.x < 0.5) {
      if (abs(p.z) > b.x && length(p.xy - a.yz) < a.w) return true;
    } else if (a.x < 1.5) {
      if (abs(p.z) > b.z) {
        vec2 d = p.xy - a.yz;
        float c = cos(b.w); float s = sin(b.w);
        d = vec2(c*d.x + s*d.y, -s*d.x + c*d.y);
        vec2 q = abs(d) / b.xy;
        if (pow(q.x, a.w) + pow(q.y, a.w) < 1.0) return true;
      }
    } else {
      bool front = b.w > 0.0 ? p.x > b.z : p.x < b.z;
      if (front) {
        vec2 q = abs(vec2(p.y - a.y, p.z - a.z)) / b.xy;
        if (pow(q.x, a.w) + pow(q.y, a.w) < 1.0) return true;
      }
    }
  }
  return false;
}`,
      )
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (apexCut(vObjPos)) discard;');
  };
  mat.customProgramCacheKey = () => 'apex-cut';
  mat.needsUpdate = true;
}

/* ------------------------------------------------------------------------------------------------
 * Material library
 * ---------------------------------------------------------------------------------------------- */
export const PAINTS = {
  graphite: { name: 'Graphite', hex: 0x2e3339, metal: 0.9, rough: 0.27 },
  titanium: { name: 'Titanium', hex: 0xaeb4bb, metal: 0.95, rough: 0.28 },
  obsidian: { name: 'Obsidian', hex: 0x090a0c, metal: 0.7, rough: 0.22 },
  red: { name: 'Performance Red', hex: 0xb5111b, metal: 0.55, rough: 0.2 },
  white: { name: 'Studio White', hex: 0xe5e3dc, metal: 0.4, rough: 0.24 },
} as const;
export type PaintKey = keyof typeof PAINTS;

export interface GhostableMaterial {
  mat: THREE.Material;
  baseOpacity: number;
}

export class Materials {
  readonly weave = makeWeave();
  readonly paints: THREE.MeshPhysicalMaterial[] = [];
  readonly carbons: THREE.MeshPhysicalMaterial[] = [];
  readonly glass: THREE.MeshPhysicalMaterial;
  readonly carbonDark: THREE.MeshPhysicalMaterial;
  readonly titanium: THREE.MeshStandardMaterial;
  readonly darkMetal: THREE.MeshStandardMaterial;
  readonly rubber: THREE.MeshStandardMaterial;
  readonly brakeDisc: THREE.MeshStandardMaterial;
  readonly caliper: THREE.MeshPhysicalMaterial;
  readonly liner: THREE.MeshStandardMaterial;
  readonly black: THREE.MeshStandardMaterial;
  readonly gloss: THREE.MeshPhysicalMaterial;
  readonly leather: THREE.MeshStandardMaterial;
  readonly suede: THREE.MeshStandardMaterial;
  readonly stitch: THREE.MeshStandardMaterial;
  readonly ledWhite: THREE.MeshBasicMaterial;
  readonly ledRed: THREE.MeshBasicMaterial;
  readonly cable: THREE.MeshStandardMaterial;
  readonly cell: THREE.MeshStandardMaterial;
  readonly spring: THREE.MeshStandardMaterial;
  readonly screen: THREE.MeshBasicMaterial;
  readonly coolant: THREE.MeshStandardMaterial;
  readonly paintBase = new THREE.Color(PAINTS.graphite.hex);
  private paintKey: PaintKey = 'graphite';

  constructor() {
    this.glass = new THREE.MeshPhysicalMaterial({
      color: 0x04060a,
      metalness: 0.0,
      roughness: 0.04,
      transparent: true,
      opacity: 0.8,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.6,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.carbonDark = this.carbon();
    this.carbonDark.color.setHex(0x6a6f76);
    this.carbonDark.roughness = 0.58;
    this.carbonDark.clearcoat = 0.25;
    this.carbonDark.envMapIntensity = 0.5;
    this.titanium = new THREE.MeshStandardMaterial({ color: 0xb9bec6, metalness: 1, roughness: 0.26, envMapIntensity: 1.1 });
    this.darkMetal = new THREE.MeshStandardMaterial({ color: 0x24272c, metalness: 0.9, roughness: 0.42, envMapIntensity: 0.9 });
    this.rubber = new THREE.MeshStandardMaterial({ color: 0x0b0c0d, metalness: 0.0, roughness: 0.82, envMapIntensity: 0.5 });
    this.brakeDisc = new THREE.MeshStandardMaterial({ color: 0x6a6e75, metalness: 1, roughness: 0.38, envMapIntensity: 1.0 });
    this.caliper = new THREE.MeshPhysicalMaterial({ color: 0xd92832, metalness: 0.2, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 });
    this.liner = new THREE.MeshStandardMaterial({ color: 0x050506, metalness: 0.0, roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.2 });
    this.black = new THREE.MeshStandardMaterial({ color: 0x08090a, metalness: 0.3, roughness: 0.55 });
    this.gloss = new THREE.MeshPhysicalMaterial({ color: 0x050607, metalness: 0.2, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 });
    this.leather = new THREE.MeshStandardMaterial({ color: 0x17181b, metalness: 0.0, roughness: 0.55, envMapIntensity: 0.7 });
    this.suede = new THREE.MeshStandardMaterial({ color: 0x0e0f11, metalness: 0.0, roughness: 0.95, envMapIntensity: 0.35 });
    this.stitch = new THREE.MeshStandardMaterial({ color: 0xd92832, metalness: 0.0, roughness: 0.6 });
    this.ledWhite = new THREE.MeshBasicMaterial({ color: new THREE.Color(5.5, 5.8, 6.4), toneMapped: false });
    this.ledRed = new THREE.MeshBasicMaterial({ color: new THREE.Color(5.0, 0.18, 0.2), toneMapped: false });
    this.cable = new THREE.MeshStandardMaterial({ color: 0xd92832, metalness: 0.1, roughness: 0.45 });
    this.cell = new THREE.MeshStandardMaterial({ color: 0x1b1f26, metalness: 0.6, roughness: 0.35, envMapIntensity: 0.8 });
    this.spring = new THREE.MeshStandardMaterial({ color: 0xd92832, metalness: 0.5, roughness: 0.3 });
    this.screen = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    this.coolant = new THREE.MeshStandardMaterial({ color: 0x8a919a, metalness: 0.9, roughness: 0.3 });
  }

  /** Clear-coated metallic paint. Cutters make the arches / vents in the panel it clothes. */
  paint(cutters: Cutter[] = []): THREE.MeshPhysicalMaterial {
    const p = PAINTS[this.paintKey];
    const m = new THREE.MeshPhysicalMaterial({
      color: this.paintBase.clone(),
      metalness: p.metal,
      roughness: p.rough,
      clearcoat: 1,
      clearcoatRoughness: 0.035,
      envMapIntensity: 1.2,
    });
    if (cutters.length) applyCutters(m, cutters);
    this.paints.push(m);
    return m;
  }

  carbon(cutters: Cutter[] = [], repeat = 1): THREE.MeshPhysicalMaterial {
    const m = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: this.weave.map,
      normalMap: this.weave.normal,
      normalScale: new THREE.Vector2(0.9, 0.9),
      metalness: 0.35,
      roughness: 0.42,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.0,
    });
    m.userData.repeat = repeat;
    if (cutters.length) applyCutters(m, cutters);
    this.carbons.push(m);
    return m;
  }

  setPaint(key: PaintKey) {
    this.paintKey = key;
    const p = PAINTS[key];
    this.paintBase.setHex(p.hex);
    for (const m of this.paints) {
      m.color.setHex(p.hex);
      m.metalness = p.metal;
      m.roughness = p.rough;
    }
  }
  get currentPaint(): PaintKey {
    return this.paintKey;
  }
}
