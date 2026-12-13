# Bug tracker

Use [the issue form](https://github.com/Kurrokin/reanime-webos/issues/new?template=bug.yml) for new reports. Include the app and webOS versions, selected mirror, reproduction steps, expected behavior and actual behavior. Omit personal information and credentials.

## Known limitations in 1.0.0

- The external player controls subtitle size. Its initial setting can be 100% on fresh storage. The tested devices were set to 50% with the player gear menu. Clearing site data can reset it.
- ReAnime prevents embedding its full website. Account and social actions open in the TV browser. The app's own list and viewing progress are local. Embedded playback needs a compatible result from the website's player lookup. Browser mode can still open the episode when the lookup changes.
- A refresh attempt on the TV did not complete during an idle-session test. A retry restored the current feed and episode counts. If the connection fails, keep the previous catalog and retry with the circular arrow in the top bar.
- The OSE emulator may log activity creation warnings for the JS service. Catalog and playback checks passed. Check service lifecycle on other webOS versions.

## Resolved during testing

- Back from News and Community used to jump to Home. It now returns to More. Both targets passed the regression test.
- The emulator's original five-second service idle timer could interrupt a mirror redirect. Extended the service idle interval and repeated the four-domain test successfully.
