# ReAnime for webOS

ReAnime is an unofficial webOS TV client for browsing ReAnime's public catalog and opening episodes. App version is **1.0.0**. Repository: [Kurrokin/reanime-webos](https://github.com/Kurrokin/reanime-webos).

## Data and playback modes

The app reads public HTML pages from ReAnime to load home, search, title detail, news, community previews, and schedule data. That catalog flow uses no API key and no ReAnime app backend. Mirror fallback covers `reanime.cz`, `reanime.bz`, `reanime.wtf`, and `reanime.to`.

Embedded playback is optional. When enabled, the app can query the site's own `/api/flix/` endpoint to look up compatible player links. Selecting browser mode opens the ReAnime episode page in the TV browser and makes no app API requests. The third-party player controls subtitle rendering. The tested TV is configured for 50% subtitles. On a fresh installation, set it in the player gear menu under **Subtitle Size → 50%**. The player stores this preference. English is the default soundtrack selection.

The app includes Cinema, Gallery, and Spotlight layouts, Midnight and Liquid Glass themes, and settings for titles, audio, subtitles, autoplay, intro/outro skip, and embedded/browser playback. Account functions, community interaction, weekly schedule navigation, and complete site features are used through the ReAnime site in the TV browser.

At startup and whenever the app returns to the foreground, it refreshes the catalog and compares it with the saved catalog snapshot. It also checks saved and recently watched titles for newer episodes. Detected additions appear under **Library → New releases**. A top-bar refresh button starts the same check manually.

## Install and update

The public release is [v1.0.0](https://github.com/Kurrokin/reanime-webos/releases/tag/v1.0.0). Install its IPK with webOS Dev Manager or the webOS CLI, for example `ares-install -d <device-name> <release-ipk-path>`. Configure the device with `ares-setup-device` first if it is not already configured.

Updates are offered from the in-app update screen. The Homebrew Channel option uses the repository feed at [repository.json](https://raw.githubusercontent.com/Kurrokin/reanime-webos/main/repository.json). Alternatively, download a newer IPK from GitHub Releases and install it with webOS Dev Manager or `ares-install`.

Bug reports open a public GitHub issue draft. Review the draft before posting and do not add private credentials or session data.

## Build and checks

From the repository root with webOS CLI and Node.js installed:

```sh
ares-package app service
node --test tests/*.test.js
```

The package command creates an IPK in the current directory. Test command covers the repository's Node tests.

## Feature coverage

| ReAnime capability | TV app coverage | Where to use it |
| --- | --- | --- |
| Home and public catalog | Native catalog view | ReAnime app |
| Search and filters | Native discovery view | ReAnime app |
| Title details and episode selection | Native detail view | ReAnime app |
| Playback | Optional embedded player lookup or browser handoff | App or TV browser |
| Language, subtitle size, next episode | App defaults and controls; subtitle size is set in the player | App and player gear menu |
| Weekly schedule | App provides release listing and a site link | App, then TV browser for full site navigation |
| News and community | App previews with links | TV browser for full site features |
| Sign-in, account, community interaction, and other full-site features | Not implemented as native app functions | ReAnime in TV browser |
| Catalog and saved/recent episode refresh | Automatic on startup and foreground return; manual top-bar refresh is available | App, results in Library → New releases |

See [HANDOFF.md](HANDOFF.md) for emulator and television results. Feature coverage reflects the current app implementation, not a claim of complete parity with ReAnime's changing site.
