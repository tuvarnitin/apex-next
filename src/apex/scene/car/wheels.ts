import * as THREE from 'three';
import type { Materials } from './materials';
import { CAR } from './profile';
import { box, extrude, mesh, roundedRect } from './helpers';

export interface WheelSpec {
  x: number;
  r: number;
  w: number;
  z: number;
}

/**
 * Wheel + tyre, built about the origin with the axle along Z and the outer face towards +Z.
 * Mirror it for the left side by rotating 180° about Y.
 */
export function buildWheel(spec: WheelSpec, m: Materials): THREE.Group {
  const g = new THREE.Group();
  const R = spec.r;
  const w = spec.w;
  const rimR = R - 0.098;

  // Tyre ---------------------------------------------------------------------------------------
  const prof: THREE.Vector2[] = [];
  const hw = w / 2;
  const P = (r: number, a: number) => prof.push(new THREE.Vector2(r, a));
  P(rimR - 0.004, -hw * 0.5);
  P(rimR + 0.006, -hw * 0.66);
  P(rimR + 0.03, -hw * 0.9);
  P(rimR + 0.058, -hw * 0.99);
  P(R - 0.026, -hw * 0.9);
  P(R - 0.009, -hw * 0.7);
  P(R - 0.0015, -hw * 0.5);
  P(R, -hw * 0.3);
  P(R, hw * 0.3);
  P(R - 0.0015, hw * 0.5);
  P(R - 0.009, hw * 0.7);
  P(R - 0.026, hw * 0.9);
  P(rimR + 0.058, hw * 0.99);
  P(rimR + 0.03, hw * 0.9);
  P(rimR + 0.006, hw * 0.66);
  P(rimR - 0.004, hw * 0.5);
  const tyreGeo = new THREE.LatheGeometry(prof, 120);
  tyreGeo.rotateX(Math.PI / 2);
  const tyre = mesh(tyreGeo, m.rubber, 'tyre');
  g.add(tyre);

  // Tread grooves – three shallow rings so the contact patch reads
  for (const zz of [-hw * 0.16, hw * 0.16]) {
    const groove = new THREE.Mesh(new THREE.TorusGeometry(R - 0.0008, 0.0025, 4, 120), m.black);
    groove.position.z = zz;
    g.add(groove);
  }

  // Rim barrel ---------------------------------------------------------------------------------
  const barrelProf: THREE.Vector2[] = [];
  const bp = (r: number, a: number) => barrelProf.push(new THREE.Vector2(r, a));
  bp(rimR - 0.016, -hw * 0.62);
  bp(rimR - 0.004, -hw * 0.66);
  bp(rimR + 0.002, -hw * 0.6);
  bp(rimR - 0.012, -hw * 0.5);
  bp(rimR - 0.012, hw * 0.5);
  bp(rimR + 0.002, hw * 0.6);
  bp(rimR - 0.004, hw * 0.66);
  bp(rimR - 0.016, hw * 0.62);
  const barrelGeo = new THREE.LatheGeometry(barrelProf, 96);
  barrelGeo.rotateX(Math.PI / 2);
  g.add(mesh(barrelGeo, m.darkMetal, 'barrel'));

  // Machined lip ring on the outer face
  const lip = new THREE.Mesh(new THREE.TorusGeometry(rimR - 0.004, 0.0065, 8, 96), m.titanium);
  lip.position.z = hw * 0.64;
  g.add(lip);

  // Spokes: five twin-spokes, tapered, with a slight dish -----------------------------------------
  const spokeShape = new THREE.Shape();
  const r0 = 0.052;
  const r1 = rimR - 0.012;
  spokeShape.moveTo(r0, -0.021);
  spokeShape.lineTo(r1 * 0.55, -0.019);
  spokeShape.quadraticCurveTo(r1 * 0.86, -0.021, r1, -0.0125);
  spokeShape.lineTo(r1, 0.0125);
  spokeShape.quadraticCurveTo(r1 * 0.86, 0.021, r1 * 0.55, 0.019);
  spokeShape.lineTo(r0, 0.021);
  spokeShape.closePath();
  const spokeGeo = extrude(spokeShape, 0.022, 0.0035, 10);
  const spokes = new THREE.Group();
  const sepAngle = THREE.MathUtils.degToRad(8.2);
  for (let i = 0; i < 5; i++) {
    for (const s of [-1, 1]) {
      const sp = new THREE.Mesh(spokeGeo, m.titanium);
      sp.rotation.z = (i / 5) * Math.PI * 2 + s * sepAngle;
      sp.position.z = hw * 0.34;
      spokes.add(sp);
    }
  }
  g.add(spokes);

  // Hub, centre-lock nut and the red marker ring ---------------------------------------------------
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.066, 0.06, 40), m.darkMetal);
  hub.rotation.x = Math.PI / 2;
  hub.position.z = hw * 0.4;
  g.add(hub);
  const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.03, 6), m.titanium);
  nut.rotation.x = Math.PI / 2;
  nut.position.z = hw * 0.4 + 0.034;
  g.add(nut);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.049, 0.0032, 8, 48), m.caliper);
  ring.position.z = hw * 0.4 + 0.03;
  g.add(ring);

  g.userData.radius = R;
  return g;
}

/** Brake disc + caliper. Built with the same axle convention as the wheel. */
export function buildBrake(spec: WheelSpec, m: Materials): THREE.Group {
  const g = new THREE.Group();
  const discR = spec.r - 0.165;
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 40), m.darkMetal);
  hat.rotation.x = Math.PI / 2;
  hat.position.z = 0.012;
  g.add(hat);

  // slotted disc: ring with drilled-hole look from a shape with holes
  const shape = new THREE.Shape();
  shape.absarc(0, 0, discR, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.1, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const holes = 36;
  for (let i = 0; i < holes; i++) {
    const a = (i / holes) * Math.PI * 2;
    const rr = discR * 0.78 + (i % 2) * 0.0;
    const h = new THREE.Path();
    h.absarc(Math.cos(a) * rr, Math.sin(a) * rr, 0.0062, 0, Math.PI * 2, true);
    shape.holes.push(h);
  }
  const discGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false, curveSegments: 40 });
  const disc = new THREE.Mesh(discGeo, m.brakeDisc);
  disc.position.z = -0.012;
  g.add(disc);

  // Caliper: a rounded block straddling the disc, with the APEX stripe inset
  const cal = new THREE.Group();
  const body = new THREE.Mesh(extrude(roundedRect(0.19, 0.075, 0.025), 0.07, 0.006), m.caliper);
  body.position.z = -0.035;
  cal.add(body);
  const stripe = box(0.12, 0.012, 0.004, m.black, 0, 0, 0.0398);
  cal.add(stripe);
  const pistons = new THREE.Group();
  for (const px of [-0.05, 0, 0.05]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 16), m.titanium);
    p.rotation.x = Math.PI / 2;
    p.position.set(px, 0, 0.037);
    pistons.add(p);
  }
  cal.add(pistons);
  const ang = THREE.MathUtils.degToRad(155);
  const rad = discR - 0.04;
  cal.position.set(Math.cos(ang) * rad, Math.sin(ang) * rad, 0.004);
  cal.rotation.z = ang + Math.PI / 2;
  g.add(cal);
  g.userData.caliper = cal;
  return g;
}
