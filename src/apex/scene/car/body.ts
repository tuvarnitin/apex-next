import * as THREE from 'three';
import { Materials, type Cutter } from './materials';
import { buildPanel, cachedSection } from './shell';
import { CAR, N1, N2, ROOF, GLASS_X0, GLASS_X1, GLASS_HALF, beltY, W, H, stations } from './profile';
import { arcSurface, box, discSector, extrude, hit, mesh, strut, tube } from './helpers';
import { clamp } from '../../core/math';

const M = N1 + N2;

export interface BodyBuild {
  front: THREE.Group;
  rear: THREE.Group;
  sideL: THREE.Group;
  sideR: THREE.Group;
  canopy: THREE.Group;
  wing: THREE.Group;
  /** meshes that make the outer skin (for raycasting and x-ray control) */
  skins: THREE.Mesh[];
  lamps: { front: THREE.Mesh[]; rear: THREE.Mesh[] };
}

function archCutter(w: { x: number; r: number }, zin: number): Cutter {
  return { type: 'arch', cx: w.x, cy: w.r, r: w.r + CAR.archClear, zin };
}

/** Dark liner: the inside of the wheel well, visible through the arch opening. */
function archLiner(w: { x: number; r: number }, zin: number, m: Materials): THREE.Group {
  const g = new THREE.Group();
  const r = w.r + CAR.archClear - 0.004;
  const a0 = THREE.MathUtils.degToRad(-35);
  const a1 = THREE.MathUtils.degToRad(215);
  for (const s of [1, -1]) {
    const wall = mesh(arcSurface(w.x, w.r, r, a0, a1, zin * s, 1.04 * s, 64), m.liner);
    g.add(wall);
    const inner = mesh(discSector(w.x, w.r, r, a0, a1, zin * s, 48), m.liner);
    g.add(inner);
    // carbon rim lip around the arch opening
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 56; i++) {
      const a = a0 + ((a1 - a0) * i) / 56;
      pts.push(new THREE.Vector3(w.x + Math.cos(a) * (r + 0.001), w.r + Math.sin(a) * (r + 0.001), s * 1.005));
    }
    g.add(tube(pts, 0.0045, m.black, 80, 6));
  }
  return g;
}

