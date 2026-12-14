# Verification

Node.js 24 and Chromium are used to verify the exact checkout. Run:

```sh
npm test
npm run build:pages
CHROMIUM_BIN=chromium npm run test:browser
```

Point `CHROMIUM_BIN` at another compatible Chromium binary if needed. The browser test runs the built local Pages tree over HTTP. Set `RELAY_CANOPY_EVIDENCE` to a writable folder to capture interaction phases.

The package tests check eight standalone offline installations and an isolated umbrella installation. The Chromium run checks the gallery and single instrument routes, native keyboard changes, 390 px responsive and touch handling, cancellation, vane and shutter motion, dew pause/resume, and reduced-motion poses. This is not a cross-browser or formal accessibility conformance audit. Hosted verification and registry publication are independent steps; see [distribution](DISTRIBUTION.md).
