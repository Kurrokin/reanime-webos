# ReAnime for webOS

Unofficial webOS TV client for ReAnime. The current release is **1.0.6**. The catalog uses public site HTML without an API key or app backend. Full-screen playback uses ReAnime’s `/api/flix/` endpoint to locate the embedded player. Emulator and LG C4 checks are complete for this version.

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

The episode bar has −10s, +10s and +30s seeks. Left and Right on the timeline still seek ten seconds. When an alternate server is available, select it directly on the bar. Use the pointer to click the gear once to open the provider's settings. The provider menu contains stream options such as Audio Tracks, subtitles, and quality, depending on the stream. Provider settings require the pointer. English audio is selected by default. The recommended subtitle size is 50%, stored separately by the embedded player. The playback menu has no website button, even when website fallback is enabled. Use Back to leave playback after confirmation.

The app can switch among `reanime.cz`, `reanime.bz`, `reanime.wtf`, and `reanime.to`. GitHub actions remain available whether website fallback is enabled or not. Bug reports open a public GitHub issue draft for review.

On each launch and when the app returns to the foreground, ReAnime refreshes the home feed and checks saved and recently watched titles for newer episodes. Newly detected titles and episodes appear under **Library → New releases**. Use the refresh button in the top bar to check manually.

For the site feature matrix and verification record, see [DOCUMENTATION.md](DOCUMENTATION.md) and [HANDOFF.md](HANDOFF.md).
