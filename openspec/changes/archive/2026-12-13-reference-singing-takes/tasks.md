# Tasks

## 1. Domain + storage v3 (M1)

- [x] 1.1 Add `ReferenceSync`, `reference-full` scope, optional sync in `Recording`, and `saveReferenceFullRecording`.
- [x] 1.2 Bump IndexedDB to v3, preserve sync in storage, add v2→v3 migration test, and write ADR 0004.
- [x] 1.3 Add application/storage tests for full take replacement, shared line sync, and unchanged full-recording filters.

## 2. Layered playback (M2)

- [x] 2.1 Add `LayeredPlayback` port and `HtmlLayeredPlayback` with two audio elements, seek, volume/mute, progress, and cleanup.
- [x] 2.2 Add `FakeLayeredPlayback` and adapter tests for sync, seek, mute, and end.
- [x] 2.3 Add `useLayeredPlayback` hook and tests.

## 3. Recording sync (M3)

- [x] 3.1 Make `useRecorder.start` report success; add `playAt`/live current time to reference playback.
- [x] 3.2 Implement anchor/pre-roll/lead-in calculation for full and per-line takes; save with sync and stop/cancel on all paths.
- [x] 3.3 Make study-page line playback skip `vocalSkipMs` and show effective duration.

## 4. UI (M4)

- [x] 4.1 Add `ReferenceTakeBar` for full take record/playback, line take playback, progress, volume, and mute.
- [x] 4.2 Add per-line original-segment, line-take playback, and record/re-record actions; update active-line timing.
- [x] 4.3 Add headphone/replacement warnings, recording leave confirmation, and 320/375 styles.
- [x] 4.4 Add page tests for full recording, line recording sharing, original segment, mute/volume, no-LRC, and replacement.
- [x] 4.5 Add per-line standard pronunciation on the reference page with a dedicated playback adapter; stop it when original/take/recording starts and test without a reference track.
- [x] 4.6 Retire the standalone full-recording entry, route, page/components, and export UI; keep legacy `scope=full` data; update tests/specs.
- [x] 4.7 Add the per-song clear-all-recordings action with atomic storage deletion, confirmation, tests, and disabled state; move the standard-line button before the lyrics on the same row.
- [x] 4.8 Move the clear action to the top of both study and follow-along pages and cover the reference-page clear flow.
- [x] 4.9 Put the record/re-record/stop control first in each line's action row.

## 5. Close-out (M5)

- [x] 5.1 Run `pnpm verify` and `pnpm check:spec`.
- [x] 5.2 User browser acceptance; update docs, archive this change, release v0.5.0.
