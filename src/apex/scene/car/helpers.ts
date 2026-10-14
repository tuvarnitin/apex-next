import * as THREE from 'three';

/** Convenience mesh factory that also enables the right shadow/cull defaults. */
export function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, name = ''): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.name = name;
  return m;
}

/** A cylinder from point a to point b. */
export function strut(a: THREE.Vector3, b: THREE.Vector3, radius: number, mat: THREE.Material, seg = 10, radiusB = radius): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radiusB, radius, len, seg, 1);
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
}

export function tube(points: THREE.Vector3[], radius: number, mat: THREE.Material, seg = 80, radial = 6, closed = false): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points, closed, 'centripetal');
  return new THREE.Mesh(new THREE.TubeGeometry(curve, seg, radius, radial, closed), mat);
}

export function box(w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  return m;
}

/** Rounded-rectangle shape (centred) for plates, bezels and seats. */
export function roundedRect(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export function extrude(shape: THREE.Shape, depth: number, bevel = 0.004, curveSegments = 12): THREE.ExtrudeGeometry {
  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments,
  });
}

/** Curved surface patch around the wheel axis (used for arch liners). */
export function arcSurface(cx: number, cy: number, r: number, a0: number, a1: number, z0: number, z1: number, seg = 48): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const a = a0 + ((a1 - a0) * i) / seg;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    pos.push(x, y, z0, x, y, z1);
    if (i < seg) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function discSector(cx: number, cy: number, r: number, a0: number, a1: number, z: number, seg = 48): THREE.BufferGeometry {
  const pos: number[] = [cx, cy, z];
  const idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const a = a0 + ((a1 - a0) * i) / seg;
    pos.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z);
    if (i < seg) idx.push(0, i + 1, i + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Cast a ray at a set of meshes and return the first hit point + normal in world space. */
const ray = new THREE.Raycaster();
export function hit(meshes: THREE.Object3D[], origin: THREE.Vector3, dir: THREE.Vector3): { p: THREE.Vector3; n: THREE.Vector3 } | null {
  ray.set(origin, dir.clone().normalize());
  const res = ray.intersectObjects(meshes, false);
  if (!res.length) return null;
  const n = res[0].face ? res[0].face.normal.clone() : new THREE.Vector3(0, 1, 0);
  return { p: res[0].point.clone(), n };
}

export function disposeTree(o: THREE.Object3D) {
  o.traverse((c) => {
    const m = c as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
  });
}
