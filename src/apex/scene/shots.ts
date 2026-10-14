/**
 * Named camera/lighting compositions. The scroll director keys between these, the dev lab renders them,
 * and the still-image bake (public/img/*) is produced from exactly the same states – so the static fallback
 * and the live scene are always the same art direction.
 *
 * Camera conventions (car space): +X is the nose. `az` orbits about +Y starting at the nose (0 = head-on,
 * π/2 = the car's right flank, π = tail). `shiftX/Y` slide the composition within the frame.
 */
import { BASE_STATE, type SceneState } from './state';

const S = (o: Partial<SceneState>): SceneState => ({ ...BASE_STATE, ...o });
const HALF_PI = Math.PI / 2;

/** driver's eye looking down the bonnet: camera sits `dist` behind the target */
const EYE = { tx: 0.52, ty: 0.74, tz: -0.3 };

export const SHOTS = {
  // ---- opening + brand -------------------------------------------------------------------------------------------
  hero: S({ az: 0.66, el: 0.1, dist: 7.7, ty: 0.46, shiftX: 0.12, shiftY: 0.06, bg: 0 }),
  /** the live opening: the body is lost in the dark, only the lamp signature glows (same lighting recipe as `inter`) */
  heroDark: S({ az: 0.66, el: 0.1, dist: 7.7, ty: 0.46, shiftX: 0.12, shiftY: 0.06, envInt: 0.004, keyInt: 0, rimInt: 0, lamp: 1.6, floorOpacity: 0.25, bg: 0 }),
  /** a few scrolls in: the studio is coming up and the bodywork starts to read */
  heroRise: S({ az: 0.82, el: 0.09, dist: 7.9, ty: 0.46, shiftX: 0.09, shiftY: 0.03, envInt: 0.3, keyInt: 0.3, rimInt: 0.5, lamp: 1.2, floorOpacity: 0.75, bg: 0.08, envRot: 0.15 }),
  heroExit: S({ az: 1.0, el: 0.08, dist: 8.0, ty: 0.46, shiftX: 0.06, bg: 0.18, envRot: 0.3 }),
  brand: S({ az: 1.4, el: 0.05, dist: 9.4, ty: 0.5, shiftY: -0.1, bg: 0.5, envRot: 0.7 }),
  brandEnd: S({ az: 1.1, el: 0.09, dist: 8.6, ty: 0.48, shiftY: -0.02, bg: 0.4, envRot: 0.5 }),

  // ---- 01 / form ------------------------------------------------------------------------------------------------------
  formFront34: S({ az: 0.6, el: 0.12, dist: 7.2, ty: 0.46, shiftX: 0.1, bg: 0.1 }),
  formFront: S({ az: 0.1, el: 0.06, dist: 6.0, tx: 0.5, ty: 0.46, shiftX: 0.1, bg: 0.12, envRot: 0.25 }),
  formSide: S({ az: HALF_PI, el: 0.03, dist: 8.7, ty: 0.5, shiftX: 0.1, bg: 0.3, envRot: 0.9 }),
  formRear34: S({ az: 2.55, el: 0.14, dist: 7.0, ty: 0.5, shiftX: 0.1, bg: 0.36, envRot: 1.4 }),
  formEnd: S({ az: 2.35, el: 0.2, dist: 8.2, ty: 0.5, shiftX: 0.1, bg: 0.45, envRot: 1.7 }),

  // ---- 02 / motion: eight camera moves ---------------------------------------------------------------------------------------
  seq1: S({ az: 0.62, el: 0.06, dist: 2.6, tx: 1.9, ty: 0.58, tz: 0.55, fov: 26, bg: 0.1 }),
  seq2: S({ az: 0.95, el: 0.55, dist: 3.4, tx: 1.1, ty: 0.58, tz: 0.15, fov: 26, bg: 0.2, envRot: 0.5 }),
  seq3: S({ az: 1.46, el: 0.07, dist: 3.8, tx: -0.2, ty: 0.5, tz: 0.9, fov: 26, bg: 0.28, envRot: 1.0 }),
  seq4: S({ az: 1.2, el: 0.06, dist: 2.3, tx: 1.4, ty: 0.36, tz: 0.9, fov: 26, bg: 0.25, spin: 1.4, envRot: 0.8 }),
  seq5: S({ az: 2.35, el: 0.32, dist: 3.0, tx: -1.9, ty: 0.86, tz: 0.2, fov: 26, bg: 0.3, envRot: 1.5 }),
  seq6: S({ az: 2.95, el: 0.05, dist: 2.6, tx: -2.3, ty: 0.64, tz: 0.25, fov: 26, bg: 0.2, envRot: 1.8 }),
  seq7: S({ az: 2.55, el: 0.14, dist: 7.0, ty: 0.5, bg: 0.36, envRot: 1.4 }),
  seq8: S({ az: 0.85, el: 0.04, dist: 10.6, ty: 0.5, fov: 24, bg: 0.5, envRot: 0.4 }),

  // ---- 03 / assembly -----------------------------------------------------------------------------------------------------------------
  assembled: S({ az: 0.82, el: 0.22, dist: 10.6, ty: 0.7, bg: 0.18 }),
  exploded: S({ az: 0.9, el: 0.24, dist: 11.6, ty: 1.0, explode: 1, bg: 0.1 }),

  // ---- engineering stories ----------------------------------------------------------------------------------------------------------------
  aero: S({ az: HALF_PI, el: 0.02, dist: 9.6, ty: 0.5, shiftX: 0.1, flow: 1, bg: 0.12, carOpacity: 0.9, envRot: 0.9 }),
  light: S({ az: 0.95, el: 0.2, dist: 9.3, ty: 0.5, shiftX: -0.17, xray: 1, hiChassis: 1, bg: 0.04, envInt: 0.7, keyInt: 0.6 }),
  electric: S({ az: 0.45, el: 0.26, dist: 8.3, ty: 0.5, shiftX: 0.1, xray: 1, hiPower: 1, energy: 1, bg: 0.04, envInt: 0.7, keyInt: 0.6 }),

  // ---- 07 / performance ---------------------------------------------------------------------------------------------------------------------
  perf: S({ az: 0.0, el: 0.05, dist: 8.8, ty: 0.46, carOpacity: 0.6, bg: 0.0, envInt: 0.8 }),

  // ---- 09 / cabin ---------------------------------------------------------------------------------------------------------------------------------
  cabinOut: S({ az: 1.15, el: 0.62, dist: 6.0, ty: 0.7, shiftX: 0.14, xray: 0.9, ambient: 0.35, envInt: 0.5, keyInt: 0.4, rimInt: 0.5, bg: 0.0 }),
  cabinEye: S({
    az: Math.PI + 0.02,
    el: 0.27,
    dist: 0.8,
    ...EYE,
    fov: 62,
    xray: 0.9,
    ambient: 1,
    envInt: 0.35,
    keyInt: 0.25,
    rimInt: 0.2,
    bg: 0.0,
    shiftX: 0.0,
  }),

  // ---- intermission + finale ---------------------------------------------------------------------------------------------------------------
  inter: S({ az: 3.0, el: 0.03, dist: 5.2, tx: -2.0, ty: 0.58, tz: 0.0, fov: 26, envInt: 0.012, keyInt: 0, rimInt: 0, lamp: 1.5, floorOpacity: 0.4, bg: 0 }),
  finalDark: S({ az: 0.7, el: 0.1, dist: 8.2, ty: 0.46, envInt: 0.03, keyInt: 0.0, rimInt: 0.0, lamp: 0.2, beam: 0, floorOpacity: 0.6, bg: 0 }),
  finalSweep: S({ az: 0.66, el: 0.1, dist: 8.0, ty: 0.46, envInt: 0.25, keyInt: 0.2, rimInt: 0.4, beam: 1, beamX: 0.4, envRot: 1.2, lamp: 0.7, bg: 0.05 }),
  final: S({ az: 0.56, el: 0.11, dist: 7.7, ty: 0.46, shiftX: 0.08, shiftY: 0.0, envInt: 1.05, keyInt: 1.1, rimInt: 1.2, envRot: 0.4, beam: 0, bg: 0.12 }),

  // ---- configurator views --------------------------------------------------------------------------------------------------------------------------
  cfgFront34: S({ az: 0.62, el: 0.12, dist: 7.4, ty: 0.46, shiftX: -0.17, bg: 0.1 }),
  cfgSide: S({ az: HALF_PI, el: 0.03, dist: 8.8, ty: 0.5, shiftX: -0.17, bg: 0.2 }),
  cfgRear34: S({ az: 2.5, el: 0.14, dist: 7.4, ty: 0.5, shiftX: -0.17, bg: 0.2 }),
  cfgTop: S({ az: 0.9, el: 1.32, dist: 8.6, ty: 0.4, shiftX: -0.17, bg: 0.1 }),
} satisfies Record<string, SceneState>;

export type ShotName = keyof typeof SHOTS;
