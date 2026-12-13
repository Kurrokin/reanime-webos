# ReAnime for webOS

ReAnime is an unofficial webOS TV client for browsing ReAnime's public catalog and opening episodes. The app version is **1.0.5**. Repository: [Kurrokin/reanime-webos](https://github.com/Kurrokin/reanime-webos).

## Data and playback modes

The app reads public HTML pages from ReAnime to load home, search, title detail, news, community previews, and schedule data. That catalog flow uses no API key and no ReAnime app backend. Mirror fallback covers `reanime.cz`, `reanime.bz`, `reanime.wtf`, and `reanime.to`.

Opening an episode starts the full-screen TV player. The app queries the site's `/api/flix/` endpoint to locate a compatible stream. The player stays at the full TV viewport while settings are open and preserves the original aspect ratio. A separate browser opens only when selected. The third-party player controls subtitle rendering. Both tested devices use 50% subtitles. On fresh storage the provider may require selecting 50% under Subtitle Size. English is the default soundtrack selection.

## Navigation and website

The navigation starts at the left with Home, Discover, Schedule, Library and More. The Apple TV layout places these items in a left sidebar. Settings expands into Appearance, Playback, Connection and About. The six layouts are Cinema, Gallery, Spotlight, Netflix, Prime Video and Apple TV. The last three take inspiration from those services and use ReAnime's catalog. The themes are Midnight, Liquid Glass and Aurora Liquid Glass.

The app has no sign-in or account shortcut. Library saves and watch history stay local to the TV. The globe opens the general ReAnime website in the external TV browser, where site features such as account access and community interactions are available.

## Player

| Control | Behavior |
| --- | --- |
| Episode layout | Choose **Classic** (two columns, default), **List** (one column), or **Grid** (six columns) under Settings → Appearance. |
| Playback bar | Choose **Server & soundtrack** (default), **Server only**, **Soundtrack only**, or **Hide both** under Settings → Appearance. |
| Episode header | Shows the episode count, range, and audio options without clipping. The preferred available track is labeled **Dub** or **Sub**, with fallback to the other available track. |
| Left / Right on timeline | Seek ten seconds. |
| Playback bar seek buttons | −10 seconds, +10 seconds, and +30 seconds. |
| Player settings gear | Click with the pointer to open the provider’s quality and subtitle controls alongside the TV options. With D-pad OK, the companion opens with guidance to point at the highlighted gear. |
| Provider settings | Use the Magic Remote pointer to select provider options. **Apply & return** applies changes and resumes playback. |
| Soundtrack / Video server | Direct companion options. Video server is display-only when only one is available. |
| Open in browser | Last item in companion settings. Pauses playback and opens the current episode in the separate TV browser. |
| Back | Confirm before leaving a playing episode or quitting the TV interface. |

Auto play starts a manually opened episode immediately. Auto next episode advances after a countdown in the last 12 seconds. You can cancel the countdown. Auto skip requests intro and outro skips when the episode has chapter markers.

## Refresh

At startup and whenever the app returns to the foreground, it refreshes the catalog and compares it with the saved catalog snapshot. It also checks saved and recently watched titles for newer episodes. Detected additions appear under **Library → New releases**. A top-bar refresh button starts the same check manually.

## Version 1.0.5

Startup shows only a spinner while the home catalog loads. No tests were run for this version.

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
| Playback | Full-screen player with manual browser fallback | App or TV browser |
| Language, subtitle size, next episode | App defaults and controls. Subtitle size is set in the player | App and player gear menu |
| Weekly schedule | App provides release listing and a site link | App, then TV browser for full site navigation |
| News and community | App previews with links | TV browser for full site features |
| Sign-in, account, community interaction, and other full-site features | Not available as native app functions | ReAnime website in the external TV browser |
| Catalog and saved/recent episode refresh | Automatic on startup and foreground return. Manual top-bar refresh is available | App, results in Library → New releases |

See [HANDOFF.md](HANDOFF.md) for emulator and television results. Feature coverage reflects the current app implementation, not a claim of complete parity with ReAnime's changing site.
