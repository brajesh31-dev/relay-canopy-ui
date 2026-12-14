# Contributing

Work on a focused branch. Keep exactly one file per commit. Test the gallery and standalone route, then verify offline install, keyboard, mobile sizing, and reduced motion. Include a start, threshold, and settled preview when a motion change is visible. Do not import unrelated assets or expose credentials in an issue.

Run `npm test`, `npm run build:pages`, and `npm run test:browser`; see [verification](docs/VERIFICATION.md). Keep existing value/event contracts unless a breaking change is explicitly planned.
