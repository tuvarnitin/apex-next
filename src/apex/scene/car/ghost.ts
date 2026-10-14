import * as THREE from 'three';

/**
 * Roles let the scroll director fade whole families of parts (the outer skin for the x-ray view,
 * the chassis while the powertrain is highlighted, …) without touching individual meshes.
 */
export type Role = 'skin' | 'interior' | 'chassis' | 'power' | 'susp' | 'wheel' | 'aero';

interface Entry {
  mat: THREE.Material;
  role: Role;
  baseOpacity: number;
  baseTransparent: boolean;
  baseDepthWrite: boolean;
  last: number;
}

/**
 * Registers every material under exactly one role (cloning a shared material when a second role
 * claims it) and applies role-wide opacity factors each frame. Only touches a material when its
 * value actually changes, and only flips `transparent` – which forces a recompile – when needed.
 */
export class Ghost {
  private entries = new Map<THREE.Material, Entry>();
  private byRole = new Map<Role, Entry[]>();

  register(root: THREE.Object3D, role: Role) {
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const list = Array.isArray(m.material) ? m.material : [m.material];
      const next = list.map((mat) => this.claim(mat, role));
      m.material = Array.isArray(m.material) ? next : next[0];
    });
  }

  private claim(mat: THREE.Material, role: Role): THREE.Material {
    const existing = this.entries.get(mat);
    if (existing) {
      if (existing.role === role) return mat;
      // Shared between roles: give this role its own copy so the two can fade independently.
      const clone = mat.clone();
      clone.onBeforeCompile = mat.onBeforeCompile;
      clone.customProgramCacheKey = mat.customProgramCacheKey;
      clone.userData = { ...mat.userData };
      return this.add(clone, role);
    }
    return this.add(mat, role);
  }

  private add(mat: THREE.Material, role: Role): THREE.Material {
    const e: Entry = {
      mat,
      role,
      baseOpacity: mat.opacity,
      baseTransparent: mat.transparent,
      baseDepthWrite: mat.depthWrite,
      last: 1,
    };
    this.entries.set(mat, e);
    if (!this.byRole.has(role)) this.byRole.set(role, []);
    this.byRole.get(role)!.push(e);
    return mat;
  }

  /** Apply a per-role factor in 0..1 (already multiplied by any global fade). */
  apply(factor: Record<Role, number>) {
    for (const [role, list] of this.byRole) {
      const f = Math.min(1, Math.max(0, factor[role]));
      for (const e of list) {
        if (Math.abs(f - e.last) < 0.002) continue;
        e.last = f;
        const m = e.mat;
        const op = e.baseOpacity * f;
        const needsBlend = f < 0.999 || e.baseTransparent;
        if (m.transparent !== needsBlend) {
          m.transparent = needsBlend;
          m.needsUpdate = true;
        }
        m.opacity = op;
        // Ghosted solids must not write depth, or the parts behind them vanish instead of showing through.
        m.depthWrite = f < 0.98 ? false : e.baseDepthWrite;
        m.visible = op > 0.004;
      }
    }
  }

  dispose() {
    for (const e of this.entries.values()) e.mat.dispose();
    this.entries.clear();
    this.byRole.clear();
  }
}
