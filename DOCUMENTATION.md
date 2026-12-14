# ReAnime for webOS

ReAnime is an unofficial webOS TV client for browsing ReAnime's public catalog and opening episodes. The app version is **1.0.6**. Repository: [Kurrokin/reanime-webos](https://github.com/Kurrokin/reanime-webos). Emulator and LG C4 checks are complete.

## Data and playback modes

The app reads public HTML pages from ReAnime to load home, search, title detail, news, community previews, and schedule data. That catalog flow uses no API key and no ReAnime app backend. Mirror fallback covers `reanime.cz`, `reanime.bz`, `reanime.wtf`, and `reanime.to`.

Opening an episode starts the full-screen TV player. The app queries the site's `/api/flix/` endpoint to locate a compatible stream. The player stays at the full TV viewport while settings are open and preserves the original aspect ratio. Website shortcuts and external browser fallback require **Show website fallback** in Connection settings. The playback menu itself has no website button. The third-party player controls subtitle rendering. Both tested devices use 50% subtitles. On fresh storage the provider may require selecting 50% under Subtitle Size. English is the default soundtrack selection.

## Navigation and website fallback

The navigation starts at the left with Home, Discover, Schedule, Library and More. The Apple TV layout places these items in a left sidebar. Settings expands into Appearance, Playback, Connection and About. The six layouts are Cinema, Gallery, Spotlight, Netflix, Prime Video and Apple TV. The last three take inspiration from those services and use ReAnime's catalog. The themes are Midnight, Liquid Glass and Aurora Liquid Glass. Startup uses a black background and a small red in-app spinner while loading.

The app has no sign-in or account shortcut. Library saves and watch history stay local to the TV. **Settings → Connection → Show website fallback** is off by default. When disabled, website shortcuts and external browser fallback are hidden. Mirror switching and GitHub actions remain available. Enabling the option restores website shortcuts and external browser fallback. The playback menu has no website button, even with fallback enabled.

## Player

| Control | Behavior |
| --- | --- |
| Episode layout | Choose **Classic** (two columns, default), **List** (one column), or **Grid** (six columns) under Settings → Appearance. |
| Playback bar | Soundtrack shortcuts and bar appearance preferences are removed. Choose an alternate server directly on the bar when available. |
| Episode header | Shows the episode count, range, and audio options without clipping. The preferred available track is labeled **Dub** or **Sub**, with fallback to the other available track. |
| Left / Right on timeline | Seek ten seconds. |
| Playback bar seek buttons | −10 seconds, +10 seconds, and +30 seconds. |
| Player settings gear | One pointer click opens the provider's settings directly. |
| Provider settings | A pointer click on the gear opens them directly. Pointer input is required. Options vary by stream and can include Audio Tracks, subtitles, and quality. |
| Playback website button | None. It is absent whether website fallback is enabled or not. |
| Back | Confirm before leaving a playing episode or quitting the TV interface. |

Auto play starts a manually opened episode immediately. Auto next episode advances after a countdown in the last 12 seconds. You can cancel the countdown. Auto skip requests intro and outro skips when the episode has chapter markers.

## Refresh

At startup and whenever the app returns to the foreground, it refreshes the catalog and compares it with the saved catalog snapshot. It also checks saved and recently watched titles for newer episodes. Detected additions appear under **Library → New releases**. A top-bar refresh button starts the same check manually.

## Version 1.0.6

Startup uses a black background and small red in-app spinner while the catalog loads. Website fallback is off by default in Connection settings. This hides website shortcuts and external browser fallback while keeping domain switching and GitHub actions. The playback menu has no website button under either setting. Emulator and LG C4 checks are recorded in `HANDOFF.md`.

## Version 1.0.4 verification status

The emulator and LG C4 both passed the navigation, live 1080p playback and seek checks. See [HANDOFF.md](HANDOFF.md) for the 1.0.4 handoff and historical device results.

## Install and update

The last public release is [v1.0.5](https://github.com/Kurrokin/reanime-webos/releases/tag/v1.0.5). Install its IPK with webOS Dev Manager or the webOS CLI, for example `ares-install -d <device-name> <release-ipk-path>`. Configure the device with `ares-setup-device` first if it is not already configured.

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
| Playback | Full-screen player. External browser fallback is available when enabled in Connection settings | App or TV browser |
| Language, subtitle size, next episode | App defaults and controls. Subtitle size is set in the player | App and player gear menu |
| Weekly schedule | App provides release listing and a site link | App, then TV browser for full site navigation |
| News and community | App previews with links | TV browser for full site features |
| Sign-in, account, community interaction, and other full-site features | Not available as native app functions | ReAnime website in the external TV browser when website fallback is enabled |
| Catalog and saved/recent episode refresh | Automatic on startup and foreground return. Manual top-bar refresh is available | App, results in Library → New releases |

See [HANDOFF.md](HANDOFF.md) for emulator and television results. Feature coverage reflects the current app implementation, not a claim of complete parity with ReAnime's changing site.
