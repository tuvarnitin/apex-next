import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Materials } from './materials';
import { box, strut } from './helpers';
import { mergeStatic } from './merge';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const rbox = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, r = 0.012) => {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), mat);
  m.position.set(x, y, z);
  return m;
};

export interface InteriorBuild {
  group: THREE.Group;
  /** emissive trim: brightness is driven by the director (state.ambient) */
  ambient: THREE.MeshBasicMaterial[];
  redraw: () => void;
  /** where the driver's eyes sit, for the cockpit camera */
  driverEye: THREE.Vector3;
}

function drawCluster(c: HTMLCanvasElement) {
  const g = c.getContext('2d')!;
  const w = c.width;
  const h = c.height;
  g.fillStyle = '#050607';
  g.fillRect(0, 0, w, h);
  const mono = '"JetBrains Mono Variable", ui-monospace, monospace';
  const sans = '"Archivo Variable", system-ui, sans-serif';
  // speed arc
  g.strokeStyle = 'rgba(184,189,196,0.28)';
  g.lineWidth = 3;
  const cx = w / 2;
  const cy = h * 0.92;
  const R = h * 0.78;
  for (let i = 0; i <= 48; i++) {
    const a = Math.PI * (1.12 + (i / 48) * 0.76);
    const r0 = R - (i % 6 === 0 ? 28 : 14);
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    g.stroke();
  }
  g.strokeStyle = '#d92832';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(cx, cy, R + 10, Math.PI * 1.12, Math.PI * 1.42);
  g.stroke();
  g.fillStyle = '#f3f1ec';
  g.textAlign = 'center';
  g.font = `600 ${h * 0.34}px ${sans}`;
  g.fillText('000', cx, h * 0.62);
  g.fillStyle = '#858b94';
  g.font = `500 ${h * 0.075}px ${mono}`;
  g.fillText('KM/H', cx, h * 0.74);
  // left: drive mode, right: state of charge
  g.textAlign = 'left';
  g.font = `500 ${h * 0.07}px ${mono}`;
  g.fillStyle = '#858b94';
  g.fillText('MODE', w * 0.06, h * 0.3);
  g.fillStyle = '#f3f1ec';
  g.font = `600 ${h * 0.12}px ${sans}`;
  g.fillText('TRACK', w * 0.06, h * 0.44);
  g.textAlign = 'right';
  g.fillStyle = '#858b94';
  g.font = `500 ${h * 0.07}px ${mono}`;
  g.fillText('CHARGE', w * 0.94, h * 0.3);
  g.fillStyle = '#f3f1ec';
  g.font = `600 ${h * 0.12}px ${sans}`;
  g.fillText('92%', w * 0.94, h * 0.44);
  g.fillStyle = 'rgba(184,189,196,0.2)';
  g.fillRect(w * 0.72, h * 0.52, w * 0.22, 5);
  g.fillStyle = '#f3f1ec';
  g.fillRect(w * 0.72, h * 0.52, w * 0.22 * 0.92, 5);
}

function drawCentre(c: HTMLCanvasElement) {
  const g = c.getContext('2d')!;
  const w = c.width;
  const h = c.height;
  g.fillStyle = '#060708';
  g.fillRect(0, 0, w, h);
  const mono = '"JetBrains Mono Variable", ui-monospace, monospace';
  const sans = '"Archivo Variable", system-ui, sans-serif';
  g.fillStyle = '#f3f1ec';
  g.font = `700 ${h * 0.2}px ${sans}`;
  g.textAlign = 'left';
  g.fillText('APEX', w * 0.08, h * 0.32);
  g.fillStyle = '#d92832';
  g.fillRect(w * 0.08, h * 0.38, w * 0.12, 4);
  g.fillStyle = '#858b94';
  g.font = `500 ${h * 0.07}px ${mono}`;
  const rows = ['POWER      1,200 kW', 'TORQUE MAP  LINEAR', 'REGEN       LEVEL 2', 'AERO        ACTIVE'];
  rows.forEach((r, i) => g.fillText(r, w * 0.08, h * (0.56 + i * 0.12)));
}

