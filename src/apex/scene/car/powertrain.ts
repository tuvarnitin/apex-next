import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Materials } from './materials';
import { box, strut, tube } from './helpers';
import { mergeStatic } from './merge';
import { CAR } from './profile';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Flat 800-volt pack in the floor: 24 modules, titanium lids, copper-red bus bars, bolted perimeter frame. */
export function buildBattery(m: Materials): THREE.Group {
  const g = new THREE.Group();
  g.name = 'battery';
  const frame = m.darkMetal;
  const x0 = -0.66;
  const x1 = 0.8;
  const y0 = 0.108;
  const hgt = 0.09;
  const zw = 0.47;
  // base plate and perimeter walls
  g.add(box(x1 - x0, 0.012, zw * 2, frame, (x0 + x1) / 2, y0, 0));
  for (const s of [1, -1]) {
    g.add(box(x1 - x0, hgt, 0.016, frame, (x0 + x1) / 2, y0 + hgt / 2, zw * s));
  }
  for (const xe of [x0, x1]) g.add(box(0.016, hgt, zw * 2, frame, xe, y0 + hgt / 2, 0));
  // spine rail (coolant + HV bus) between the two module banks
  g.add(box(x1 - x0 - 0.04, 0.05, 0.07, frame, (x0 + x1) / 2, y0 + 0.035, 0));

  const cols = 6;
  const pitchX = (x1 - x0 - 0.06) / cols;
  const rows = [-0.375, -0.185, 0.185, 0.375];
  const modGeo = new RoundedBoxGeometry(pitchX - 0.014, 0.066, 0.168, 3, 0.006);
  const lidGeo = new RoundedBoxGeometry(pitchX - 0.03, 0.006, 0.15, 2, 0.002);
  for (let c = 0; c < cols; c++) {
    const x = x0 + 0.03 + pitchX * (c + 0.5);
    for (const z of rows) {
      const mod = new THREE.Mesh(modGeo, m.cell);
      mod.position.set(x, y0 + 0.006 + 0.033, z);
      g.add(mod);
      const lid = new THREE.Mesh(lidGeo, m.titanium);
      lid.position.set(x, y0 + 0.006 + 0.068, z);
      g.add(lid);
      // two bus bars across each module
      for (const dx of [-0.045, 0.045]) {
        g.add(box(0.012, 0.004, 0.17, m.cable, x + dx, y0 + 0.074, z));
      }
    }
  }
  // fasteners along the walls
  for (let i = 0; i < 12; i++) {
    const x = x0 + 0.05 + ((x1 - x0 - 0.1) * i) / 11;
    for (const s of [1, -1]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 6), m.titanium);
      bolt.position.set(x, y0 + hgt + 0.002, (zw - 0.002) * s);
      g.add(bolt);
    }
  }
  mergeStatic(g);
  return g;
}

/** One axial-flux style motor: finned housing, red winding ring, titanium end caps and an output stub. Axis along Z. */
function motor(m: Materials, r: number, len: number): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 48), m.darkMetal);
  body.rotation.x = Math.PI / 2;
  g.add(body);
  const finCount = 7;
  for (let i = 0; i < finCount; i++) {
    const z = -len / 2 + len * 0.12 + ((len * 0.76) * i) / (finCount - 1);
    const fin = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.07, r * 1.07, 0.007, 48), m.titanium);
    fin.rotation.x = Math.PI / 2;
    fin.position.z = z;
    g.add(fin);
  }
  for (const s of [1, -1]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.92, 0.02, 40), m.titanium);
    cap.rotation.x = Math.PI / 2;
    cap.position.z = (len / 2 + 0.008) * s;
    g.add(cap);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.62, 0.007, 8, 40), m.cable);
    ring.position.z = (len / 2 + 0.02) * s;
    g.add(ring);
  }
  const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, len + 0.1, 16), m.titanium);
  stub.rotation.x = Math.PI / 2;
  g.add(stub);
  return g;
}

