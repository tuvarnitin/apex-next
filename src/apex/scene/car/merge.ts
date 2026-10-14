import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Collapses every static mesh below `root` into one mesh per material, expressed in the root's own
 * space. A detailed assembly (hundreds of struts, bolts and plates) then costs a handful of draw calls
 * instead of hundreds. Instanced meshes, lines and multi-material meshes are left alone.
 */
export function mergeStatic(root: THREE.Object3D) {
  root.updateWorldMatrix(true, true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const victims: THREE.Mesh[] = [];
  const tmp = new THREE.Matrix4();

  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh || Array.isArray(m.material)) return;
    if (m.userData.keep) return;
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    for (const name of Object.keys(g.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name);
    }
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    m.updateWorldMatrix(true, false);
    g.applyMatrix4(tmp.multiplyMatrices(inv, m.matrixWorld));
    const list = buckets.get(m.material);
    if (list) list.push(g);
    else buckets.set(m.material, [g]);
    victims.push(m);
  });

  for (const v of victims) {
    v.parent?.remove(v);
    v.geometry.dispose();
  }
  for (const [mat, geos] of buckets) {
    const merged = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
    if (geos.length > 1) geos.forEach((g) => g.dispose());
    if (!merged) continue;
    merged.computeBoundingBox();
    merged.computeBoundingSphere();
    const mesh = new THREE.Mesh(merged, mat);
    mesh.matrixAutoUpdate = true;
    root.add(mesh);
  }
}

/** Bounding-box centre of everything below `root`, in the space of `space` (default: root's parent chain = world). */
export function centreOf(root: THREE.Object3D, out = new THREE.Vector3()): THREE.Vector3 {
  root.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(root);
  return box.isEmpty() ? out.set(0, 0, 0) : box.getCenter(out);
}
