import { must } from '../core/dom';
import { Director } from './director';
import type { ConfigScene } from './scene-api';

/**
 * A scroll-less scene host for the configurator when the page is in its static layout (Lite mode / reduced motion)
 * but WebGL is still available. Created lazily on first open; renders only while the panel is open.
 */
export async function createLiteHost(): Promise<ConfigScene | null> {
  try {
    const dir = new Director(must<HTMLCanvasElement>('#stage'), { scrollDriven: false });
    dir.breathe = false;
    dir.onContextLost = () => dir.stop();
    return {
      enter() { dir.enter(); dir.resize(); dir.start(); },
      exit() { dir.exit(); dir.stop(); },
      setPaint: (k) => dir.setPaint(k),
      setView: (v) => dir.setView(v),
      setYaw: (r, i) => dir.setYaw(r, i),
    };
  } catch {
    return null;
  }
}
