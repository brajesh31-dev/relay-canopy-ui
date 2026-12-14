# Motion design

![Three stages of the shutter: pressure, overhead light spreading, and quiet rest](visuals/motion.svg)

## Wind Vane Latch

The selector sets a desired heading; the vane takes the shorter arc, even across north, before a damped recoil. The arc's size determines the size of the transient ring; nudges are quiet. No effect loops at rest. The value remains a normal native range.

## Canopy Shutter

1. **Build pressure:** hold a pointer or Space to raise the visible air column without opening the shutter.
2. **Separate the louvers:** release actuates the native button. The metal leaves travel first and incoming light follows.
3. **Release:** a stronger hold makes the brief light crest brighter. The crest fades instead of illuminating a stationary open control forever.

On reverse, the transition comes from the current position. Cancelling before release does not change the logical state. Reduced motion snaps the shutter to the committed state and skips the light crest.

## Condensation and the reed

The timed tray first shows fog; beads grow, then fall into an increasingly filled trough. Its progress is explicit and the cycle supports pause, resume, and clear. The gust reed bends farther under larger input and flexes back to its exact rest position. Other controls use a short transition or a direct state drawing rather than playing a generic entrance animation.

With reduced motion the vane, reed, shutters, and range art jump to their new state. The condensation keeps its readable progress but removes moving droplets and flash.
