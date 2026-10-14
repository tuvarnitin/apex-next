import * as THREE from 'three';
import type { SceneState } from '../state';
import { Materials } from './materials';
import { buildBody } from './body';
import { buildWheel, buildBrake } from './wheels';
import { buildChassis } from './chassis';
import { buildBattery, buildFrontDrive, buildRearDrive, buildHarness } from './powertrain';
import { buildCorner, buildCrossMembers } from './suspension';
import { buildAero } from './aero';
import { buildInterior } from './interior';
import { Airflow } from './flow';
import { CAR } from './profile';
import { disposeTree } from './helpers';
import { mergeStatic, centreOf } from './merge';
import { Ghost, type Role } from './ghost';
import { smoothstep, clamp } from '../../core/math';

/** One separable assembly of the car. The exploded view animates `group.position` only. */
export interface Part {
  name: string;
  group: THREE.Group;
  /** displacement in metres at full explosion (car space) */
  dir: THREE.Vector3;
  /** 0..1 – larger delay starts later, so panels leave first and the powertrain last */
  delay: number;
  role: Role;
  /** bounding-box centre at rest, used for the leader lines */
  centre: THREE.Vector3;
}

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export class ApexCar {
  readonly root = new THREE.Group();
  readonly materials = new Materials();
  readonly parts = new Map<string, Part>();
  readonly ghost = new Ghost();
  /** meshes that make up the painted outer skin */
  skins: THREE.Mesh[] = [];
  driverEye = V(-0.26, 0.95, -0.3);

  private wheels: THREE.Group[] = [];
  private anchorDefs = new Map<string, { part: string; local: THREE.Vector3 }>();
  private lastLamp = -1;
  private lastAmbient = -1;
  private factor: Record<Role, number> = { skin: 1, interior: 1, chassis: 1, power: 1, susp: 1, wheel: 1, aero: 1 };
  private harness!: ReturnType<typeof buildHarness>;
  private blueprint!: THREE.LineSegments;
  private chassisCarbon!: THREE.MeshPhysicalMaterial;
  private leaders!: THREE.LineSegments;
  private leaderParts: Part[] = [];
  private airflow = new Airflow();
  private ambient: THREE.MeshBasicMaterial[] = [];
  private ambientBase = [new THREE.Color(0xffd9b0), new THREE.Color(0xd92832)];
  private redrawScreens!: () => void;

  constructor() {
    this.root.name = 'apexOne';
    const m = this.materials;
    // Fine carbon weave: ~1 cm tows instead of the 12 cm cells a raw metre-based UV would give.
    for (const t of [m.weave.map, m.weave.normal]) t.repeat.set(9, 9);

    // ---- bodywork --------------------------------------------------------------------------------------------
    const body = buildBody(m);
    this.skins = body.skins;
    this.addPart('front', body.front, [1.2, 0.4, 0], 0.0, 'skin');
    this.addPart('rear', body.rear, [-1.3, 0.55, 0], 0.0, 'skin');
    this.addPart('sideR', body.sideR, [0, 0.12, 1.15], 0.1, 'skin');
    this.addPart('sideL', body.sideL, [0, 0.12, -1.15], 0.1, 'skin');
    this.addPart('canopy', body.canopy, [0, 1.15, 0], 0.05, 'skin');
    this.addPart('wing', body.wing, [-0.9, 0.85, 0], 0.12, 'skin');

    // ---- corners: wheel, brake, suspension ---------------------------------------------------------------------
    for (const [axle, spec] of [['F', CAR.wheel.F], ['R', CAR.wheel.R]] as const) {
      for (const side of [1, -1] as const) {
        const tag = axle + (side > 0 ? 'R' : 'L');
        const orient = new THREE.Group();
        orient.position.set(spec.x, spec.r, side * spec.z);
        if (side < 0) orient.rotation.y = Math.PI;
        const spinner = new THREE.Group();
        const wheelGeo = buildWheel(spec, m);
        spinner.add(wheelGeo);
        orient.add(spinner);
        this.wheels.push(spinner);
        const wheel = new THREE.Group();
        wheel.add(orient);
        this.addPart('wheel' + tag, wheel, [0, 0, side * 1.0], 0.28, 'wheel');

        const bOrient = new THREE.Group();
        bOrient.position.set(spec.x, spec.r, side * (spec.z - spec.w * 0.2));
        if (side < 0) bOrient.rotation.y = Math.PI;
        const brakeGeo = buildBrake(spec, m);
        bOrient.add(brakeGeo);
        mergeStatic(brakeGeo);
        const brake = new THREE.Group();
        brake.add(bOrient);
        this.addPart('brake' + tag, brake, [0, 0, side * 0.62], 0.36, 'wheel');

        this.addPart('susp' + tag, buildCorner(m, spec, side, axle === 'F'), [0, 0, side * 0.3], 0.44, 'susp');
      }
    }
    // The wheel meshes are static relative to the spinner, so collapse them by material.
    for (const w of this.wheels) mergeStatic(w);

    // ---- structure ------------------------------------------------------------------------------------------------
    const chassis = buildChassis(m);
    chassis.group.add(chassis.lines);
    this.blueprint = chassis.lines;
    this.addPart('chassis', chassis.group, [0, 0, 0], 0, 'chassis');
    this.chassisCarbon = (chassis.group.children.find((c) => (c as THREE.Mesh).isMesh && ((c as THREE.Mesh).material as THREE.MeshPhysicalMaterial).map) as THREE.Mesh)
      ?.material as THREE.MeshPhysicalMaterial;
    this.addPart('crossMembers', buildCrossMembers(m, CAR.wheel.F, CAR.wheel.R), [0, -0.18, 0], 0.55, 'susp');
    this.addPart('aero', buildAero(m), [0, -0.8, 0], 0.62, 'aero');

    // ---- powertrain -------------------------------------------------------------------------------------------------
    this.addPart('battery', buildBattery(m), [0, -0.5, 0], 0.82, 'power');
    // the nose slopes down to 0.45 m at the drive unit, so it sits lower than its modelled position
    const fd = new THREE.Group();
    const fdInner = buildFrontDrive(m).group;
    fdInner.position.y = -0.1;
    fd.add(fdInner);
    this.addPart('frontDrive', fd, [0.85, -0.3, 0], 0.7, 'power');
    this.addPart('rearDrive', buildRearDrive(m).group, [-0.85, -0.3, 0], 0.7, 'power');
    this.harness = buildHarness(m);
    this.addPart('harness', this.harness.group, [0, 0, 0], 0, 'power');

    // ---- cabin ---------------------------------------------------------------------------------------------------------
    const cabin = buildInterior(m);
    this.driverEye.copy(cabin.driverEye);
    this.ambient = cabin.ambient;
    this.redrawScreens = cabin.redraw;
    this.addPart('cabin', cabin.group, [0, 0.65, 0], 0.5, 'interior');

    this.root.add(this.airflow.object);
    this.root.updateMatrixWorld(true);

    // ---- leader lines + anchors --------------------------------------------------------------------------------------------
    for (const p of this.parts.values()) {
      centreOf(p.group, p.centre);
      if (p.dir.lengthSq() > 1e-4) this.leaderParts.push(p);
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(this.leaderParts.length * 6), 3));
    this.leaders = new THREE.LineSegments(
      lg,
      new THREE.LineDashedMaterial({ color: 0xb8bdc4, transparent: true, opacity: 0, dashSize: 0.035, gapSize: 0.03, depthWrite: false }),
    );
    this.leaders.frustumCulled = false;
    this.leaders.visible = false;
    this.root.add(this.leaders);

    const F = CAR.wheel.F;
    const R = CAR.wheel.R;
    this.defineAnchor('battery', 'battery', V(0.07, 0.15, 0.0));
    this.defineAnchor('frontDrive', 'frontDrive', V(F.x - 0.1, F.r - 0.05, 0.0));
    this.defineAnchor('rearDrive', 'rearDrive', V(R.x, R.r + 0.18, 0.0));
    this.defineAnchor('chassis', 'chassis', V(-0.5, 0.96, 0.0));
    this.defineAnchor('tub', 'chassis', V(0.1, 0.42, 0.53));
    this.defineAnchor('wheelFR', 'wheelFR', V(F.x, F.r, F.z + 0.14));
    this.defineAnchor('wheelRR', 'wheelRR', V(R.x, R.r, R.z + 0.17));
    this.defineAnchor('suspFR', 'suspFR', V(F.x, F.r + 0.34, 0.42));
    this.defineAnchor('brakeFR', 'brakeFR', V(F.x, F.r, F.z - 0.06));
    this.defineAnchor('canopy', 'canopy', V(0.1, 1.1, 0));
    this.defineAnchor('wing', 'wing', V(-1.82, 1.02, 0.3));
    this.defineAnchor('diffuser', 'aero', V(-2.12, 0.2, 0.0));
    this.defineAnchor('splitter', 'aero', V(2.3, 0.1, 0.3));
    this.defineAnchor('cabin', 'cabin', V(0.3, 0.8, -0.3));
    this.defineAnchor('headlamp', 'front', V(1.86, 0.64, 0.7));
    this.defineAnchor('tail', 'rear', V(-2.3, 0.64, 0.5));
    this.defineAnchor('sideChannel', 'sideR', V(-0.8, 0.4, 0.98));
    this.defineAnchor('hood', 'front', V(1.4, 0.58, 0.0));
    this.defineAnchor('roof', 'canopy', V(-0.1, 1.1, 0.0));
    this.defineAnchor('floor', 'aero', V(0.2, 0.07, 0.0));
  }

  /** Register an assembly: wrapper group, explode vector, delay, and fade role. */
  addPart(name: string, group: THREE.Group, dir: [number, number, number], delay: number, role: Role) {
    group.name = name;
    this.root.add(group);
    this.parts.set(name, { name, group, dir: V(...dir), delay, role, centre: new THREE.Vector3() });
    this.ghost.register(group, role);
  }

  /** Define a named point in the local space of a part; it follows the part when exploded. */
  defineAnchor(name: string, part: string, local: THREE.Vector3) {
    this.anchorDefs.set(name, { part, local });
  }

  anchorWorld(name: string, out: THREE.Vector3): THREE.Vector3 | null {
    const a = this.anchorDefs.get(name);
    if (!a) return null;
    const p = this.parts.get(a.part);
    if (!p) return null;
    return out.copy(a.local).applyMatrix4(p.group.matrixWorld);
  }

  /** The car-space point where the driver's head would be, as a world position. */
  driverEyeWorld(out: THREE.Vector3) {
    return out.copy(this.driverEye).applyMatrix4(this.root.matrixWorld);
  }

  setPaint(key: Parameters<Materials['setPaint']>[0]) {
    this.materials.setPaint(key);
  }

  /** Drive the car from a scene state. */
  apply(s: SceneState, time: number, dt: number) {
    void dt;
    // exploded view -----------------------------------------------------------------------------------
    const e = clamp(s.explode);
    for (const p of this.parts.values()) {
      const t = smoothstep(p.delay * 0.4, p.delay * 0.4 + 0.6, e);
      p.group.position.copy(p.dir).multiplyScalar(t);
    }
    // the car rises as it opens, so nothing drops below the floor
    this.root.position.y = 0.85 * smoothstep(0, 0.5, e);
    this.harness.group.visible = e < 0.04;

    // leader lines from each part's rest position to where it has gone ---------------------------------
    const lop = this.leaders.material as THREE.LineDashedMaterial;
    const showLeaders = e > 0.03;
    this.leaders.visible = showLeaders;
    if (showLeaders) {
      lop.opacity = 0.42 * smoothstep(0.03, 0.3, e);
      const arr = this.leaders.geometry.getAttribute('position') as THREE.BufferAttribute;
      this.leaderParts.forEach((p, i) => {
        arr.setXYZ(i * 2, p.centre.x, p.centre.y, p.centre.z);
        arr.setXYZ(i * 2 + 1, p.centre.x + p.group.position.x, p.centre.y + p.group.position.y, p.centre.z + p.group.position.z);
      });
      arr.needsUpdate = true;
      this.leaders.computeLineDistances();
    }

    // wheel roll follows the scripted spin ---------------------------------------------------------------
    for (let i = 0; i < this.wheels.length; i++) this.wheels[i].rotation.z = -s.spin;

    // lamps ----------------------------------------------------------------------------------------------
    if (Math.abs(s.lamp - this.lastLamp) > 0.002) {
      this.lastLamp = s.lamp;
      this.materials.ledWhite.color.setRGB(5.5 * s.lamp, 5.8 * s.lamp, 6.4 * s.lamp);
      this.materials.ledRed.color.setRGB(5.0 * s.lamp, 0.18 * s.lamp, 0.2 * s.lamp);
    }
    if (Math.abs(s.ambient - this.lastAmbient) > 0.002) {
      this.lastAmbient = s.ambient;
      this.ambient.forEach((mat, i) => mat.color.copy(this.ambientBase[i]).multiplyScalar(s.ambient * (i === 0 ? 2.6 : 2.0)));
    }

    // ghosting ---------------------------------------------------------------------------------------------
    const f = this.factor;
    const co = clamp(s.carOpacity);
    const hi = Math.max(s.hiChassis, s.hiPower);
    f.skin = co * (1 - 0.93 * clamp(s.xray));
    f.interior = co * (1 - 0.7 * hi);
    f.chassis = co * (1 - 0.8 * s.hiPower);
    f.power = co * (1 - 0.8 * s.hiChassis);
    f.susp = co * (1 - 0.72 * hi);
    f.wheel = co * (1 - 0.6 * hi);
    f.aero = co * (1 - 0.55 * hi);
    this.ghost.apply(f);

    // highlights ---------------------------------------------------------------------------------------------
    const m = this.materials;
    m.cable.emissive.setRGB(1.0, 0.1, 0.14);
    m.cable.emissiveIntensity = s.hiPower * 1.3 + s.energy * 0.5;
    m.cell.emissive.setRGB(0.52, 0.62, 0.8);
    m.cell.emissiveIntensity = s.hiPower * 0.55 + s.energy * 0.25;
    if (this.chassisCarbon) {
      this.chassisCarbon.emissive.setRGB(0.5, 0.58, 0.72);
      this.chassisCarbon.emissiveIntensity = s.hiChassis * 0.1;
    }
    const bp = this.blueprint.material as THREE.LineBasicMaterial;
    bp.opacity = clamp(s.hiChassis) * 0.75;
    this.blueprint.visible = bp.opacity > 0.01;

    this.harness.update(time, s.energy);
    this.airflow.update(time, s.flow);

    // keep world matrices fresh for anchor projection and raycasts
    this.root.updateMatrixWorld(true);
  }

  /** Re-render the instrument canvases once webfonts are ready. */
  refreshScreens() {
    this.redrawScreens();
  }

  dispose() {
    disposeTree(this.root);
    this.airflow.dispose();
    this.ghost.dispose();
  }
}
