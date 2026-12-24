# Changelog

All notable changes to CantoneSing are recorded here. The format follows Keep a Changelog; versions use semantic versioning.

## [Unreleased]

- Tightened wrapped lines and the space above 标准 and 录音 on mobile 逐句跟读.

- Reduced mobile study lyric and Jyutping sizes to fit more characters per row and balance longer lines.

- 逐句跟读 gives Jyutping more space, groups listening and recording below each line, and shortens the microphone notice. Both practice modes use a more compact mobile header.

- Added a live phone preview (`pnpm dev:mobile`) with layout warnings. Fixed Android system bar spacing, narrow library and create-dialog layouts, and practice header alignment.

## [0.8.0] - 2026-12-13

### Added

- Signed Android release builds (`versionCode` 3), `pnpm mobile:apk:release` / `pnpm mobile:aab`, and CI that publishes APK + web zip + `SHA256SUMS.txt` on a version tag.
- CantoneSing launcher icon and splash (record sleeve on warm paper), replacing the Capacitor defaults.
- GitHub Actions for verification and GitHub Pages download page.
- Public privacy policy, contributing/security guides, issue templates, and distribution/releasing documentation.
- App version plus source and privacy links in the 歌曲库 footer.

### Changed

- Version is now 0.8.0 across the web app and Android; `pnpm verify` fails if `package.json` and `versionName` drift.

### Notes

- No product behavior changes. Android 7.0+; the APK remains about 24 MB because the CC BY 4.0 jyutnet syllable bank is bundled.
- The first public signed build cannot be installed over a debug build; uninstall the debug app first (this deletes its local data).

## [0.7.0] - 2026-12-13

### Added

- Title-only song creation, manual lyrics entry/editing in the workspace, and automatic lyrics generation from an LRC imported into an empty song.
- Scaffold a Capacitor 8 Android shell with microphone permissions, hardware-back handling, mobile build scripts, and a device verification guide. A debug APK builds with the local JDK 21/Android SDK toolchain; device verification is still pending.

## [0.6.0] - 2026-12-13

### Changed

- Keep the original reference track playing when switching to 逐句跟读, with a compact background player and a dedicated playback lane.
- Cache the current song's `StudyView` and reference track across mode switches; returning to a mode reuses loaded data instead of reading IndexedDB/dictionary again.

## [0.5.3] - 2026-12-13

### Added

- Per-character standard Jyutping playback in 原曲跟唱; the line timestamp remains the seek control, and the whole-line standard button now sits before the lyrics like 逐句跟读.

### Fixed

- Keep the workspace header stable when switching modes: title, progress, recording count, tabs, and menu render from navigation state during loading; direct loads use skeletons instead of wrong fallback titles.
- Put the mode tabs at the same position in both modes by ordering the header as title row → tabs → study-only progress.
- Split the 原曲跟唱 bottom dock into a playback-status column and a recording-control column on desktop.

## [0.5.2] - 2026-12-13

### Changed

- Polish the library into a compact songbook and the lyrics into continuous paper sheets; song titles use a serif display face, per-line card chrome is removed, and hover styles are gated to hover-capable devices.
- Slim the song-workspace sticky header, move 原曲跟唱 playback/take controls into a bottom dock, add a shared more menu for pronunciation settings and clearing recordings, and lock mode tabs while recording.
- Add mobile viewport/theme-color/touch basics and larger range/error hit areas.
- Align the 逐句跟读 and 原曲跟唱 song-title sizes and move the recorded-line count to the right of the progress bar.

## [0.5.1] - 2026-12-13

### Changed

- Rename the study page to “逐句跟读” and the local-reference page to “原曲跟唱”; update entries, back links, copy, and tests.
- Reduce each song card to one “进入练习” entry and add a shared song-workspace header with `逐句跟读 | 原曲跟唱` tabs.
- Move the per-song clear-recordings action to the top of both practice pages; keep the song, lyrics, reference track, and LRC on clear.
- Move the standard-line control before the lyrics, lead the action row with record, and align the action group with the standard button.

## [0.5.0] - 2026-12-13

### Added

