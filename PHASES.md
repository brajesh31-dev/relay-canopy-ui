# Release phases

1. Build original, self-contained components with usable previews.
2. Verify local browser interactions, offline component packages, license, and assistive input behaviors.
3. Verify hosted exact-commit CI and Pages. Confirm issues, pull requests, and security alerts before publishing.
4. Publish a new immutable stable tag and validate artefacts; verify each linked GitHub package independently.
5. Publish to public npm only when registry access is authorized and every exact version is verifiable. Report channels separately and preserve historical tags.
