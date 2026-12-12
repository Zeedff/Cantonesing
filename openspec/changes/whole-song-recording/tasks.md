# Tasks

## 1. Application and persistence

- [x] 1.1 Add `saveFullRecording` with song validation, full scope, replacement, and tests.
- [x] 1.2 Wire `AppServices`/`createServices`/test fakes; add IDB full-scope round-trip and study-view non-counting tests.

## 2. Recorder and UI

- [x] 2.1 Generalize `useRecorder` to `full` / `line:<id>` targets with per-start max duration; update line recording without regression.
- [x] 2.2 Add `FullRecordingSection` with start/stop, timer/level, playback, re-record, delete, and 10-minute limit; wire SongPage shared-player coordination and confirmations.
- [x] 2.3 Add SongPage full-passage test (record → play → re-record → delete) and verify 61 tests.

## 3. Verification

- [ ] 3.1 Run `pnpm verify` and `pnpm check:spec`; browser-check a 5–10 second take, reload persistence, mutual exclusion with line recording/standard audio, and re-record/delete.
- [ ] 3.2 Update `docs/STATUS.md`/`docs/DEVELOPMENT_PLAN.md`, archive this change, and release v0.3.0.
