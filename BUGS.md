# Bug tracker

Use [the issue form](https://github.com/Kurrokin/reanime-webos/issues/new?template=bug.yml) for new reports. Include the app and webOS versions, selected mirror, reproduction steps, expected behavior and actual behavior. Omit personal information and credentials.

## Version 1.0.8 status

- Fixed pointer dismissal of provider settings. Clicking video outside the native gear menu closes settings in the same player while retaining position and playing or paused state. Clicking the gear to close also works.
- Hardware Back and OK use a separate reload-at-position path and are not part of this fix.
- All 24 automated tests passed. OSE and LG C4 checks used inspector pointer input with real Overgeared episode 1 at 1920 × 1080. No physical remote was tested. See `HANDOFF.md` for details.

## Version 1.0.7 status (historical)

- All 22 automated tests passed. Inspector-simulated title-card actions and playback color buttons were checked on OSE and LG C4. Physical remote input was not tested. No new defects have been reported.

## Previous release 1.0.6 status

- All 18 automated tests passed. Emulator and LG C4 results are recorded in `HANDOFF.md`.
- Website fallback is off by default. Website shortcuts and external browser fallback are hidden when disabled. Domain switching and GitHub actions remain available.
- There is no website button in the playback menu, whether fallback is enabled or not.
- Provider settings require pointer input. The gear opens the provider settings directly, and available options vary by stream.
- The playback bar includes direct server switching when an alternate is available. Separate language shortcut and playback bar appearance preferences are removed.

## Historical Version 1.0.4 status

- Verified the navigation changes and all three seek buttons on the emulator and LG C4 using inspector input.
- The app has no in-app account sign-in. Library saves and watch history are local. The general site opens in the external TV browser.
- Playback bar controls seek −10s, +10s and +30s. Timeline Left/Right remain ten-second seeks.

## Historical 1.0.3 status

- Fixed the overlapping episode header and clipped audio selector. Long titles now leave room for the full episode number and Dub/Sub label. Verified across all three layouts on the emulator and LG C4.
- Quality and subtitle controls belong to the embedded player and require pointer input. If the provider moves its gear, the TV overlay may need adjustment. Use D-pad OK on the gear to access the TV options, including Open in browser.

## Historical known limitations in 1.0.0

- The external player controls subtitle size. Its initial setting can be 100% on fresh storage. The tested devices were set to 50% with the player gear menu. Clearing site data can reset it.
- ReAnime prevents embedding its full website. In 1.0.1 account and social actions can open in a top-level site view within the app or in the TV browser. The app's own list and viewing progress are local. Embedded playback needs a compatible result from the website's player lookup. Browser mode can still open the episode when the lookup changes.
- A refresh attempt on the TV did not complete during an idle-session test. A retry restored the current feed and episode counts. If the connection fails, keep the previous catalog and retry with the circular arrow in the top bar.
- The OSE emulator may log activity creation warnings for the JS service. Catalog and playback checks passed. Check service lifecycle on other webOS versions.

## Resolved during testing

- Back from News and Community used to jump to Home. It now returns to More. Both targets passed the regression test.
- The emulator's original five-second service idle timer could interrupt a mirror redirect. Extended the service idle interval and repeated the four-domain test successfully.
## Historical playback notes for 1.0.1

- The LG TV reported a decoder error on the 480p rendition of ONE PIECE on HD-2. The same resolution played on the emulator. Auto and 1080p worked on the TV, and Overgeared played in 720p. The app offers a server switch and retries the other source after a stalled load when available.
- The provider owns the quality and subtitle menu. Its position is based on the current 1920 × 1080 player layout. If that layout changes, open the full controls using the screen icon.
- The smaller timeline is hidden during ordinary TV playback. It remains available when the user explicitly opens the original player controls.
## Historical 1.0.2 changes

The settings gear replaces the shortcut to the original embedded controls. The player stays at full viewport size while the options appear over the episode. If a provider layout change moves the highlighted gear, choose **Playback settings → Open in browser** until the TV overlay is updated.
