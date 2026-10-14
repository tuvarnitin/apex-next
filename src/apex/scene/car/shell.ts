import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { halfSection, type HalfSection } from './profile';

export interface PanelSpec {
  xs: number[];
  j0: number;
  j1: number;
  sides: 'both' | 'right' | 'left';
  thickness: number;
  /** metres of surface per texture repeat (carbon weave) */
  uvScale?: number;
}

const sectionCache = new Map<number, HalfSection>();
export function cachedSection(x: number): HalfSection {
  const key = Math.round(x * 100000);
  let s = sectionCache.get(key);
  if (!s) {
    s = halfSection(x);
    sectionCache.set(key, s);
  }
  return s;
}

interface Row {
  pos: THREE.Vector3[];
  uv: [number, number][];
}

function buildRow(x: number, spec: PanelSpec): Row {
  const sec = cachedSection(x);
  const pos: THREE.Vector3[] = [];
  const uv: [number, number][] = [];
  const k = 1 / (spec.uvScale ?? 0.6);
  const push = (j: number, sign: 1 | -1) => {
    pos.push(new THREE.Vector3(x, sec.y[j], sec.z[j] * sign));
    uv.push([x * k, sec.s[j] * sign * k]);
  };
  if (spec.sides === 'both') {
    for (let j = spec.j1; j >= spec.j0; j--) push(j, -1);
    for (let j = spec.j0 === 0 ? 1 : spec.j0; j <= spec.j1; j++) push(j, 1);
  } else if (spec.sides === 'right') {
    for (let j = spec.j0; j <= spec.j1; j++) push(j, 1);
  } else {
    for (let j = spec.j1; j >= spec.j0; j--) push(j, -1);
  }
  return { pos, uv };
}

/** Builds a solid, thickened panel: outer skin, inner skin and the rim in between. */
export function buildPanel(spec: PanelSpec): THREE.BufferGeometry {
  const rows = spec.xs.map((x) => buildRow(x, spec));
  const R = rows.length;
  const C = rows[0].pos.length;

  const outerPos: number[] = [];
  const outerUv: number[] = [];
  for (let i = 0; i < R; i++) {
    for (let c = 0; c < C; c++) {
      const p = rows[i].pos[c];
      outerPos.push(p.x, p.y, p.z);
      outerUv.push(rows[i].uv[c][0], rows[i].uv[c][1]);
    }
  }
  const idx: number[] = [];
  const vi = (i: number, c: number) => i * C + c;
  for (let i = 0; i < R - 1; i++) {
    for (let c = 0; c < C - 1; c++) {
      const a = vi(i, c);
      const b = vi(i, c + 1);
      const d = vi(i + 1, c);
      const e = vi(i + 1, c + 1);
      idx.push(a, b, d, b, e, d);
    }
  }
  const outer = new THREE.BufferGeometry();
  outer.setAttribute('position', new THREE.Float32BufferAttribute(outerPos, 3));
  outer.setAttribute('uv', new THREE.Float32BufferAttribute(outerUv, 2));
  outer.setIndex(idx);
  outer.computeVertexNormals();

  // Make sure the skin faces outwards: compare against a point on the car's long axis.
  {
    const p = outer.getAttribute('position');
    const n = outer.getAttribute('normal');
    const mi = Math.floor(R / 2);
    const mc = Math.floor(C / 2);
    const k = vi(mi, mc);
    const rx = p.getX(k);
    const ry = p.getY(k) - 0.4;
    const rz = p.getZ(k);
    const dot = n.getX(k) * 0 + n.getY(k) * ry + n.getZ(k) * rz;
    if (dot < 0) {
      const flipped = idx.slice();
      for (let t = 0; t < flipped.length; t += 3) {
        const tmp = flipped[t + 1];
        flipped[t + 1] = flipped[t + 2];
        flipped[t + 2] = tmp;
      }
      outer.setIndex(flipped);
      outer.computeVertexNormals();
    }
  }

  // inner skin: offset against the normals, reversed winding
  const op = outer.getAttribute('position') as THREE.BufferAttribute;
  const on = outer.getAttribute('normal') as THREE.BufferAttribute;
  const innerPos = new Float32Array(op.count * 3);
  const innerNor = new Float32Array(op.count * 3);
  for (let i = 0; i < op.count; i++) {
    innerPos[i * 3] = op.getX(i) - on.getX(i) * spec.thickness;
    innerPos[i * 3 + 1] = op.getY(i) - on.getY(i) * spec.thickness;
    innerPos[i * 3 + 2] = op.getZ(i) - on.getZ(i) * spec.thickness;
    innerNor[i * 3] = -on.getX(i);
    innerNor[i * 3 + 1] = -on.getY(i);
    innerNor[i * 3 + 2] = -on.getZ(i);
  }
  const outerIdx = outer.getIndex()!.array as ArrayLike<number>;
  const innerIdx: number[] = [];
  for (let t = 0; t < outerIdx.length; t += 3) innerIdx.push(outerIdx[t], outerIdx[t + 2], outerIdx[t + 1]);
  const inner = new THREE.BufferGeometry();
  inner.setAttribute('position', new THREE.BufferAttribute(innerPos, 3));
  inner.setAttribute('normal', new THREE.BufferAttribute(innerNor, 3));
  inner.setAttribute('uv', outer.getAttribute('uv').clone());
  inner.setIndex(innerIdx);

  // rim strips around all four borders
  const strip = (outerIds: number[]) => {
    const pos: number[] = [];
    const sidx: number[] = [];
    const m = outerIds.length;
    for (let s = 0; s < m; s++) {
      const id = outerIds[s];
      pos.push(op.getX(id), op.getY(id), op.getZ(id));
    }
    for (let s = 0; s < m; s++) {
      const id = outerIds[s];
      pos.push(innerPos[id * 3], innerPos[id * 3 + 1], innerPos[id * 3 + 2]);
    }
    for (let s = 0; s < m - 1; s++) {
      sidx.push(s, s + m, s + 1, s + 1, s + m, s + m + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(m * 4).fill(0.5), 2));
    g.setIndex(sidx);
    g.computeVertexNormals();
    return g;
  };
  const colIds = (c: number) => Array.from({ length: R }, (_, i) => vi(i, c));
  const rowIds = (i: number) => Array.from({ length: C }, (_, c) => vi(i, c));
  const strips = [strip(rowIds(0)), strip(rowIds(R - 1)), strip(colIds(0)), strip(colIds(C - 1))];
  // Strip winding is ambiguous – render them double-sided via a normal fix: use both windings.
  const strips2 = strips.map((g) => {
    const i2 = g.getIndex()!.array as ArrayLike<number>;
    const r: number[] = [];
    for (let t = 0; t < i2.length; t += 3) r.push(i2[t], i2[t + 2], i2[t + 1]);
    const c = g.clone();
    c.setIndex(r);
    const nn = c.getAttribute('normal') as THREE.BufferAttribute;
    for (let q = 0; q < nn.count; q++) nn.setXYZ(q, -nn.getX(q), -nn.getY(q), -nn.getZ(q));
    return c;
  });

  const merged = mergeGeometries([outer, inner, ...strips, ...strips2], false)!;
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  outer.dispose();
  inner.dispose();
  strips.forEach((g) => g.dispose());
  strips2.forEach((g) => g.dispose());
  return merged;
}