export function buildInterior(m: Materials): InteriorBuild {
  const g = new THREE.Group();
  g.name = 'cabin';
  const leather = m.leather;
  const suede = m.suede;
  const carbon = m.carbon();
  const ti = m.titanium;

  const mkAmbient = (c: number, i: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), toneMapped: false });
  const ambWarm = mkAmbient(0xffd9b0, 0);
  const ambRed = mkAmbient(0xd92832, 0);
  const ambient = [ambWarm, ambRed];

  const driverZ = -0.3; // left-hand drive: +Z is the car's right-hand side

  // ---- floor & footwell -----------------------------------------------------------------------------
  g.add(box(1.5, 0.006, 0.92, suede, 0.1, 0.232, 0));
  g.add(box(0.5, 0.01, 0.34, suede, 0.62, 0.34, 0).rotateZ(-0.5)); // toe board

  // ---- seats --------------------------------------------------------------------------------------------
  for (const z of [driverZ, 0.3]) {
    const seat = new THREE.Group();
    seat.add(rbox(0.5, 0.085, 0.46, leather, -0.12, 0.29, z, 0.03));
    for (const s of [1, -1]) seat.add(rbox(0.46, 0.12, 0.06, suede, -0.12, 0.325, z + 0.235 * s, 0.025)); // cushion bolsters
    const back = new THREE.Group();
    back.add(rbox(0.1, 0.56, 0.42, leather, 0, 0, 0, 0.04));
    for (const s of [1, -1]) {
      const b = rbox(0.14, 0.48, 0.07, suede, 0.025, 0.02, 0.235 * s, 0.03);
      back.add(b);
    }
    back.add(rbox(0.1, 0.17, 0.26, leather, 0.0, 0.33, 0, 0.04)); // integrated head restraint
    for (const s of [1, -1]) back.add(box(0.004, 0.44, 0.004, m.stitch, 0.052, 0.0, 0.06 * s));
    back.position.set(-0.4, 0.57, z);
    back.rotation.z = 0.36;
    seat.add(back);
    for (const s of [1, -1]) seat.add(box(0.5, 0.012, 0.014, ti, -0.12, 0.248, z + 0.12 * s));
    g.add(seat);
  }

  // ---- dashboard ------------------------------------------------------------------------------------------
  g.add(rbox(0.34, 0.11, 1.04, suede, 0.64, 0.66, 0, 0.04));
  g.add(rbox(0.28, 0.12, 1.0, carbon, 0.7, 0.55, 0, 0.02));
  const hood = rbox(0.16, 0.085, 0.4, leather, 0.54, 0.735, driverZ, 0.03);
  g.add(hood);
  // red accent line under the dash
  const trim = box(0.004, 0.006, 0.96, ambRed, 0.545, 0.585, 0);
  g.add(trim);
  const trim2 = box(0.004, 0.005, 0.5, ambWarm, 0.535, 0.5, 0);
  g.add(trim2);

  // ---- screens -----------------------------------------------------------------------------------------------
  const eye = V(-0.26, 0.95, driverZ);
  const clusterCv = document.createElement('canvas');
  clusterCv.width = 1024;
  clusterCv.height = 384;
  const centreCv = document.createElement('canvas');
  centreCv.width = 640;
  centreCv.height = 400;
  const clusterTex = new THREE.CanvasTexture(clusterCv);
  const centreTex = new THREE.CanvasTexture(centreCv);
  clusterTex.colorSpace = centreTex.colorSpace = THREE.SRGBColorSpace;
  clusterTex.anisotropy = centreTex.anisotropy = 8;
  const redraw = () => {
    drawCluster(clusterCv);
    drawCentre(centreCv);
    clusterTex.needsUpdate = true;
    centreTex.needsUpdate = true;
  };
  redraw();
  const cluster = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.112), new THREE.MeshBasicMaterial({ map: clusterTex, toneMapped: false }));
  cluster.position.set(0.47, 0.745, driverZ);
  cluster.lookAt(eye);
  g.add(cluster);
  const centre = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.12), new THREE.MeshBasicMaterial({ map: centreTex, toneMapped: false }));
  centre.position.set(0.55, 0.615, -0.01);
  centre.lookAt(V(-0.2, 0.85, -0.18));
  g.add(centre);
  const bezel = rbox(0.205, 0.134, 0.02, m.gloss, 0.552, 0.614, -0.01, 0.01);
  bezel.lookAt(V(-0.2, 0.85, -0.18));
  g.add(bezel);

  // ---- steering wheel (squircle) ---------------------------------------------------------------------------------
  const wheel = new THREE.Group();
  {
    const pts: THREE.Vector3[] = [];
    const a = 0.165;
    const b = 0.125;
    const n = 4;
    for (let i = 0; i < 72; i++) {
      const t = (i / 72) * Math.PI * 2;
      const c = Math.cos(t);
      const s = Math.sin(t);
      pts.push(V(Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * a, Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * b, 0));
    }
    const rim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 144, 0.0165, 12, true), leather);
    wheel.add(rim);
    for (const s of [1, -1]) {
      const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.1, 6, 14), suede);
      grip.position.set(a * s * 0.99, 0, 0);
      wheel.add(grip);
    }
    wheel.add(box(0.05, 0.005, 0.0, m.stitch, 0, b, 0.017)); // 12 o'clock marker
    wheel.add(rbox(0.12, 0.06, 0.03, carbon, 0, 0, 0, 0.01));
    for (const s of [1, -1]) wheel.add(rbox(0.1, 0.022, 0.018, carbon, 0.1 * s, 0, 0, 0.006));
    // wheel-hub readout: a dark glass strip with a speed figure, not a blank emissive panel
    const hubCv = document.createElement('canvas');
    hubCv.width = 300;
    hubCv.height = 120;
    {
      const c = hubCv.getContext('2d')!;
      c.fillStyle = '#050608';
      c.fillRect(0, 0, 300, 120);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#f3f1ec';
      c.font = '600 54px "JetBrains Mono Variable", ui-monospace, monospace';
      c.fillText('000', 150, 48);
      c.fillStyle = '#858b94';
      c.font = '500 18px "JetBrains Mono Variable", ui-monospace, monospace';
      c.fillText('KM/H   READY', 150, 96);
      c.fillStyle = '#d92832';
      c.fillRect(22, 58, 4, 4);
    }
    const hubTex = new THREE.CanvasTexture(hubCv);
    hubTex.colorSpace = THREE.SRGBColorSpace;
    hubTex.anisotropy = 8;
    const hubScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.03), new THREE.MeshBasicMaterial({ map: hubTex, toneMapped: false }));
    hubScreen.position.z = 0.0165;
    wheel.add(hubScreen);
    const startBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 16), m.caliper);
    startBtn.rotation.x = Math.PI / 2;
    startBtn.position.set(0.045, -0.032, 0.018);
    wheel.add(startBtn);
    // paddles sit behind the rim
    for (const s of [1, -1]) {
      const p = rbox(0.012, 0.09, 0.03, ti, 0.16 * s, -0.01, -0.03, 0.004);
      wheel.add(p);
    }
  }
  wheel.position.set(0.4, 0.745, driverZ);
  wheel.lookAt(wheel.position.clone().add(V(-1, 0.42, 0)));
  g.add(wheel);
  g.add(strut(V(0.42, 0.74, driverZ), V(0.62, 0.64, driverZ), 0.016, m.darkMetal, 12));

  // ---- centre console, controls, pedals ------------------------------------------------------------------------
  g.add(rbox(0.46, 0.06, 0.24, carbon, 0.22, 0.52, 0, 0.02));
  g.add(rbox(0.3, 0.014, 0.2, leather, 0.2, 0.555, 0, 0.006));
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.022, 36), ti);
  dial.position.set(0.28, 0.575, 0);
  g.add(dial);
  const dialRing = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.0025, 6, 36), m.caliper);
  dialRing.rotation.x = Math.PI / 2;
  dialRing.position.set(0.28, 0.588, 0);
  g.add(dialRing);
  for (let i = 0; i < 3; i++) g.add(box(0.026, 0.008, 0.026, m.black, 0.14 + i * 0.045, 0.565, 0.05));
  for (const s of [1, -1]) g.add(strut(V(0.4, 0.5, 0.1 * s), V(0.5, 0.45, 0.1 * s), 0.012, ti, 8));
  for (let i = 0; i < 3; i++) {
    const p = rbox(0.012, 0.1, 0.055, ti, 0.76, 0.3, driverZ + (i - 1) * 0.08, 0.004);
    p.rotation.z = 0.5;
    g.add(p);
  }

  // door-side ambient strips follow the sills
  for (const s of [1, -1]) g.add(box(1.2, 0.004, 0.006, ambWarm, 0.05, 0.43, 0.52 * s));

  mergeStatic(g);
  return { group: g, ambient, redraw, driverEye: eye };
}
