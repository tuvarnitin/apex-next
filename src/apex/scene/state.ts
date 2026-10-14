/** Everything the 3D stage needs to draw a frame. The Director produces one per scroll position. */
export interface SceneState {
  // camera (orbit about a target, car space)
  az: number;
  el: number;
  dist: number;
  tx: number;
  ty: number;
  tz: number;
  fov: number;
  /** screen-space composition shift, as a fraction of the viewport */
  shiftX: number;
  shiftY: number;
  // car
  yaw: number;
  explode: number;
  xray: number;
  hiChassis: number;
  hiPower: number;
  carOpacity: number;
  lamp: number;
  /** wheel roll angle, radians */
  spin: number;
  /** cabin ambient lighting, 0..1 */
  ambient: number;
  // visual overlays
  flow: number;
  energy: number;
  // lighting
  envRot: number;
  envInt: number;
  keyInt: number;
  rimInt: number;
  beam: number;
  beamX: number;
  floorOpacity: number;
  // page
  canvasOpacity: number;
  /** 0 obsidian → 1 lit studio; drives the CSS backdrop */
  bg: number;
  /** cinematic aperture: 0 = full frame, 1 = nearly closed slit */
  mask: number;
}

export const BASE_STATE: SceneState = {
  az: 0.6,
  el: 0.12,
  dist: 7,
  tx: 0,
  ty: 0.45,
  tz: 0,
  fov: 28,
  shiftX: 0,
  shiftY: 0,
  yaw: 0,
  explode: 0,
  xray: 0,
  hiChassis: 0,
  hiPower: 0,
  carOpacity: 1,
  lamp: 1,
  spin: 0,
  ambient: 0,
  flow: 0,
  energy: 0,
  envRot: 0,
  envInt: 1,
  keyInt: 1,
  rimInt: 1,
  beam: 0,
  beamX: 0,
  floorOpacity: 1,
  canvasOpacity: 1,
  bg: 0,
  mask: 0,
};

export type StateKey = keyof SceneState;
export const STATE_KEYS = Object.keys(BASE_STATE) as StateKey[];
