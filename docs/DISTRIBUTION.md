# Distribution

| Channel | Candidate state | What verifies it |
| --- | --- | --- |
| Static source | Built locally | All nine browser entry points through a local HTTP server. |
| GitHub Pages | Workflow prepared, not yet deployed from this candidate | Hosted deployment for the exact source SHA, then HTTP smoke tests. |
| GitHub Releases | Not tagged from this candidate | Immutable public stable tag and checked release assets. |
| GitHub Packages | No version published from this candidate | Exact expected version under the repository Packages tab plus authenticated download and integrity check. |
| Public npm | No version published from this candidate | Exact version checked directly at `registry.npmjs.org`. |
| Offline npm packs | Independent and umbrella packages are locally testable | Pack, install in an isolated consumer, and import. |

## Use a tarball now

From the root of your local checkout:

```sh
out="$(mktemp -d)"
npm pack ./vane --pack-destination "$out"
mkdir "$out/consumer"
cd "$out/consumer"
npm init -y
npm install --offline --ignore-scripts "$out"/brajesh31-dev-relay-canopy-ui-vane-*.tgz
```

Then import `@brajesh31-dev/relay-canopy-ui-vane` with a browser bundler. Importing the umbrella's subpath isolates registration but still installs the umbrella package; an independent package downloads only one instrument.

## After registry publication

All commands in the [component matrix](../README.md#instruments) are distinct scoped packages. Confirm each name in the intended registry first. GitHub Packages uses a consumer scope mapping (`@brajesh31-dev:registry=https://npm.pkg.github.com`) and a credential with read access. Public npmjs.com is a separate registry; do not use the GitHub registry mapping when testing public npm. Keep credentials out of commits and issues.

See [release phases](../PHASES.md).
