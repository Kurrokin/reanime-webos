# Repository guidance

- Keep docs aligned with the implementation and explicitly distinguish code behavior from emulator or TV verification.
- The public HTML catalog works without a site API key or app backend. The optional embedded player lookup calls ReAnime's own `/api/flix/` endpoint. Browser mode sends no app API requests.
- Account features, community interactions, weekly schedule navigation, and complete ReAnime site functionality are available through the TV browser.
- Do not include private TV addresses, credentials, cookies, or tokens in tracked files or reports.
- GitHub pull and push operations occur only on an explicit user request.
- Preserve files returned from the app or TV in `inbox/`, then record source and triage in `HANDOFF.md`.
- Keep confirmed defects in `BUGS.md` and remaining work in `TASKS.md`.
