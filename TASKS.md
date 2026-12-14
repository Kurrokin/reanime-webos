# ReAnime tasks

## 1.0.9 · December 14, 2026

The More tab is gone. Its catalog shortcuts are in Settings → Browse. Select Aurora Liquid Glass under Appearance for matching launcher materials. Opening uses a composited red spinner. Tap Green for the controls or hold it for 650 ms to toggle player settings during episode playback. The provider’s own gear still requires the pointer. Hold OK on a title and choose **Remove from Continue watching/Recently watched** to clear both lists and its resume position. My list is unchanged.

All 25 local tests passed. The C4 installer reported success. No TV or emulator tests were run for this version.

## Release · 1.0.8

- [x] Dismiss provider settings when pointer clicks video outside the native gear menu without replacing the player or changing playback position/state.
- [x] Keep gear-click dismissal working and preserve the separate hardware Back/OK reload-at-position path.
- [x] Pass 24 automated tests and verify real Overgeared 1080p playback, settings dismissal, Quality → Auto, playing and paused states on OSE and LG C4 using inspector pointer input.
- [x] Publish release 1.0.8.
- [ ] Verify with a physical Magic Remote.

## Release · 1.0.7 (historical)

- [x] Add a 650 ms title-card hold menu for Magic Remote OK and pointer input.
- [x] Include Go to title, My list add/remove, and relevant history actions in order.
- [x] Distinguish clearing Recently watched history from hiding only in Continue watching.
- [x] Add Green controls toggle, Yellow audio switch, and Blue subtitle toggle during playback.
- [x] Verify new menu actions, unchanged short presses, dismissal, and single-title effects on OSE and LG C4 using inspector-simulated inputs.
- [x] Pass 22 automated tests.
- [x] Verify Green, Yellow, and Blue playback shortcuts during Overgeared playback on both devices.
- [x] Publish release 1.0.7.
- [ ] Verify with a physical Magic Remote.

## Release · 1.0.6

- [x] Show a black startup background with a small red in-app spinner.
- [x] Add website fallback under Settings → Connection, off by default.
- [x] Hide website shortcuts and external browser fallback when the option is disabled while retaining mirror switching and GitHub actions.
- [x] Keep the playback menu free of a website button under either fallback setting.
- [x] Put alternate server selection directly on the playback bar and remove language shortcut and bar appearance settings.
- [x] Open provider settings with one pointer click on the gear. Keep pointer input for provider options.
- [x] Pass the 18 automated tests and verify website fallback persistence, startup spinner, Overgeared playback, seeking, server switch, and provider settings on OSE.
- [x] Verify 1.0.6 on the physical LG C4 and record results in `HANDOFF.md`.

## Release · 1.0.5

- [x] Show only the spinner during startup.

## Release · 1.0.4

- [x] Remove sign-in and account shortcuts from the app.
- [x] Keep Library saves and watch history local.
- [x] Open the general ReAnime website in the external TV browser.
- [x] Set playback bar seek buttons to −10s, +10s and +30s while timeline arrows remain ±10s.
- [x] Verify 1.0.4 on emulator and TV, then record results at the top of `HANDOFF.md`.
- [x] Prepare the 1.0.4 package and matching release manifests.

## Local build · 1.0.3

- [x] Add Classic, List and Grid episode layouts in Appearance.
- [x] Let viewers show the server, soundtrack, both or neither on the playback bar.
- [x] Keep episode numbers, range and audio labels visible and reflect the preferred available soundtrack.
- [x] Replace the +10 and +85 shortcuts with +30. Preserve ten-second timeline arrow seeks.
- [x] Open the player settings with one gear. Keep soundtrack, server and browser options there. Display the server name when there is only one.
- [x] Offer D-pad access to the TV options and pointer guidance for the provider menu.
- [x] Verify on the emulator and LG C4. See HANDOFF.md.

## Full-screen playback · 1.0.2

- [x] Use a single full-screen player for each episode.
- [x] Remove the screenshot, picture-in-picture and exit-full-screen actions.
- [x] Put Open in browser last in playback settings.

## Playback and interface · 1.0.1 (historical)

- [x] Seek with Magic Remote pointer clicks and previews. Left and Right move by ten seconds until Up or Down selects other controls.
- [x] Add a Quality tab using the episode’s real resolution choices, server selection and fallback.
- [x] Make Browser a compact button at the far right and hide the smaller timeline during ordinary playback.
- [x] Add access to the full embedded controls, episode transitions, next-episode countdown, Auto Play and Auto Next.
- [x] Confirm before leaving playback or exiting the app.
- [x] Add in-app account access through ReAnime’s sign-in page.
- [x] Group Settings into expandable sections.
- [x] Add Aurora Liquid Glass and Netflix-, Prime Video- and Apple TV-inspired layouts.
- [x] Remove the header logo and align the five main navigation items to the left.
- [x] Test the updated interface on webOS OSE and the physical LG TV.

## Completed

- [x] Build Cinema, Gallery and Spotlight TV layouts with Midnight and Liquid Glass themes.
- [x] Add pointer, wheel, directional pad, OK, Back and media controls.
- [x] Read the public catalog, search, episode lists and schedule, and provide access to the rest of the website.
- [x] Refresh live content every time the app starts, resumes or receives a relaunch. Check saved and recently watched series for new episodes.
- [x] Add manual refresh to the top bar and Settings, and show detected additions under Library → New releases.
- [x] Test stale feed, episode and saved-title recovery on the emulator and LG TV.
- [x] Verify all mirror choices, redirect handling, and simulated automatic failover.
- [x] Support English audio, set the player's 50% subtitle preference on the target devices and provide browser fallback.
- [x] Add GitHub issue draft, local inbox, update check and Homebrew Channel feed.
- [x] Build an IPK, install it on both targets and verify live stream decoding and controls.
- [x] Record site coverage, test results, limitations and handoff details.

## Follow-up

- [ ] Test an upgrade from this build when a newer version exists.
- [ ] Confirm physical Magic Remote wheel behavior and browser playback separately from inspector-driven input and in-app playback.
- [ ] Recheck website-only functions against future site changes, especially account sync and community interactions.
- [ ] Review whether the player adds public support for subtitle preferences or API-free embedding.
