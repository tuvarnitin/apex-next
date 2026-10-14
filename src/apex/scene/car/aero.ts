import * as THREE from 'three';
import type { Materials } from './materials';
import { box } from './helpers';
import { W } from './profile';
import { mergeStatic } from './merge';

/** Flat underbody following the planform, upswept rear diffuser with strakes, front splitter and dive planes. */
export function buildAero(m: Materials): THREE.Group {
  const g = new THREE.Group();
  g.name = 'aero';
  const carbon = m.carbon();
  // Underbody carbon is matte and dark: it should read as a shadowed part, never as a bright reflector.
  carbon.color.setHex(0x5a5f66);
  carbon.roughness = 0.62;
  carbon.clearcoat = 0.2;
  carbon.metalness = 0.15;
  carbon.envMapIntensity = 0.45;

  // floor ------------------------------------------------------------------------------------------------
  const shape = new THREE.Shape();
  const xs: number[] = [];
  for (let x = -1.55; x <= 1.95; x += 0.05) xs.push(x);
  const hw = (x: number) => Math.max(0.2, W(x) * 0.86);
  shape.moveTo(xs[0], -hw(xs[0]));
  for (const x of xs) shape.lineTo(x, -hw(x));
  for (let i = xs.length - 1; i >= 0; i--) shape.lineTo(xs[i], hw(xs[i]));
  shape.lineTo(xs[0], -hw(xs[0]));
  const floorGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.022, bevelEnabled: false });
  floorGeo.rotateX(-Math.PI / 2);
  floorGeo.translate(0, 0.07, 0);
  g.add(new THREE.Mesh(floorGeo, carbon));

  // rear diffuser ---------------------------------------------------------------------------------------------
  const x0 = -1.55;
  const x1 = -2.27;
  const y0 = 0.07;
  const y1 = 0.31;
  const ang = Math.atan2(y1 - y0, x0 - x1);
  const len = Math.hypot(x0 - x1, y1 - y0);
  const diff = box(len, 0.012, 1.26, carbon, (x0 + x1) / 2, (y0 + y1) / 2 + 0.01, 0);
  diff.rotation.z = -ang;
  g.add(diff);
  for (const z of [-0.5, -0.25, 0, 0.25, 0.5]) {
    const strake = box(len, 0.1, 0.008, carbon, (x0 + x1) / 2, (y0 + y1) / 2 + 0.05, z);
    strake.rotation.z = -ang;
    g.add(strake);
  }
  for (const s of [1, -1]) {
    const plate = box(len, 0.13, 0.01, carbon, (x0 + x1) / 2, (y0 + y1) / 2 + 0.06, 0.65 * s);
    plate.rotation.z = -ang;
    g.add(plate);
  }

  // front splitter + end plates ----------------------------------------------------------------------------------
  const sp = new THREE.Shape();
  sp.moveTo(1.8, -0.62);
  sp.lineTo(2.3, -0.4);
  sp.quadraticCurveTo(2.44, 0, 2.3, 0.4);
  sp.lineTo(1.8, 0.62);
  sp.closePath();
  const splGeo = new THREE.ExtrudeGeometry(sp, { depth: 0.014, bevelEnabled: false });
  splGeo.rotateX(-Math.PI / 2);
  splGeo.translate(0, 0.09, 0);
  g.add(new THREE.Mesh(splGeo, carbon));
  const lipRed = box(0.5, 0.004, 0.01, m.caliper, 2.33, 0.112, 0);
  void lipRed;
  for (const s of [1, -1]) {
    const ep = box(0.4, 0.07, 0.008, carbon, 2.08, 0.13, 0.5 * s);
    ep.rotation.y = -0.2 * s;
    g.add(ep);
    // dive plane
    const canard = box(0.2, 0.007, 0.17, carbon, 2.0, 0.19, 0.72 * s);
    canard.rotation.x = 0.1 * s;
    canard.rotation.y = -0.18 * s;
    g.add(canard);
  }
  mergeStatic(g);
  return g;
}
