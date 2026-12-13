# Repository guidance

- Keep docs aligned with the implementation and explicitly distinguish code behavior from emulator or TV verification.
- The public HTML catalog works without a site API key or app backend. Full-screen episode playback calls ReAnime's `/api/flix/` endpoint. Preserve the manual browser handoff as the last playback setting.
- The app has no sign-in or account shortcut. Keep the Library local and open the general ReAnime website in the external TV browser.
- Do not include private TV addresses, credentials, cookies, or tokens in tracked files or reports.
- GitHub pull and push operations occur only on an explicit user request.
- Preserve files returned from the app or TV in `inbox/`, then record source and triage in `HANDOFF.md`.
- Keep confirmed defects in `BUGS.md` and remaining work in `TASKS.md`.
