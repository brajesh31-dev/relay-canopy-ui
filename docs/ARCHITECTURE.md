# Architecture

Each root-level component folder is a complete browser module: custom element, private state, embedded shadow stylesheet, and original SVG. It has its own demo and package manifest. No canonical `src/` folder, framework, shared run-time import, or CDN is needed. Each package intentionally contains its own rendering code so it remains standalone.

- `index.html` and `gallery.css` are the showcase shell; they are not inside component packages.
- `relay-canopy-ui.js` imports all eight modules for the gallery or umbrella consumer.
- `scripts/build-pages.mjs` assembles the static app with relative links so it also works below a project Pages prefix.
- `tests/` verifies local tarballs and the real browser entry points.
- The native input owns focus, mobility and keyboard behavior. The browser module normalizes state, sets the readout, and renders decorative art. It sends a semantic event once per committed user change.
- Gate, vane, and reed use finite JavaScript frame interpolation; dew's physical phase shares its native progress clock. Other isolated transforms are immediate or CSS transitions.

The project illustrates interfaces only; do not rely on it to measure, forecast, or actuate real systems.
