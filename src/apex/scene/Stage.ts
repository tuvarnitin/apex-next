import * as THREE from 'three';
import { ApexCar } from './car/ApexCar';
import type { SceneState } from './state';
import { BASE_STATE } from './state';
import { clamp } from '../core/math';

export interface StageOptions {
  dpr: number;
  antialias: boolean;
  /** render with an opaque background (used when baking stills) */
  opaque?: boolean;
  preserve?: boolean;
}

/** A dark studio made of emissive strips and panels, baked to a PMREM environment. */
function buildStudio(renderer: THREE.WebGLRenderer): THREE.Texture {
  const scene = new THREE.Scene();
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(34, 14, 34),
    new THREE.MeshBasicMaterial({ color: 0x0b0c0f, side: THREE.BackSide }),
  );
  room.position.y = 5;
  scene.add(room);

  const light = (w: number, h: number, pos: [number, number, number], rot: [number, number, number], i: number, tint = 0xffffff) => {
    const c = new THREE.Color(tint).multiplyScalar(i);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, toneMapped: false }));
    m.position.set(...pos);
    m.rotation.set(...rot);
    scene.add(m);
  };
  // overhead strip lights – these define the long clean highlights along the roof & shoulders
  for (const z of [-4.2, 0, 4.2]) light(24, 0.9, [0, 9.2, z], [Math.PI / 2, 0, 0], z === 0 ? 7 : 4.5);
  // big overhead softbox for general fill
  light(14, 10, [0, 11, 0], [Math.PI / 2, 0, 0], 0.9, 0xdfe6ee);
  // tall side strips: give the flanks their vertical gradient
  light(0.9, 8, [-9.5, 4, -6], [0, Math.PI / 2, 0], 5);
  light(0.9, 8, [-9.5, 4, 6], [0, Math.PI / 2, 0], 5);
  light(0.9, 8, [9.5, 4, -6], [0, -Math.PI / 2, 0], 4);
  light(0.9, 8, [9.5, 4, 6], [0, -Math.PI / 2, 0], 4);
  // large lateral softboxes
  light(10, 4.5, [0, 3, -12], [0, 0, 0], 2.2, 0xd8e0ea);
  light(10, 4.5, [0, 3, 12], [0, Math.PI, 0], 2.2, 0xd8e0ea);
  // low rim strip behind
  light(14, 0.5, [-12, 0.6, 0], [0, Math.PI / 2, 0], 3, 0xe6ecf5);
  // a single warm accent, very small – a hint of colour temperature contrast
  light(1.4, 5, [11, 2.6, 4.5], [0, -Math.PI / 2, 0], 3.2, 0xffd9b0);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(scene, 0.035, 0.1, 100);
  pmrem.dispose();
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    if (m.material) (m.material as THREE.Material).dispose();
  });
  return rt.texture;
}

function radialAlpha(size = 256, inner = 0.45): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(size / 2, size / 2, size * 0.02, size / 2, size / 2, size / 2);
  grad.addColorStop(0, '#fff');
  grad.addColorStop(inner, '#bbb');
  grad.addColorStop(1, '#000');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  return t;
}

function shadowTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  g.filter = 'blur(26px)';
  g.fillStyle = '#fff';
  g.beginPath();
  g.roundRect(70, 62, w - 140, h - 124, 46);
  g.fill();
  g.filter = 'blur(10px)';
  g.fillStyle = '#fff';
  g.beginPath();
  g.roundRect(120, 90, w - 240, h - 180, 30);
  g.fill();
  return new THREE.CanvasTexture(c);
}