function inverter(m: Materials, w: number, h: number, d: number): THREE.Group {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(d, h, w, 3, 0.012), m.darkMetal));
  const lid = new THREE.Mesh(new RoundedBoxGeometry(d * 0.92, 0.008, w * 0.92, 2, 0.003), m.titanium);
  lid.position.y = h / 2 + 0.002;
  g.add(lid);
  const stripe = box(d * 0.5, 0.0045, 0.012, m.caliper, 0, h / 2 + 0.008, 0);
  g.add(stripe);
  for (let i = -2; i <= 2; i++) g.add(box(0.006, 0.01, w * 0.84, m.black, i * d * 0.16, h / 2 + 0.006, 0));
  return g;
}

export interface DriveBuild {
  group: THREE.Group;
  /** world-ish anchor (car space) used for annotation placement */
  centre: THREE.Vector3;
}

/** Front axle: two motors, central inverter, half-shafts and the nose-mounted radiator. */
export function buildFrontDrive(m: Materials): DriveBuild {
  const g = new THREE.Group();
  g.name = 'frontDrive';
  const F = CAR.wheel.F;
  for (const s of [1, -1]) {
    const mo = motor(m, 0.105, 0.2);
    mo.position.set(F.x - 0.02, F.r + 0.0, 0.21 * s);
    g.add(mo);
    // half-shaft to the hub
    g.add(strut(V(F.x - 0.02, F.r, 0.33 * s), V(F.x, F.r, 0.69 * s), 0.014, m.titanium, 12));
    // reduction gear housing
    const gear = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.15, 0.07, 3, 0.012), m.darkMetal);
    gear.position.set(F.x - 0.02, F.r, 0.355 * s);
    g.add(gear);
  }
  const inv = inverter(m, 0.34, 0.13, 0.2);
  inv.position.set(F.x - 0.2, F.r + 0.02, 0);
  g.add(inv);
  // radiator in the nose
  const rad = new THREE.Group();
  rad.add(box(0.05, 0.3, 0.74, m.darkMetal));
  for (let i = 0; i < 14; i++) rad.add(box(0.052, 0.3, 0.004, m.titanium, 0, 0, -0.33 + i * 0.0508));
  rad.rotation.z = -0.32;
  rad.position.set(1.74, 0.36, 0);
  g.add(rad);
  mergeStatic(g);
  return { group: g, centre: V(F.x - 0.1, F.r, 0) };
}

/** Rear axle: two larger motors, inverter stack above the gearbox, half-shafts. */
export function buildRearDrive(m: Materials): DriveBuild {
  const g = new THREE.Group();
  g.name = 'rearDrive';
  const R = CAR.wheel.R;
  for (const s of [1, -1]) {
    const mo = motor(m, 0.128, 0.25);
    mo.position.set(R.x + 0.02, R.r + 0.01, 0.23 * s);
    g.add(mo);
    g.add(strut(V(R.x + 0.02, R.r, 0.36 * s), V(R.x, R.r, 0.72 * s), 0.016, m.titanium, 12));
    const gear = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.18, 0.08, 3, 0.014), m.darkMetal);
    gear.position.set(R.x + 0.02, R.r, 0.395 * s);
    g.add(gear);
  }
  const inv = inverter(m, 0.4, 0.14, 0.24);
  inv.position.set(R.x + 0.2, R.r + 0.2, 0);
  g.add(inv);
  // gearbox housing between the motors
  g.add(new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.2, 0.18, 3, 0.02), m.darkMetal));
  g.children[g.children.length - 1].position.set(R.x + 0.02, R.r, 0);
  mergeStatic(g);
  return { group: g, centre: V(R.x, R.r + 0.05, 0) };
}

export interface HarnessBuild {
  group: THREE.Group;
  curves: THREE.CatmullRomCurve3[];
  pulses: THREE.InstancedMesh;
  update(time: number, energy: number): void;
}

