import * as THREE from 'three';
import type { Materials } from './materials';
import { box, strut, tube } from './helpers';
import { H, ROOF } from './profile';
import { mergeStatic } from './merge';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export interface ChassisBuild {
  group: THREE.Group;
  /** thin blueprint lines along every structural member – faded in for the lightweight-architecture story */
  lines: THREE.LineSegments;
}

/**
 * Carbon monocoque tub with bolted front and rear crash structures. Members are real tubes with
 * titanium nodes, so the exploded and x-ray views show an actual load path, not a decoration.
 */
export function buildChassis(m: Materials): ChassisBuild {
  const g = new THREE.Group();
  g.name = 'chassis';
  const carbon = m.carbon();
  const ti = m.titanium;
  const seg: number[] = [];
  const nodes = new Map<string, THREE.Vector3>();

  const line = (a: THREE.Vector3, b: THREE.Vector3) => seg.push(a.x, a.y, a.z, b.x, b.y, b.z);
  const node = (p: THREE.Vector3, r: number) => {
    const k = `${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)}`;
    if (nodes.has(k)) return;
    nodes.set(k, p);
    const s = new THREE.Mesh(new THREE.SphereGeometry(r * 1.55, 14, 10), ti);
    s.position.copy(p);
    g.add(s);
  };
  const rod = (a: THREE.Vector3, b: THREE.Vector3, r = 0.02) => {
    g.add(strut(a, b, r, carbon, 10));
    node(a, r);
    node(b, r);
    line(a, b);
  };
  const both = (fn: (s: 1 | -1) => void) => {
    fn(1);
    fn(-1);
  };

  // ---- monocoque ----------------------------------------------------------------------------------------
  g.add(box(1.64, 0.028, 1.06, carbon, 0.07, 0.215, 0)); // floor pan
  both((s) => {
    g.add(box(1.64, 0.17, 0.1, carbon, 0.07, 0.31, 0.5 * s)); // sill beams
    g.add(box(1.58, 0.36, 0.022, carbon, 0.07, 0.5, 0.545 * s)); // inner door walls
    line(V(-0.75, 0.395, 0.5 * s), V(0.89, 0.395, 0.5 * s));
    line(V(-0.75, 0.225, 0.5 * s), V(0.89, 0.225, 0.5 * s));
  });
  g.add(box(1.56, 0.3, 0.3, carbon, 0.04, 0.37, 0)); // central tunnel shell
  g.add(box(0.03, 0.52, 1.08, carbon, 0.88, 0.47, 0)); // front bulkhead / firewall
  g.add(box(0.03, 0.58, 1.08, carbon, -0.74, 0.5, 0)); // rear bulkhead
  line(V(0.88, 0.21, -0.54), V(0.88, 0.73, -0.54));
  line(V(0.88, 0.21, 0.54), V(0.88, 0.73, 0.54));
  line(V(-0.74, 0.21, -0.54), V(-0.74, 0.79, -0.54));
  line(V(-0.74, 0.21, 0.54), V(-0.74, 0.79, 0.54));

  // roll hoop behind the seats and the windscreen header
  const hoop = [V(-0.6, 0.4, 0.52), V(-0.58, 0.72, 0.5), V(-0.53, 0.93, 0.33), V(-0.5, ROOF(-0.5) - 0.025, 0.12), V(-0.5, ROOF(-0.5) - 0.02, -0.12), V(-0.53, 0.93, -0.33), V(-0.58, 0.72, -0.5), V(-0.6, 0.4, -0.52)];
  g.add(tube(hoop, 0.024, carbon, 64, 8));
  const hc = new THREE.CatmullRomCurve3(hoop, false, 'centripetal').getPoints(40);
  for (let i = 0; i < hc.length - 1; i++) line(hc[i], hc[i + 1]);
  hoop.filter((_, i) => i === 0 || i === hoop.length - 1).forEach((p) => node(p, 0.024));

  const header = [V(0.78, 0.62, -0.5), V(0.68, 0.78, -0.4), V(0.58, 0.86, -0.2), V(0.55, 0.88, 0), V(0.58, 0.86, 0.2), V(0.68, 0.78, 0.4), V(0.78, 0.62, 0.5)];
  g.add(tube(header, 0.021, carbon, 48, 8));
  const hd = new THREE.CatmullRomCurve3(header, false, 'centripetal').getPoints(30);
  for (let i = 0; i < hd.length - 1; i++) line(hd[i], hd[i + 1]);
  // roof spine
  rod(V(-0.5, ROOF(-0.5) - 0.03, 0), V(0.55, 0.86, 0), 0.016);

  // ---- front crash structure & subframe ------------------------------------------------------------------------
  both((s) => {
    rod(V(0.86, 0.3, 0.46 * s), V(1.45, 0.3, 0.42 * s));
    rod(V(1.45, 0.3, 0.42 * s), V(2.0, 0.28, 0.28 * s));
    rod(V(0.86, 0.58, 0.4 * s), V(1.5, 0.52, 0.32 * s));
    rod(V(1.5, 0.52, 0.32 * s), V(1.96, 0.36, 0.22 * s));
    rod(V(1.45, 0.3, 0.42 * s), V(1.5, 0.52, 0.32 * s), 0.016);
    rod(V(2.0, 0.28, 0.28 * s), V(1.96, 0.36, 0.22 * s), 0.016);
    rod(V(0.86, 0.3, 0.46 * s), V(1.5, 0.52, 0.32 * s), 0.014); // diagonals
    rod(V(0.86, 0.58, 0.4 * s), V(1.45, 0.3, 0.42 * s), 0.014);
  });
  rod(V(1.45, 0.3, -0.42), V(1.45, 0.3, 0.42), 0.02);
  rod(V(1.5, 0.52, -0.32), V(1.5, 0.52, 0.32), 0.018);
  rod(V(2.0, 0.28, -0.28), V(2.0, 0.28, 0.28), 0.02);
  g.add(box(0.3, 0.13, 0.5, carbon, 2.1, 0.26, 0)); // crash box
  line(V(1.95, 0.265, -0.25), V(2.25, 0.265, -0.25));
  line(V(1.95, 0.265, 0.25), V(2.25, 0.265, 0.25));

  // ---- rear crash structure & subframe -----------------------------------------------------------------------------
  both((s) => {
    rod(V(-0.76, 0.3, 0.46 * s), V(-1.3, 0.34, 0.42 * s));
    rod(V(-1.3, 0.34, 0.42 * s), V(-1.96, 0.4, 0.36 * s));
    rod(V(-0.76, 0.64, 0.4 * s), V(-1.3, 0.68, 0.34 * s));
    rod(V(-1.3, 0.68, 0.34 * s), V(-1.9, 0.72, 0.28 * s));
    rod(V(-1.3, 0.34, 0.42 * s), V(-1.3, 0.68, 0.34 * s), 0.016);
    rod(V(-1.96, 0.4, 0.36 * s), V(-1.9, 0.72, 0.28 * s), 0.016);
    rod(V(-0.76, 0.3, 0.46 * s), V(-1.3, 0.68, 0.34 * s), 0.014);
    rod(V(-0.76, 0.64, 0.4 * s), V(-1.3, 0.34, 0.42 * s), 0.014);
  });
  rod(V(-1.3, 0.34, -0.42), V(-1.3, 0.34, 0.42), 0.02);
  rod(V(-1.3, 0.68, -0.34), V(-1.3, 0.68, 0.34), 0.018);
  rod(V(-1.96, 0.4, -0.36), V(-1.96, 0.4, 0.36), 0.02);
  g.add(box(0.26, 0.14, 0.62, carbon, -2.08, 0.4, 0)); // rear crash box
  void H;

  mergeStatic(g);
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
  const lines = new THREE.LineSegments(
    lg,
    new THREE.LineBasicMaterial({ color: 0xdfe6ee, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  lines.frustumCulled = false;
  lines.visible = false;
  return { group: g, lines };
}