export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly car: ApexCar;
  readonly canvas: HTMLCanvasElement;
  readonly root = new THREE.Group();
  state: SceneState = { ...BASE_STATE };
  /** extra, user-driven offsets layered on top of the scripted state */
  pointer = { x: 0, y: 0 };
  dragYaw = 0;
  width = 1;
  height = 1;
  contextLost = false;
  onContextLost?: () => void;
  onContextRestored?: () => void;

  private key: THREE.DirectionalLight;
  private rim: THREE.DirectionalLight;
  private beam: THREE.SpotLight;
  private floor: THREE.Mesh;
  private shadow: THREE.Mesh;
  private envTex: THREE.Texture;
  private aspectScale = 1;
  private time = 0;

  constructor(canvas: HTMLCanvasElement, opts: StageOptions) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: opts.antialias,
      alpha: !opts.opaque,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: !!opts.preserve,
    });
    this.renderer.setPixelRatio(opts.dpr);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.setClearColor(0x08090b, opts.opaque ? 1 : 0);

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.contextLost = true;
      this.onContextLost?.();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      this.contextLost = false;
      this.onContextRestored?.();
    });

    this.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);

    this.envTex = buildStudio(this.renderer);
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 1;
    this.scene.add(this.root);

    this.car = new ApexCar();
    this.root.add(this.car.root);

    // floor: glossy dark disc that fades to nothing so the CSS backdrop shows through
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x08090b,
      metalness: 0.3,
      roughness: 0.62,
      transparent: true,
      alphaMap: radialAlpha(256, 0.35),
      envMapIntensity: 0.16,
    });
    this.floor = new THREE.Mesh(new THREE.CircleGeometry(15, 96), floorMat);
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.position.y = -0.001;
    this.floor.renderOrder = -2;
    this.root.add(this.floor);

    const shMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.85, alphaMap: shadowTexture(), depthWrite: false });
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2), shMat);
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = 0.002;
    this.shadow.renderOrder = -1;
    this.root.add(this.shadow);

    // direct lights give the clear-coat sparkle that image-based light alone cannot
    this.key = new THREE.DirectionalLight(0xffffff, 1.2);
    this.key.position.set(4, 7, 5);
    this.scene.add(this.key);
    this.rim = new THREE.DirectionalLight(0xcfd9ff, 1.5);
    this.rim.position.set(-6, 3, -4);
    this.scene.add(this.rim);
    this.beam = new THREE.SpotLight(0xffffff, 0, 30, 0.22, 0.6, 1.2);
    this.beam.position.set(0, 4, 3);
    this.beam.target.position.set(0, 0.4, 0);
    this.scene.add(this.beam, this.beam.target);
  }

  resize(w: number, h: number) {
    this.width = Math.max(1, w);
    this.height = Math.max(1, h);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    const a = this.camera.aspect;
    // Portrait screens need to stand further back to fit the same car.
    this.aspectScale = clamp(1.55 / a, 1, 3.4);
    this.camera.updateProjectionMatrix();
  }

  /** Apply a scene state to the camera, car and lights, then draw. */
  draw(dt: number, s: SceneState = this.state) {
    this.time += dt;
    this.state = s;
    const cam = this.camera;
    const portrait = this.aspectScale > 1.02;
    const dist = s.dist * Math.pow(this.aspectScale, 0.88);
    const fov = s.fov * (1 + (this.aspectScale - 1) * 0.2);
    cam.fov = fov;
    const az = s.az + this.pointer.x * 0.075;
    const el = clamp(s.el + this.pointer.y * 0.04, -0.2, 1.4);
    const ce = Math.cos(el);
    cam.position.set(s.tx + dist * ce * Math.cos(az), s.ty + dist * Math.sin(el), s.tz + dist * ce * Math.sin(az));
    cam.lookAt(s.tx, s.ty, s.tz);
    const w = this.width;
    const h = this.height;
    if (s.shiftX !== 0 || s.shiftY !== 0) {
      // On portrait screens horizontal shifts are neutralised and the car is lifted instead.
      const sx = portrait ? s.shiftX * 0.25 : s.shiftX;
      cam.setViewOffset(w, h, -sx * w, s.shiftY * h, w, h);
    } else {
      cam.clearViewOffset();
    }
    cam.updateProjectionMatrix();

    this.root.rotation.y = s.yaw + this.dragYaw;

    this.scene.environmentIntensity = s.envInt;
    this.scene.environmentRotation.y = s.envRot;
    this.key.intensity = 1.4 * s.keyInt;
    this.rim.intensity = 1.7 * s.rimInt;
    this.beam.intensity = 260 * s.beam;
    this.beam.position.set(s.beamX, 4.2, 3.4);
    this.beam.target.position.set(s.beamX, 0.4, 0);

    (this.floor.material as THREE.MeshStandardMaterial).opacity = s.floorOpacity;
    (this.shadow.material as THREE.MeshBasicMaterial).opacity = 0.85 * s.floorOpacity * (0.4 + 0.6 * s.carOpacity);

    this.car.apply(s, this.time, dt);
    this.renderer.render(this.scene, cam);
  }

  /** Project a car-space point to CSS pixels (relative to the canvas). */
  project(p: THREE.Vector3, out: { x: number; y: number; z: number }) {
    const v = p.clone().project(this.camera);
    out.x = (v.x * 0.5 + 0.5) * this.width;
    out.y = (-v.y * 0.5 + 0.5) * this.height;
    out.z = v.z;
  }

  dispose() {
    this.car.dispose();
    this.envTex.dispose();
    this.renderer.dispose();
  }
}