- Per-line standard reading on the 原曲跟唱 page, independent of the original/take timeline.
- Clear-all-recordings action at the top of the 逐句跟读 and 原曲跟唱 pages, with confirmation; song, lyrics, and reference audio are preserved.
- Record a full take or re-record any timed lyric line while the local reference plays; line takes are shared with the 逐句跟读 page.
- Two-layer replay: voice plus backing on one timeline, backing volume 0–100% and mute, voice-only playback when muted, seek and progress.
- Per-line original segment playback and per-line sing-along playback.
- Reference sync metadata (backing anchor, vocal lead-in skip, reference version) with IndexedDB v3; takes warn after the reference or timeline changes.
- Headphone guidance and local-only recording disclosure.

### Removed

- Retired the standalone full-recording page, study-page entry, `/full-recording` route, and its export UI. Existing `scope=full` recordings remain in IndexedDB but are no longer shown; use the follow-along page's full take for new whole-passage recordings.

### Fixed

- First take playback no longer fails with “播放已取消” because initial media loading events are not treated as cancellation.

## [0.4.0] - 2026-12-12

### Added

- Local reference track per song: choose an original/backing audio file from this device, optionally add an LRC timeline, and open a dedicated “跟原曲” page. Audio and LRC stay in IndexedDB and are never uploaded; no URL, streaming, DRM, or bundled songs.
- Best-effort LRC parsing and alignment: standard timestamps, fractions, multiple tags, BOM/CRLF, `offset`, enhanced word tags, duplicate-line consumption, ordinal fallback, and unmatched-line reporting without changing the lyrics.
- Sticky sleeve-style player with play/pause, seek, current time/duration, replace/update, confirmed removal, active-line highlight, click-to-seek, and auto-scroll that yields to manual scrolling and reduced motion.
- IndexedDB v2 migration with a guarded upgrade, `referenceTracks` store, and cascade deletion; `LocalFilePicker` port/adapter with 100 MB audio and 2 MB LRC limits.
- Shared playback port now supports pause, resume, seek, current time, duration, and progress subscriptions.

### Changed

- Study page “跟原曲” entry shows whether a local reference track is imported without loading its audio bytes.

## [0.3.1] - 2026-12-12

### Added

- Export the current song's full-passage recording in its original format (usually WebM/Opus, or the actual recorded MIME), with no per-line or bulk export.

## [0.3.0] - 2026-12-12

### Added

- Dedicated full-passage recording page with all lyrics visible and sticky controls: record, play, re-record, delete, and original-format export; capped at 5 minutes.
- Full-passage entry card above the study-page lyrics.

## [0.2.0] - 2026-12-12

### Added

- Standard Cantonese reference playback: offline jyutnet syllable audio per character, silence-trimmed line playback, optional Azure natural line speech with HiuMaan/WanLung/HiuGaai voices, local pronunciation settings, and 1.0×–1.6× fixed speed control centered on a 1.3× “适中” default.

## [0.1.0] - 2026-12-12

### Added

- Song library with plain-text lyric import, sample lyrics, per-song progress, and confirmed deletion.
- Per-character Jyutping via `to-jyutping`, tone numbers, tone-colored digits, six-tone legend, and unknown-character handling.
- Per-line recording, playback, re-record, and delete, with 60-second auto-stop, input-level meter, permission/error guidance, and single-recorder/single-player coordination.
- Local persistence in IndexedDB: songs, line/full recording model, analysis/meta stores reserved, atomic replacement, and cascade deletion.
- Hexagonal architecture (`domain` → `application` → `adapters` → `ui` → `app`) enforced by dependency-cruiser and ESLint.
- Responsive library/study UI, dark mode, keyboard focus, reduced-motion support, and screen-reader text alternatives for ruby.
- Project memory and workflow: `AGENTS.md`, `CLAUDE.md`, ADRs, OpenSpec specs/changes, `SessionStart` hook, and Git hooks.

### Known limitations

- Whole-song recording, LRC/timing, reference audio, and pitch comparison are planned for later versions.
- Jyutping is lexical (dictionary tone); tone sandhi is not applied.
- Browser/microphone support is verified on the development Firefox/VM setup; Safari/iOS behavior still needs testing.
- No data export/import yet; clearing site data deletes songs and recordings.
