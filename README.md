![Relay Canopy field plate: weather vane at a forest station](docs/visuals/hero.svg)

# Relay Canopy UI

[MIT license](LICENSE) · [API](docs/API.md) · [Distribution](docs/DISTRIBUTION.md) · [Motion study](docs/MOTION.md)

Eight self-contained browser instruments in the visual language of a forest met station. A brass vane overshoots farther on a wider swing, a shutter stores pressure under a held press, and dew gathers before it taps the collection tray. Drawn with original SVG, operated with native controls.

![Canopy shutter choreography: preload, leaf reveal, and open rest](docs/visuals/motion.svg)

## Instruments

Use the standalone links as source entries, then serve the project over HTTP for an interactive gallery. Each package name below is separate; commands apply once that version is published in the registry you use.

| Standalone entry | Browser tag | Interaction | Install after publication |
| --- | --- | --- | --- |
| [Wind Vane Latch](vane/index.html) | `canopy-vane` | Set a bearing; the vane swings by the shorter path and catches the latch. | `npm install @brajesh31-dev/relay-canopy-ui-vane` |
| [Canopy Shutter](shutter/index.html) | `canopy-shutter` | Hold to build air pressure, then release to open the canopy. | `npm install @brajesh31-dev/relay-canopy-ui-shutter` |
| [Dew Cycle](dew/index.html) | `canopy-dew` | Collect morning condensation, pause the cycle, or clear the tray. | `npm install @brajesh31-dev/relay-canopy-ui-dew` |
| [Rain Cup](rain/index.html) | `canopy-rain` | Tip measured rain into the cup in four drops, then empty the collector. | `npm install @brajesh31-dev/relay-canopy-ui-rain` |
| [Mist Limits](mist/index.html) | `canopy-mist` | Bound the mist layer between two non-crossing altitude sliders. | `npm install @brajesh31-dev/relay-canopy-ui-mist` |
| [Lookout Lens](lens/index.html) | `canopy-lens` | Choose one of three views: crown, midstory, or forest floor. | `npm install @brajesh31-dev/relay-canopy-ui-lens` |
| [Sensor Relay](relay/index.html) | `canopy-relay` | Select independent wind, rain, and dew paths in the relay board. | `npm install @brajesh31-dev/relay-canopy-ui-relay` |
| [Gust Gauge](gust/index.html) | `canopy-gust` | Set a gust velocity, then watch the sprung reed settle against the scale. | `npm install @brajesh31-dev/relay-canopy-ui-gust` |

## Try it from source

```sh
npm run build:pages
python3 -m http.server 8080 --directory site
```

Open `http://localhost:8080/` for the gallery or `http://localhost:8080/shutter/` for just the canopy. No runtime dependencies or hosted registry are required. Each independent tarball can also be installed offline; see [distribution](docs/DISTRIBUTION.md).

## Connect to application state

In an HTML file served from the checkout root, import the independent module and subscribe to the native-backed custom event.

```html
<canopy-vane value="90"></canopy-vane>
<output id="bearing">90°</output>
<script type="module">
  import "./vane/vane.js";
  document.querySelector("canopy-vane").addEventListener("canopy-value-change", event => {
    document.querySelector("#bearing").value = event.detail.value + "°";
  });
</script>
```

Set `value` to update the instrument programmatically without emitting another user event. `relay-canopy-ui.js` registers all eight; importing a standalone module registers only that one.

## Documentation hub

| Topic | Guide |
| --- | --- |
| Values, events, defaults, disabled behavior | [API](docs/API.md) |
| Input to physical pose; reduced motion | [Motion](docs/MOTION.md) · [Accessibility](ACCESSIBILITY.md) |
| Package isolation and static build | [Architecture](docs/ARCHITECTURE.md) |
| npm, GitHub Packages, and Pages distinctions | [Distribution](docs/DISTRIBUTION.md) |
| Reproduce the tests and release gates | [Verification](docs/VERIFICATION.md) · [Phases](PHASES.md) |
| Development and issue reporting | [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Security](SECURITY.md) |
| Integration index and notices | [llms.txt](llms.txt) · [Notices](NOTICE.md) |

## Release status

This source checkout has independent package manifests and the Pages build. They do not constitute a hosted Pages deployment, a tag, or a registry publication. See [distribution](docs/DISTRIBUTION.md) before pairing a registry name with a version. This is a demonstration of user-interface interactions, not a hardware monitoring or control system.

Original code and artwork, copyright (c) 2026 Brajesh Kumar, [MIT](LICENSE).
