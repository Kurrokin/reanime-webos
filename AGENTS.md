# Repository guidance

- Keep docs aligned with the implementation and explicitly distinguish code behavior from emulator or TV verification.
- The public HTML catalog works without a site API key or app backend. Full-screen episode playback calls ReAnime's `/api/flix/` endpoint.
- Website fallback is controlled by Settings → Connection and is off by default. When disabled, hide website shortcuts and external browser fallback. Keep domain switching and GitHub actions available. The playback menu has no website button, even when fallback is enabled.
- Playback server selection appears directly on the bar when an alternate is available. A pointer click on the gear opens provider settings directly. Provider options vary by stream and require pointer input.
- The initial launch uses a black background and small red in-app spinner. Do not claim 1.0.6 checks passed without recorded evidence.
- Do not include private TV addresses, credentials, cookies, or tokens in tracked files or reports.
- GitHub pull and push operations occur only on an explicit user request.
- Preserve files returned from the app or TV in `inbox/`, then record source and triage in `HANDOFF.md`.
- Keep confirmed defects in `BUGS.md` and remaining work in `TASKS.md`.