export function buildBody(m: Materials): BodyBuild {
  const skins: THREE.Mesh[] = [];
  const zinF = CAR.wheel.F.z - CAR.wheel.F.w / 2 - 0.03;
  const zinR = CAR.wheel.R.z - CAR.wheel.R.w / 2 - 0.03;

  // ---------------------------------------------------------------- front clamshell
  const front = new THREE.Group();
  front.name = 'bodyFront';
  {
    const cut: Cutter[] = [
      archCutter(CAR.wheel.F, zinF),
      // low nose intake feeding the radiator
      { type: 'xvent', cy: 0.215, cz: 0, hy: 0.036, hz: 0.33, p: 3.4, xlim: 2.17, dir: 1 },
    ];
    const geo = buildPanel({ xs: stations(CAR.xCowl + CAR.gap / 2, CAR.nose), j0: 0, j1: M, sides: 'both', thickness: CAR.thickness });
    const skin = mesh(geo, m.paint(cut), 'frontSkin');
    front.add(skin);
    skins.push(skin);
    front.add(archLiner(CAR.wheel.F, zinF, m));
    // inside of the nose intake: a dark pocket with a titanium mesh behind it
    front.add(box(0.2, 0.09, 0.7, m.liner, 2.12, 0.215, 0));
    for (let i = 0; i < 4; i++) front.add(box(0.012, 0.004, 0.66, m.black, 2.2, 0.19 + i * 0.016, 0));
  }

  // ---------------------------------------------------------------- rear clamshell
  const rear = new THREE.Group();
  rear.name = 'bodyRear';
  {
    const cut: Cutter[] = [
      archCutter(CAR.wheel.R, zinR),
      // thermal outlet above the diffuser
      { type: 'xvent', cy: 0.43, cz: 0, hy: 0.03, hz: 0.42, p: 3.2, xlim: -2.0, dir: -1 },
    ];
    const geo = buildPanel({ xs: stations(CAR.tail, CAR.xRC - CAR.gap / 2), j0: 0, j1: M, sides: 'both', thickness: CAR.thickness });
    const skin = mesh(geo, m.paint(cut), 'rearSkin');
    rear.add(skin);
    skins.push(skin);
    rear.add(archLiner(CAR.wheel.R, zinR, m));
    // inside of the thermal outlet: matte black box + louvres
    const back = box(0.28, 0.09, 0.9, m.liner, -2.14, 0.43, 0);
    rear.add(back);
    for (let i = 0; i < 5; i++) {
      rear.add(box(0.22, 0.004, 0.84, m.black, -2.2, 0.41 + i * 0.016, 0));
    }
  }

  // ---------------------------------------------------------------- door / side panels
  const sideCut: Cutter[] = [
    // the long side channel intake
    { type: 'side', cx: -0.8, cy: 0.4, hx: 0.38, hy: 0.075, p: 3.4, zmin: 0.6, angle: THREE.MathUtils.degToRad(5) },
  ];
  const makeSide = (right: boolean) => {
    const g = new THREE.Group();
    g.name = right ? 'sideR' : 'sideL';
    const geo = buildPanel({
      xs: stations(CAR.xRC + CAR.gap / 2, CAR.xCowl - CAR.gap / 2),
      j0: N1,
      j1: M,
      sides: right ? 'right' : 'left',
      thickness: CAR.thickness,
    });
    const skin = mesh(geo, m.paint(sideCut), g.name + 'Skin');
    g.add(skin);
    skins.push(skin);
    // intake interior: dark pocket with horizontal louvres
    const s = right ? 1 : -1;
    const zc = 0.86 * s;
    g.add(box(0.9, 0.2, 0.18, m.liner, -0.8, 0.4, zc));
    for (let i = 0; i < 5; i++) g.add(box(0.74, 0.004, 0.2, m.black, -0.8, 0.355 + i * 0.022, 0.9 * s));
    // carbon sill blade
    g.add(box(1.4, 0.03, 0.05, m.carbonDark, -0.0, 0.135, 0.935 * s));
    return g;
  };
  const sideR = makeSide(true);
  const sideL = makeSide(false);

  // ---------------------------------------------------------------- canopy (glass, roof, pillars)
  const canopy = new THREE.Group();
  canopy.name = 'canopy';
  {
    const xsG: number[] = [];
    for (let x = GLASS_X0; x <= GLASS_X1 + 1e-6; x += 0.02) xsG.push(x);
    const dome = (offset = 0, tMax = 1, tMin = 0) => {
      const rows: THREE.Vector3[][] = [];
      for (const x of xsG) {
        const yb = beltY(x) - 0.01;
        const top = Math.max(ROOF(x) + offset, yb + 0.012);
        const zg = GLASS_HALF(x) + offset;
        const row: THREE.Vector3[] = [];
        const nG = 2.25;
        const steps = 34;
        for (let i = 0; i <= steps; i++) {
          const t = tMin + (tMax - tMin) * (i / steps);
          const phi = t * (Math.PI / 2);
          row.push(new THREE.Vector3(x, yb + (top - yb) * Math.pow(Math.cos(phi), 2 / nG), zg * Math.pow(Math.sin(phi), 2 / nG)));
        }
        rows.push(row);
      }
      return rows;
    };
    const gridGeo = (rows: THREE.Vector3[][], mirror: boolean) => {
      const R = rows.length;
      const C = rows[0].length;
      const pos: number[] = [];
      const idx: number[] = [];
      const uv: number[] = [];
      for (let i = 0; i < R; i++)
        for (let c = 0; c < C; c++) {
          const p = rows[i][c];
          pos.push(p.x, p.y, mirror ? -p.z : p.z);
          uv.push(p.x * 1.6, (mirror ? -1 : 1) * c * 0.18);
        }
      for (let i = 0; i < R - 1; i++)
        for (let c = 0; c < C - 1; c++) {
          const a = i * C + c;
          const b = a + 1;
          const d = a + C;
          const e = d + 1;
          if (mirror) idx.push(a, d, b, b, d, e);
          else idx.push(a, b, d, b, e, d);
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    };
    const glassRows = dome();
    for (const mirror of [false, true]) {
      const glass = mesh(gridGeo(glassRows, mirror), m.glass, 'glass');
      glass.renderOrder = 3;
      canopy.add(glass);
    }
    // carbon roof panel
    const roofRows = dome(0.004, 0.36, 0).filter((_, i) => xsG[i] > -0.52 && xsG[i] < 0.22);
    for (const mirror of [false, true]) {
      const roof = mesh(gridGeo(roofRows, mirror), m.carbon([], 1), 'roof');
      canopy.add(roof);
    }
    // A-pillar / roof rails: slim carbon tubes along the glass edge
    for (const s of [1, -1]) {
      const pts: THREE.Vector3[] = [];
      for (let x = GLASS_X1 - 0.02; x >= GLASS_X0 + 0.02; x -= 0.06) {
        const yb = beltY(x) - 0.01;
        const top = Math.max(ROOF(x), yb + 0.012);
        const zg = GLASS_HALF(x);
        const t = 0.82;
        const phi = t * (Math.PI / 2);
        pts.push(new THREE.Vector3(x, yb + (top - yb) * Math.pow(Math.cos(phi), 2 / 2.25) + 0.002, s * zg * Math.pow(Math.sin(phi), 2 / 2.25)));
      }
      canopy.add(tube(pts, 0.011, m.carbon([], 1), 60, 8));
    }
  }

  // ---------------------------------------------------------------- mirrors (on the side panels)
  for (const g of [sideR, sideL]) {
    const s = g === sideR ? 1 : -1;
    const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.12, 6, 14), m.carbon([], 1));
    pod.rotation.z = Math.PI / 2;
    pod.rotation.y = 0.0;
    pod.position.set(0.52, 0.83, 0.78 * s);
    pod.scale.set(1, 1, 0.8);
    g.add(pod);
    g.add(strut(new THREE.Vector3(0.5, 0.775, 0.7 * s), new THREE.Vector3(0.52, 0.82, 0.78 * s), 0.008, m.black));
  }

  // ---------------------------------------------------------------- light signatures
  const lamps = { front: [] as THREE.Mesh[], rear: [] as THREE.Mesh[] };
  front.updateMatrixWorld(true);
  rear.updateMatrixWorld(true);
  const frontSkin = skins[0];
  const rearSkin = skins[1];
  // front: thin LED blade sweeping from the nose to the fender crest
  for (const s of [1, -1]) {
    const pts: THREE.Vector3[] = [];
    const plan: [number, number][] = [
      [2.12, 0.28],
      [2.06, 0.4],
      [1.97, 0.52],
      [1.87, 0.63],
      [1.76, 0.73],
      [1.64, 0.82],
    ];
    for (const [x, z] of plan) {
      const h = hit([frontSkin], new THREE.Vector3(x, 2, z * s), new THREE.Vector3(0, -1, 0));
      if (h) pts.push(h.p.addScaledVector(h.n, 0.004).setZ(h.p.z));
    }
    if (pts.length > 3) {
      const led = tube(pts, 0.0055, m.ledWhite, 60, 6);
      front.add(led);
      lamps.front.push(led);
    }
  }
  // rear: full-width light bar that wraps around the Kamm tail
  {
    const pts: THREE.Vector3[] = [];
    for (let z = -0.8; z <= 0.8001; z += 0.04) {
      const h = hit([rearSkin], new THREE.Vector3(-4, 0.66, z), new THREE.Vector3(1, 0, 0));
      if (h) pts.push(h.p.addScaledVector(new THREE.Vector3(-1, 0, 0), 0.0045));
    }
    if (pts.length > 6) {
      const bar = tube(pts, 0.0085, m.ledRed, 120, 6);
      bar.scale.set(1, 0.7, 1);
      rear.add(bar);
      lamps.rear.push(bar);
      // a short vertical stop-light marker each side
      for (const s of [1, -1]) {
        const hh = hit([rearSkin], new THREE.Vector3(-4, 0.55, 0.64 * s), new THREE.Vector3(1, 0, 0));
        if (hh) {
          const a = hh.p.clone().add(new THREE.Vector3(-0.004, -0.03, 0));
          const b = hh.p.clone().add(new THREE.Vector3(-0.004, 0.055, 0));
          const t = strut(a, b, 0.0065, m.ledRed);
          rear.add(t);
          lamps.rear.push(t);
        }
      }
    }
  }

  // ---------------------------------------------------------------- active rear wing
  const wing = new THREE.Group();
  wing.name = 'wing';
  {
    const foil = new THREE.Shape();
    const c = 0.3;
    foil.moveTo(0, 0);
    foil.bezierCurveTo(0.02, 0.028, 0.14, 0.04, c, 0.008);
    foil.lineTo(c, -0.004);
    foil.bezierCurveTo(0.14, 0.004, 0.03, -0.008, 0, 0);
    const blade = new THREE.Mesh(extrude(foil, 1.64, 0.0, 24), m.carbon([], 1));
    // The foil lies in XY with its leading edge at x = 0 and the extrusion runs along +Z.
    // Turning it half a revolution about Y puts the leading edge towards the nose.
    blade.rotation.y = Math.PI;
    blade.position.set(-1.82, 0.99, 0.82);
    wing.add(blade);
    for (const s of [1, -1]) {
      const plate = box(0.34, 0.1, 0.01, m.carbon([], 1), -1.97, 0.99, 0.83 * s);
      wing.add(plate);
      const stripe = box(0.2, 0.012, 0.0125, m.caliper, -1.97, 0.99, 0.83 * s);
      wing.add(stripe);
      const a = new THREE.Vector3(-1.9, H(-1.9) - 0.03, 0.34 * s);
      const b = new THREE.Vector3(-1.98, 0.99, 0.34 * s);
      wing.add(strut(a, b, 0.012, m.carbon([], 1), 10, 0.016));
    }
  }

  return { front, rear, sideL, sideR, canopy, wing, skins, lamps };
}
