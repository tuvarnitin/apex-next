/** The narrow surface the configurator UI needs from whichever 3D host is running (full cinematic stage or the lazy lite stage). */
export type ConfigView = 'front34' | 'side' | 'rear34' | 'top';
export type Paint = 'graphite' | 'titanium' | 'obsidian' | 'red' | 'white';

export interface ConfigScene {
  enter(): void;
  exit(): void;
  setPaint(k: Paint): void;
  setView(v: ConfigView): void;
  /** absolute yaw in radians; `instant` skips the camera ease (used while dragging) */
  setYaw(rad: number, instant?: boolean): void;
}
export type ConfigProvider = () => Promise<ConfigScene | null>;
