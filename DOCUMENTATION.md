# ReAnime for webOS

## 1.0.9 · December 14, 2026

The More tab is gone. Its catalog shortcuts are in Settings → Browse. Select Aurora Liquid Glass under Appearance for matching launcher materials. Opening uses a composited red spinner. Tap Green for the controls or hold it for 650 ms to toggle player settings during episode playback. The provider’s own gear still requires the pointer. Hold OK on a title and choose **Remove from Continue watching/Recently watched** to clear both lists and its resume position. My list is unchanged.

All 25 local tests passed. The C4 installer reported success. No TV or emulator tests were run for this version.

ReAnime is an unofficial webOS TV client for browsing ReAnime's public catalog and opening episodes. The latest release is [1.0.8](https://github.com/Kurrokin/reanime-webos/releases/tag/v1.0.8). Repository: [Kurrokin/reanime-webos](https://github.com/Kurrokin/reanime-webos). It passed 24 automated tests and was verified on OSE and LG C4 with inspector pointer input. Physical remote input was not tested.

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
| Player settings gear | One pointer click opens the provider's settings directly. Clicking the gear again closes settings. Clicking the video outside the native gear menu also dismisses settings in the same player while retaining playback position and playing or paused state. Hardware Back and OK follow a separate reload-at-position path. |
| Provider settings | A pointer click on the gear opens them directly. Pointer input is required. Options vary by stream and can include Audio Tracks, subtitles, and quality. |
| Playback website button | None. It is absent whether website fallback is enabled or not. |
| Playback remote buttons | Green toggles TV controls. Yellow switches English dub and original audio when available. Blue toggles subtitles. Original audio can be a language other than Japanese. |
| Back | Confirm before leaving a playing episode or quitting the TV interface. |

## Title-card actions

Hold Magic Remote OK for 650 ms on a focused title or press and hold that title with the pointer. Pointer hover alone does not open the menu. Featured Watch, Details, and My list controls are included. Short presses retain their existing actions.

Title actions start with Go to title and My list. The combined removal action clears both history surfaces for one title.

Auto play starts a manually opened episode immediately. Auto next episode advances after a countdown in the last 12 seconds. You can cancel the countdown. Auto skip requests intro and outro skips when the episode has chapter markers.

## Refresh

At startup and whenever the app returns to the foreground, it refreshes the catalog and compares it with the saved catalog snapshot. It also checks saved and recently watched titles for newer episodes. Detected additions appear under **Library → New releases**. A top-bar refresh button starts the same check manually.

## Version 1.0.7

The 22 automated tests passed. On OSE and LG C4, inspector-simulated OK holds on focused titles and pointer holds verified title-card menu actions, repeated-OK prevention, action order, My list add/remove, history removal, Continue watching hide, Go to title, Back, and unchanged short press. On both devices, Green toggled controls, Yellow switched English to Native and back while retaining playback position, and Blue toggled subtitles from Off to English. ReAnime streamed Overgeared episode 1 at 1920 × 1080. On OSE, foreground holds were checked on the first card across all six layouts and all rendered title-button bindings. Cinema also checked featured Watch, My list, and Details controls. No physical remote was tested. See `HANDOFF.md` for details.

## Version 1.0.4 verification status

The emulator and LG C4 both passed the navigation, live 1080p playback and seek checks. See [HANDOFF.md](HANDOFF.md) for the 1.0.4 handoff and historical device results.

## Install and update

The latest published release is [v1.0.8](https://github.com/Kurrokin/reanime-webos/releases/tag/v1.0.8). Install its IPK with webOS Dev Manager or the webOS CLI, for example `ares-install -d <device-name> <release-ipk-path>`. Configure the device with `ares-setup-device` first if it is not already configured.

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
