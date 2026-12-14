# Component API

All eight modules register their own Web Component. `value` is a property, with an optional initial or programmatic `value` attribute. Changing the property updates the UI without emitting `canopy-value-change`. Set `disabled` to disable the native control(s). Decorative artwork is hidden from assistive technology.

| Tag | Values | Default |
| --- | --- | --- |
| `canopy-vane` | Bearing in degrees, integer 0–359. Visual travel is the shortest arc. | 0 |
| `canopy-shutter` | 0 closed, 1 open. A held actuation increases pressure and momentary reveal, not the binary `value`. | 0 |
| `canopy-dew` | Condensation progress 0–100. Setting `value` stops the timer and resets the visual progress to that value. | 0 |
| `canopy-rain` | Integer 0–4 measured drops. | 0 |
| `canopy-mist` | A copied `[lower,upper]` array, each integer 0–100. Markup accepts a comma-separated pair. Programmatic reversed input is sorted, and UI ranges cannot cross. | [25, 68] |
| `canopy-lens` | 0 crown, 1 midstory, 2 forest floor. | 0 |
| `canopy-relay` | Bitmask: wind=1, rain=2, dew=4. OR selected readings together. | 1 |
| `canopy-gust` | Velocity in km/h, integer 0–100. Illustration only. | 20 |

User changes emit `canopy-value-change`, a bubbling, composed `CustomEvent` with `detail.value`. The timer reports completion or a clear that changes the value, rather than one event per progress frame. Values are rounded and clamped; invalid numeric input is ignored. A native browser button's cancelled pointer gesture does not commit.
