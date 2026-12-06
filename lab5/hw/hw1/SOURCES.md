# Data provenance

Reviewed 2026-12-06.

| Item | Source | What it supports / limits |
| --- | --- | --- |
| Case context | [Dan Tri, 2026-09-23](https://dantri.com.vn/the-thao/phan-ung-cua-game-thu-himass-va-tanvuu-sau-khi-bi-khoa-tai-khoan-vinh-vien-20260923180745560.htm) | Reports that KRAFTON announced lifetime account/official tournament bans on September 23, 2026. Secondary reporting, not an independently authenticated ban log. No conclusions about fairness or guilt. |
| Local MP4 | Generated in this repository using `scripts/generate-media.ps1`; [FFmpeg testsrc2 documentation](https://ffmpeg.org/ffmpeg-filters.html#testsrc2) | Entirely synthetic test signal. H.264, 540×960, 6 s, 360 frames, average/rate 60/1 verified using ffprobe. No third-party gameplay, handcam, voice or music. Encoding at 60fps does not prove device playback performance. |
| Telemetry | `public/fixtures/reels.json`, authored for this demo | Fixed synthetic values selected to demonstrate three badge states. Not extracted from video. Source fps and HUD fixture fps are separate concepts. No real regional telemetry measurements exist here. |
| Player/stage mappings | Same fixture | Himass/TanVuu are requested filter labels. Group stage/Finals are demo stage choices; these clips have no real player or tournament association. |
| Zone baselines | `src/lib/telemetry.js` | Demo Asia baseline 12°, Demo Europe baseline 13.5°. Subtraction shows a signed delta; no statistical or causal claim. |

To substitute real media: obtain permitted handcam files, independently inspect original frame rate and measurement method, retain provenance, then return the documented API shape. Never relabel these fixtures as verified evidence.

Committed MP4 SHA-256: `c8beb355046194458998d52f878e39e3efa3afece722498d570eff82a947c01a`. Generated with FFmpeg 9.0.1; different encoder versions may yield different hashes even with the same frame rate and visual signal.
