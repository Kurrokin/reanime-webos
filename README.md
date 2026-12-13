# ReAnime for webOS

Unofficial webOS TV client for ReAnime. The current release is **1.0.5**. The catalog uses public site HTML without an API key or app backend. Full-screen playback uses ReAnime’s `/api/flix/` endpoint to locate the embedded player. Version 1.0.5 shows only a spinner during startup. This release was not tested.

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

In Settings, expand **Appearance** to choose the episode layout and playback bar. Episode layout options are **Classic** (two columns, default), **List** (one column), and **Grid** (six columns). Playback bar options are **Server & soundtrack** (default), **Server only**, **Soundtrack only**, and **Hide both**. The Library contains local saved titles and viewing history. There is no sign-in or account shortcut in the app. The globe opens the ReAnime website in the external TV browser.

The episode header shows the count, range and soundtrack preference. The preferred available track is labeled **Dub** or **Sub**, with the other available track used as a fallback. Left and Right on the timeline seek ten seconds. The playback bar has −10s, +10s and +30s buttons. Click the gear with the pointer to open quality, subtitles and the other player controls. **Apply & return** restores the previous playback state. **Soundtrack** and **Video server** are also available, with **Open in browser** last. Video server is display-only when only one server is available. Pressing OK on the D-pad while the gear is selected opens the companion with guidance to point at the highlighted gear. Use Back to leave playback after confirmation.

English audio is selected by default. The recommended subtitle size is 50%. Check it under **Player settings → Subtitle Size** on a new installation. The embedded player stores this preference separately. General site features, including account access, are available in the external TV browser. Its controls are managed by the website.

The app can switch among `reanime.cz`, `reanime.bz`, `reanime.wtf`, and `reanime.to`. Bug reports open a public GitHub issue draft for review.

On each launch and when the app returns to the foreground, ReAnime refreshes the home feed and checks saved and recently watched titles for newer episodes. Newly detected titles and episodes appear under **Library → New releases**. Use the refresh button in the top bar to check manually.

For the site feature matrix and verification record, see [DOCUMENTATION.md](DOCUMENTATION.md) and [HANDOFF.md](HANDOFF.md).
