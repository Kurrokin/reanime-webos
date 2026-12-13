# ReAnime 1.0.0 handoff

Verified 2026-12-13. The app ID is `io.github.kurrokin.reanime`. Source, release manifests and bug forms belong to [Kurrokin/reanime-webos](https://github.com/Kurrokin/reanime-webos).

## Build and verification

- Built the app and bundled JavaScript service with webOS CLI 3.2.6. All seven Node tests passed. The device and emulator both reported Node 20.12.2.
- Installed the package on webOS OSE 2.28.0.g in VirtualBox with Chromium 120. Installed the same build on LG OLED65C46LA, SDK 11.2.0, firmware 43.21.73, Chromium 132.
- Tested both targets with arrow, Enter, Back, media-key and pointer events through the app inspector. Exercised Cinema, Gallery and Spotlight, Midnight and Liquid Glass, My list, history, search and genre filtering, Schedule, News, Community, episode ranges, soundtrack selection and the bug draft review. Physical Magic Remote button and wheel operation were not independently observed.
- Verified all four mirror choices on both targets, including the redirect from reanime.to to reanime.cz. A Node test simulates two unavailable mirrors before a successful response. No live domain was intentionally disabled.
- Tested startup, top-bar refresh and return-to-app refresh on both targets. Removed one entry from the in-memory latest feed, triggered refresh, and verified a new Library entry. Removed one episode in memory, then fired the relaunch event and recovered the full 1,180 episodes. The foreground event also restored the count for a saved title from a simulated stale value. The checks used live site responses.
- On the emulator, ONE PIECE episode 1 streamed at 1440 × 1080. Decoded video increased from 651 to 836 frames with advancing audio counters. Pause, resume and seek worked.
- On the LG TV, ONE PIECE episode 1 played in English at 1440 × 1080. Pause held the frame count at 410. Resume and forward seek advanced it to 676 with decoded audio increasing from 562,191 to 938,345 bytes. Episode 2 advanced from 3.879 to 18.519 seconds, 237 to 533 frames, with audio unmuted. These checks verify decoding and timing, not speaker output by ear.
- Selected 50% in the embedded player's settings on both targets. Verified the stored scale of 0.5 on the next TV episode. New installations may require the same one-time selection.
- Browser handoff from playback hid the TV app and paused its player. Playback inside the separate TV browser was not measured. No test issue was posted. The update screen was exercised before publication with an unavailable feed. A newer-version installation remains untested.

## Release procedure

Run `node --test tests/*.test.js`, then `ares-package app service`. Use `node tools/release.cjs` against the resulting package to regenerate the GitHub and Homebrew manifests. Their SHA-256 must match the actual distributed IPK. Update the version in the app metadata, UI and service metadata together. Push only on an explicit user request.

## Incoming reports

Use [GitHub Issues](https://github.com/Kurrokin/reanime-webos/issues) for reviewed public bug reports. Keep any received files intact under `inbox/` locally and record sanitized findings in BUGS.md. Never commit private TV addresses, credentials, cookies or watch history.