/** HV cables and coolant lines. Pulses travel along the cables to visualise power flow. */
export function buildHarness(m: Materials): HarnessBuild {
  const g = new THREE.Group();
  g.name = 'harness';
  const F = CAR.wheel.F;
  const R = CAR.wheel.R;
  const curves = [
    new THREE.CatmullRomCurve3([V(0.74, 0.16, 0.0), V(0.84, 0.3, 0.0), V(1.0, 0.36, 0.0), V(F.x - 0.2, F.r + 0.03, 0)], false, 'centripetal'),
    new THREE.CatmullRomCurve3([V(-0.6, 0.16, 0.0), V(-0.9, 0.2, 0.0), V(-1.1, 0.4, 0.0), V(R.x + 0.2, R.r + 0.2, 0)], false, 'centripetal'),
  ];
  for (const s of [1, -1]) {
    curves.push(new THREE.CatmullRomCurve3([V(F.x - 0.2, F.r + 0.06, 0.1 * s), V(F.x - 0.12, F.r + 0.12, 0.17 * s), V(F.x - 0.04, F.r + 0.1, 0.21 * s)], false, 'centripetal'));
    curves.push(new THREE.CatmullRomCurve3([V(R.x + 0.2, R.r + 0.26, 0.12 * s), V(R.x + 0.12, R.r + 0.3, 0.2 * s), V(R.x + 0.04, R.r + 0.15, 0.24 * s)], false, 'centripetal'));
  }
  for (const c of curves) g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.0125, 8, false), m.cable));

  // coolant: radiator → front motors, then a pair of lines through the tunnel to the rear drive
  const cool = (pts: THREE.Vector3[], r = 0.015) => g.add(tube(pts, r, m.coolant, 50, 8));
  for (const s of [1, -1]) {
    cool([V(1.72, 0.3, 0.3 * s), V(1.6, 0.26, 0.34 * s), V(1.42, 0.24, 0.3 * s), V(F.x - 0.02, F.r - 0.1, 0.24 * s)]);
    cool([V(0.82, 0.28, 0.1 * s), V(0.2, 0.26, 0.11 * s), V(-0.6, 0.28, 0.11 * s), V(-1.0, 0.3, 0.14 * s), V(R.x + 0.1, R.r - 0.08, 0.2 * s)], 0.013);
    cool([V(1.2, 0.26, 0.1 * s), V(0.95, 0.27, 0.1 * s), V(0.82, 0.28, 0.1 * s)], 0.013);
  }
  mergeStatic(g);

  const pulsesPer = 5;
  const geo = new THREE.SphereGeometry(0.0125, 10, 8);
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 1.6, 1.1), toneMapped: false });
  const pulses = new THREE.InstancedMesh(geo, mat, curves.length * pulsesPer);
  pulses.frustumCulled = false;
  g.add(pulses);

  const tmp = new THREE.Object3D();
  const p = new THREE.Vector3();
  const tan = new THREE.Vector3();
  const up = new THREE.Vector3(1, 0, 0);
  const update = (time: number, energy: number) => {
    let k = 0;
    for (let ci = 0; ci < curves.length; ci++) {
      for (let j = 0; j < pulsesPer; j++) {
        const t = (time * 0.42 + j / pulsesPer + ci * 0.173) % 1;
        curves[ci].getPointAt(t, p);
        curves[ci].getTangentAt(t, tan);
        tmp.position.copy(p);
        tmp.quaternion.setFromUnitVectors(up, tan);
        const s = energy * Math.sin(Math.PI * t) * 1.0;
        tmp.scale.set(s * 3.2 + 0.001, s + 0.001, s + 0.001);
        tmp.updateMatrix();
        pulses.setMatrixAt(k++, tmp.matrix);
      }
    }
    pulses.instanceMatrix.needsUpdate = true;
    pulses.visible = energy > 0.01;
  };
  return { group: g, curves, pulses, update };
}
