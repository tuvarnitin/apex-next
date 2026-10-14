# APEX ONE — Next.js

Cinematic, scroll-directed hypercar site (fictional brand). Next.js 16 · App Router · TypeScript · GSAP + ScrollTrigger · Three.js.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Structure
- `src/app/layout.tsx` – metadata, fonts preload, and the pre-paint head script that picks the tier (cinematic vs. static/reduced-motion/no-WebGL).
- `src/app/page.tsx` – server-rendered page: `<SiteMarkup />` + `<ApexExperience />`.
- `src/components/SiteMarkup.tsx` – the page markup (JSX, server component, no state). Edit copy here.
- `src/components/ApexExperience.tsx` – client component; dynamically imports the engine after hydration (it needs `window`/`matchMedia`).
- `src/apex/` – the engine: `app/` (boot, scroll director, chapters, camera plan), `scene/` (procedural Three.js car, shots), `ui/` (preloader, nav, cursor, magnetic, dialogs, configurator), `core/` (motion tokens, helpers), `styles/`.
- `public/img`, `public/fonts` – baked stills (static fallback) and self-hosted variable fonts.

Notes: `reactStrictMode` is off on purpose — the engine owns the DOM (SplitText, pins) and must boot once per document.
All specs are illustrative; the configurator and registration form are prototypes that send nothing.
