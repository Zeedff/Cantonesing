# Tasks

## 1. Application and persistence

- [x] 1.1 Add `saveFullRecording` with song validation, full scope, replacement, and tests.
- [x] 1.2 Wire `AppServices`/`createServices`/test fakes; add IDB full-scope round-trip and study-view non-counting tests.

## 2. Recorder and UI

- [x] 2.1 Generalize `useRecorder` to `full` / `line:<id>` targets with per-start max duration; update line recording without regression.
- [x] 2.2 Add a dedicated `FullRecordingPage` with sticky `FullRecordingBar`, all annotated lyrics, record/play/re-record/delete, 5-minute limit, leave confirmation, and the study-page `FullRecordingEntry` link.
- [x] 2.3 Add `FullRecordingPage` tests (record → play → re-record → delete) and a study-page entry navigation test; verify 61 tests.

## 3. Verification

- [ ] 3.1 Run `pnpm verify` and `pnpm check:spec`; browser-check a 5–10 second take, reload persistence, mutual exclusion with line recording/standard audio, and re-record/delete.
- [ ] 3.2 Update `docs/STATUS.md`/`docs/DEVELOPMENT_PLAN.md`, archive this change, and release v0.3.0.
