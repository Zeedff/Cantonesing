# Tasks

## 1. Domain + LRC (M1)

- [x] 1.1 Add `ReferenceTrack`/`LineTiming`, `parseLrc`, `alignLrcToLyricLines`, and `activeLineIdAt` with unit tests.
- [x] 1.2 Verify domain tests cover offset, multiple timestamps, BOM/CRLF, duplicates, unmatched lines, and boundaries.

## 2. Storage v2 + use cases (M2)

- [x] 2.1 Guard the IndexedDB upgrade by `oldVersion`, add `referenceTracks`, cascade deletes, and repository methods.
- [x] 2.2 Add `import/get/deleteReferenceTrack` use cases, `StudyView.hasReferenceTrack`, fakes, and tests.
- [x] 2.3 Add the v1→v2 migration test and ADR 0003.

## 3. Playback + local file picker (M3)

- [x] 3.1 Extend `AudioPlayback`, `HtmlAudioPlayback`, and `FakePlayer` with pause/resume/seek/time/progress.
- [x] 3.2 Add `useReferencePlayback`, `LocalFilePicker`, `BrowserFilePicker`, and `FakeFilePicker`.
- [x] 3.3 Verify adapter/hook tests and `pnpm check:arch`.

## 4. UI (M4)

- [x] 4.1 Add the “跟原曲” entry to the study page and route `/songs/:songId/reference`.
- [x] 4.2 Build the import panel, sticky player, seek slider, active-line highlight, click-to-seek, replace/remove, and copyright copy.
- [x] 4.3 Add page tests for audio-only, audio+LRC, unmatched LRC, playback, seek, and removal.
- [ ] 4.4 Verify 320/375px and desktop layout in the real browser.

## 5. Close-out (M5)

- [ ] 5.1 Run `pnpm verify` and `pnpm check:spec`.
- [ ] 5.2 Update STATUS/DEVELOPMENT_PLAN/CHANGELOG/README; archive this change and release v0.4.0.
