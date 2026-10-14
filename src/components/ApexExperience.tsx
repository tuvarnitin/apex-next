'use client';

import { useEffect } from 'react';

/**
 * Attaches the cinematic layer (GSAP + ScrollTrigger + Three.js) to the server-rendered markup.
 * The engine reads `matchMedia`/`window` at import time, so it is only ever imported here, in the browser, after hydration.
 * It owns the DOM from this point on (SplitText, pinning, dialogs), which is why the markup component has no state.
 */
export function ApexExperience() {
  useEffect(() => {
    const w = window as unknown as { __apexBooted?: boolean };
    if (w.__apexBooted) return; // dev double-invoke / fast refresh: never boot twice on one document
    import('../apex/app/boot')
      .then((m) => m.boot())
      .catch((err) => {
        // Whatever happens, never leave the visitor behind a loader.
        console.error('[apex] boot failed:', err);
        document.documentElement.dataset.mode = 'static';
        document.documentElement.classList.remove('is-loading');
      });
  }, []);
  return null;
}
