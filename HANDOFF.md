# ReAnime 1.0.8 handoff

## 1.0.9 · December 14, 2026

The More tab is gone. Its catalog shortcuts are in Settings → Browse. Select Aurora Liquid Glass under Appearance for matching launcher materials. Opening uses a composited red spinner. Tap Green for the controls or hold it for 650 ms to toggle player settings during episode playback. The provider’s own gear still requires the pointer. Hold OK on a title and choose **Remove from Continue watching/Recently watched** to clear both lists and its resume position. My list is unchanged.

All 25 local tests passed. The C4 installer reported success. No TV or emulator tests were run for this version.

Version 1.0.8 is published. Version 1.0.7 notes remain below as historical records.

## Provider settings dismissal fix

- All 24 automated tests passed.
- On OSE and LG C4, installed version 1.0.8 and played real Overgeared episode 1 at 1920 × 1080. Inspector pointer input clicked video outside the native gear menu multiple times. The same iframe remained active, playback position was retained, playback continued when playing and stayed paused when paused.
- Quality → Auto and closing settings with the gear both worked. Hardware Back and OK continue to use the separate reload-at-position path and are outside this pointer fix.
- Inputs were simulated through the inspector. No physical remote was tested. The TV was returned to Home after restoring the library and preferences.

# ReAnime 1.0.7 handoff (historical)

Version 1.0.7 is published. The 1.0.6 and earlier notes remain below as historical records.

## New interactions in 1.0.7

- All 22 automated tests passed.
- On both the webOS OSE emulator and LG C4, inspector-simulated OK holds on focused titles and pointer holds verified the 650 ms title-card menu. Repeated OK did not repeat the action. Tested ordered choices, My list add/remove, history removal, Continue watching hide, Go to title, Back dismissal, and unchanged short-press behavior. Pointer hover alone does not trigger the menu.
- While ReAnime was foregrounded on OSE, held OK or pointer on the first card in all six home layouts and checked every rendered title button binding. On OSE, Cinema also checked featured Watch, My list, and Details controls. Featured controls were not checked on the LG C4.
- On both devices, Green toggled TV controls. Yellow switched English to Native and back while preserving playback position. Blue changed subtitles from Off to English.
- On both devices, real Overgeared episode 1 streamed at 1920 × 1080. No physical Magic Remote was tested.
- Remove from Recently watched clears that title's history and resume and removes it from Continue watching. Remove from Continue watching only hides it from Home and Up next while retaining history and resume until played again. Actions affect only that title.

## ReAnime 1.0.6 handoff (historical)

Emulator and LG C4 checks are complete for version 1.0.6.

## ReAnime 1.0.6 verification

- All 18 automated tests passed. Test totals were counted from the two test files in this repository.
- On the webOS OSE emulator at 1920 × 1080, website fallback could be switched on and off and its setting persisted. The website shortcut on the error screen was hidden by default.
- Startup showed the app's black screen and 40px animated red spinner centered at (960, 540). This describes the app screen. No operating system launch frames were observed.
- Played real Overgeared episode 1 at 1920 × 1080. Inspector pointer input sought to 37%. Switching server preserved the playback position. One pointer click on the gear opened provider settings. Quality → Auto and the Audio Tracks menu both worked.
- On the LG C4, played real Overgeared episode 1 at 1920 × 1080 with sound unmuted. Pointer gear → Quality → Auto and Audio Tracks → Native/English worked. A timeline click at 37% reached 526 seconds against a 525-second target. Switching HD-2 to HD-1 resumed near 529 seconds. Back from gear restored the timeline, Right sought +10 seconds, and exit confirmation worked.
- The LG C4 website fallback toggle and preference persistence passed. The default-hidden error shortcut was checked on the emulator only. Pointer and key inputs were simulated through the inspector.
- On the LG C4, player geometry matched the previous full-screen layout. The timeline margins were 65.27 pixels and its center was at Y 953.31. Play/pause was 61.44 pixels centered at Y 1012.81.

The website fallback is off by default in Settings → Connection. When disabled, website shortcuts and external browser fallback are hidden. Domain switching and GitHub actions remain available. The playback menu never includes a website button. Alternate server selection is on the playback bar. Provider settings open directly with one pointer click on the gear. Language shortcuts and playback bar appearance preferences are removed.

## ReAnime 1.0.5 handoff (historical)

The initial Home load now shows only the spinner. Later navigation keeps its existing loading screen. Packaged for GitHub without running tests or deploying to the TV.

## ReAnime 1.0.4 handoff

Installed the 1.0.4 IPK over 1.0.3 on the webOS OSE emulator and LG C4. All 17 Node tests passed.

