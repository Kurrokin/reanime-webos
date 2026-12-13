# ReAnime for webOS

Unofficial webOS TV client for ReAnime. Current version: **1.0.0**. The catalog uses public site HTML without an API key or app backend. Optional embedded player lookup uses ReAnime's `/api/flix/` endpoint; browser mode avoids app API requests.

## Install

Download the IPK from the [v1.0.0 GitHub release](https://github.com/Kurrokin/reanime-webos/releases/tag/v1.0.0). Install it with webOS Dev Manager, or configure a CLI device and run:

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

Choose Cinema, Gallery, or Spotlight layout and Midnight or Liquid Glass theme in Settings. English audio is selected by default. The tested TV is configured for 50% subtitles. On a fresh installation, the third-party player stores that preference, which can be set from its gear menu with **Subtitle Size → 50%**. Use browser mode for the full ReAnime site, including account features, community interactions, and full weekly schedule navigation. Browser mode sends no app API requests.

The app can switch among `reanime.cz`, `reanime.bz`, `reanime.wtf`, and `reanime.to`. Bug reports open a public GitHub issue draft for review.

On each launch and when the app returns to the foreground, ReAnime refreshes the home feed and checks saved and recently watched titles for newer episodes. Newly detected titles and episodes appear under **Library → New releases**. Use the refresh button in the top bar to check manually.

For the site feature matrix and verification record, see [DOCUMENTATION.md](DOCUMENTATION.md) and [HANDOFF.md](HANDOFF.md).
