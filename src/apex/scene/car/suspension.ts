import * as THREE from 'three';
import type { Materials } from './materials';
import { box, strut, tube } from './helpers';
import { mergeStatic } from './merge';
import type { WheelSpec } from './wheels';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Coil spring wound around the axis a→b. */
function spring(a: THREE.Vector3, b: THREE.Vector3, radius: number, turns: number, wire: number, mat: THREE.Material): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const n = Math.round(turns * 14);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const ang = t * turns * Math.PI * 2;
    pts.push(V(Math.cos(ang) * radius, t * len, Math.sin(ang) * radius));
  }
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5), n * 2, wire, 6, false), mat);
  mesh.position.copy(a);
  mesh.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
  return mesh;
}

/**
 * Double-wishbone corner with push-rod actuated inboard damper. Built for the right-hand side
 * (+Z); `side` mirrors the Z coordinates. `front` adds the steering tie-rod.
 */
export function buildCorner(m: Materials, spec: WheelSpec, side: 1 | -1, front: boolean): THREE.Group {
  const g = new THREE.Group();
  const { x, r } = spec;
  const zi = (z: number) => z * side;
  const cf = m.carbon();
  const ti = m.titanium;

  const hubZ = 0.66;
  const U = V(x, r + 0.145, zi(hubZ)); // upper ball joint
  const L = V(x, r - 0.125, zi(hubZ + 0.015)); // lower ball joint
  const upright = strut(L, U, 0.024, m.darkMetal, 14);
  g.add(upright);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 24), m.darkMetal);
  hub.rotation.x = Math.PI / 2;
  hub.position.set(x, r, zi(hubZ - 0.01));
  g.add(hub);

  // wishbones
  const dx = front ? 0.18 : 0.2;
  // The front axle lives under a low bonnet, so its whole linkage is packaged ~0.2 m lower than the rear's.
  const hi = front ? 0.01 : 0.33;
  const uIn = [V(x + dx, r + hi, zi(0.4)), V(x - dx, r + hi, zi(0.4))];
  const lIn = [V(x + dx * 1.15, 0.2, zi(0.38)), V(x - dx * 1.15, 0.2, zi(0.38))];
  for (const p of uIn) g.add(strut(p, U, 0.012, cf, 8));
  for (const p of lIn) g.add(strut(p, L, 0.014, cf, 8));
  for (const p of [...uIn, ...lIn]) {
    const j = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), ti);
    j.position.copy(p);
    g.add(j);
  }
  for (const p of [U, L]) {
    const j = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), ti);
    j.position.copy(p);
    g.add(j);
  }

  // push-rod → rocker → inboard damper
  const pushFoot = V(x + 0.01, r - 0.1, zi(hubZ - 0.2));
  const rocker = V(x, r + (front ? 0.07 : 0.38), zi(0.28));
  g.add(strut(pushFoot, rocker, 0.011, ti, 8));
  const damperEnd = V(x + (front ? -0.17 : 0.17), r + (front ? 0.05 : 0.34), zi(0.05));
  g.add(strut(rocker, damperEnd, 0.016, m.darkMetal, 12));
  g.add(spring(rocker.clone().lerp(damperEnd, 0.18), rocker.clone().lerp(damperEnd, 0.86), 0.036, 7, 0.0045, m.spring));
  const rk = box(0.05, 0.06, 0.016, ti, rocker.x, rocker.y, rocker.z);
  g.add(rk);
  g.add(strut(V(rocker.x, rocker.y - 0.03, rocker.z), V(x, r + (front ? 0.06 : 0.3), zi(0.42)), 0.008, ti, 6));

  if (front) {
    // tie-rod to the steering rack
    const rack = V(x - 0.16, r + 0.0, zi(0.16));
    const knuckle = V(x - 0.14, r - 0.01, zi(hubZ - 0.04));
    g.add(strut(rack, knuckle, 0.007, ti, 8));
  }
  mergeStatic(g);
  return g;
}

/** Anti-roll bars and the steering rack: single parts that span both sides. */
export function buildCrossMembers(m: Materials, F: WheelSpec, R: WheelSpec): THREE.Group {
  const g = new THREE.Group();
  g.name = 'crossMembers';
  const ti = m.titanium;
  g.add(strut(V(F.x - 0.16, F.r + 0.0, -0.16), V(F.x - 0.16, F.r + 0.0, 0.16), 0.016, m.darkMetal, 12));
  for (const [ax, ay] of [[F.x + 0.12, F.r + 0.05], [R.x - 0.12, R.r + 0.2]]) {
    const pts = [V(ax, ay, -0.46), V(ax, ay - 0.01, -0.3), V(ax, ay, 0.3), V(ax, ay - 0.01, 0.46)];
    g.add(tube([pts[0], pts[1], V(ax, ay, 0), pts[2], pts[3]], 0.011, ti, 30, 8));
  }
  mergeStatic(g);
  return g;
}