- Checked the header, More, Settings and Library on each device. Website and local Library access remain available.
- Played Overgeared episode 1 at 1920 × 1080 on both devices. On the LG C4 the D-pad selected +10s and took the paused stream from 110 to 120 seconds. Pointer clicks moved it back to 110, forward to 140 and then to 150 seconds. Verified playback resumed by checking video time and decoded frames.
- The TV app briefly went into the background during testing. Relaunching it allowed the test to complete. Input was simulated through the inspector. A physical remote was not tested.
- Restored the original TV history and preferences and confirmed the app returned to Home.
- Release package SHA-256 is `d0ac4538439f23b4ff5178b1e607150906ebb6985111fd4e380fd3e9ec69f7ed`.

Version 1.0.4 removes all in-app sign-in and account shortcuts. Library and watch history remain local. The general ReAnime website opens in the external TV browser. Playback bar seeks are −10, +10 and +30 seconds. Left and Right on the timeline continue to seek ten seconds.

## ReAnime 1.0.3 handoff (historical)

Installed the local 1.0.3 package on the webOS OSE emulator and then on the LG C4. Public release 1.0.0 and its manifests are unchanged.

## Verification on 2026-12-13

- All 16 Node tests passed, including the single-server display case and the four combinations of server and soundtrack visibility.
- On each device, selected Classic, List and Grid in Appearance and checked the stored preferences, arrow navigation and label bounds around One Piece episode 1164. Verified Dub and Sub preferences and a sub-only episode. Selected all four playback bar options and streamed with both shortcuts hidden.
- Played Overgeared episode 1 at 1920 × 1080 on both devices. Confirmed a 30-second skip, pointer seek to 37%, one-click gear access to the provider menu, Auto quality, and playback after Apply & return. On the LG C4 also opened the subtitle list, switched HD-2 to HD-1 and changed English to original audio. Video continued decoding after each switch.
- D-pad OK opens TV controls and highlights the gear for pointer input. The browser action remains last. Input was simulated through the app inspector. A physical remote was not tested.
- Restored the TV's original viewing history and preferences and returned to Home.

## ReAnime 1.0.2 handoff (historical)

Installed the 1.0.2 IPK over 1.0.1 on the webOS OSE emulator and LG C4. GitHub remains at the previous requested push. The public update manifests still describe release 1.0.0.

## Full-screen player verification

- All 13 Node tests passed. Both targets confirmed that the player and episode frame filled the 1920 × 1080 viewport before, during and after opening quality settings.
- The original toolbar is no longer accessible. Confirmed that the settings gear was the only accessible provider button along its bottom toolbar. The app removed the screenshot, picture-in-picture and exit-full-screen options.
- Inspector-driven pointer and key checks verified Settings, final-item placement, Back and OK. On the TV, selecting **Open in browser** paused the stream and put the LG browser in the foreground. Returning to the TV player resumed 1920 × 1080 playback after Play. Restored previous TV history and preferences after testing.
- The separate website and browser are outside the scope of the app's controls. See DOCUMENTATION.md for current instructions. Earlier build notes below describe previous interfaces.

## ReAnime 1.0.1

Installed the local IPK over version 1.0.0 on the emulator and LG TV on 2026-12-13. GitHub remains at the last requested push, version 1.0.0. The checked-in release manifests refer to that public build. Regenerate them before a requested 1.0.1 release.

## 1.0.1 verification

- All 11 Node tests passed. Verified the six layout options, Aurora Liquid Glass, left-aligned navigation without the wordmark, expandable Settings and exit confirmation on both devices.
- Tested the actual ReAnime Sign In form in the app's top-level page on both devices and returned via history. No credentials were entered. Authentication and signed-in persistence remain unverified. TV watch history and site account data remain separate.
- Used remote-style key and pointer events through the inspector. A click at 37% on the LG TV landed at 546.55 seconds. Left and Right sought ten seconds, and Down moved to playback actions. Physical handset operation was not independently tested.
- Verified the transition between episodes 1 and 2 on both targets. On TV, Overgeared switched from 1920 × 1080 to 1280 × 720, retained 720p through the next episode and returned to 1080p on Auto. The countdown appeared before the episode changed. Subtitle scale remained 0.5.
- ONE PIECE at 480p on HD-2 worked on the emulator but produced a decoder error on the LG. After adding recovery, reproduced the error and verified automatic fallback to HD-1 at 1440 × 1080 near the original 9:06 seek point. Restored Auto quality, initial preferences and the TV's earlier viewing history after the tests.
- The provider controls available tracks and resolutions. The screen icon exposes its original controls. The app does not guarantee every host-specific facility, such as downloads or picture-in-picture, on webOS.

## 1.0.0 baseline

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
