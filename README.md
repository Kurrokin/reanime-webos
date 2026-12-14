# ReAnime for webOS

## 1.0.9 · December 14, 2026

The More tab is gone. Its catalog shortcuts are in Settings → Browse. Select Aurora Liquid Glass under Appearance for matching launcher materials. Opening uses a composited red spinner. Tap Green for the controls or hold it for 650 ms to toggle player settings during episode playback. The provider’s own gear still requires the pointer. Hold OK on a title and choose **Remove from Continue watching/Recently watched** to clear both lists and its resume position. My list is unchanged.

All 25 local tests passed. The C4 installer reported success. No TV or emulator tests were run for this version.

Unofficial webOS TV client for ReAnime. The latest release is [1.0.9](https://github.com/Kurrokin/reanime-webos/releases/tag/v1.0.9). The catalog uses public site HTML without an API key or app backend. Full-screen playback uses ReAnime’s `/api/flix/` endpoint to locate the embedded player.

## Install

Build the latest local IPK with the commands below, or download the [published build](https://github.com/Kurrokin/reanime-webos/releases/latest). Install with webOS Dev Manager or run the following command for a configured CLI device.

```sh
ares-install -d <device-name> <release-ipk-path>
```

The in-app update screen offers the Homebrew Channel feed at [repository.json](https://raw.githubusercontent.com/Kurrokin/reanime-webos/main/repository.json) or the GitHub releases page for manual IPK installation.

## Build and test

Install webOS CLI and Node.js, then run from the repository root:

```sh
ares-package app service
node --test tests/*.test.js
```

## Use

The app opens on a black background with a small red spinner while the catalog loads. The Library contains local saved titles and viewing history. There is no sign-in or account shortcut in the app.

In **Settings → Connection**, **Show website fallback** is off by default. When off, website shortcuts and external browser fallbacks are hidden. Domain switching and GitHub actions remain available. When enabled, website shortcuts and external browser fallbacks appear. Neither setting adds a website button to the playback menu.

The episode bar has −10s, +10s and +30s seeks. Left and Right on the timeline still seek ten seconds. When an alternate server is available, select it directly on the bar. Use the pointer to click the gear once to open the provider's settings. Click the video outside the native gear menu to dismiss settings in the same player while retaining position and play or pause state. Clicking the gear also closes settings. Hardware Back and OK use a separate reload-at-position path. The provider menu contains stream options such as Audio Tracks, subtitles, and quality, depending on the stream. Provider settings require the pointer. English audio is selected by default. The recommended subtitle size is 50%, stored separately by the embedded player. The playback menu has no website button, even when website fallback is enabled. Use Back to leave playback after confirmation.

The app can switch among `reanime.cz`, `reanime.bz`, `reanime.wtf`, and `reanime.to`. GitHub actions remain available whether website fallback is enabled or not. Bug reports open a public GitHub issue draft for review.

Hold OK or hold the pointer on a title for 650 ms to open title actions. The single history action clears the resume position for that title.

During playback, Green toggles TV controls, Yellow switches English dub and original audio when available, and Blue toggles subtitles. Original audio can be a language other than Japanese.

On each launch and when the app returns to the foreground, ReAnime refreshes the home feed and checks saved and recently watched titles for newer episodes. Newly detected titles and episodes appear under **Library → New releases**. Use the refresh button in the top bar to check manually.

For the site feature matrix and verification record, see [DOCUMENTATION.md](DOCUMENTATION.md) and [HANDOFF.md](HANDOFF.md).
