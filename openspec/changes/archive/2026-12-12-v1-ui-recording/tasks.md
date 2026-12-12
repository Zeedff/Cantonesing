# Tasks

## 1. Library UI (M4)

- [x] 1.1 Add `createServices` composition root, `ServicesProvider`, `LibraryPage`, `SongCard`, create/delete dialogs, and empty state; verify `LibraryPage.test.tsx` creates a sample song and navigates.
- [x] 1.2 Add storage error banners, retry, dark-mode tokens, and keyboard-reachable controls; verify `pnpm lint` and the library test pass.

## 2. Study view (M5)

- [x] 2.1 Add `SongPage`, `JyutpingText`, `LyricLineCard`, `ToneLegend`, progress header, and whole-song placeholder; verify `SongPage.test.tsx` renders readings and progress.
- [x] 2.2 Add ruby tone-digit styling, unknown-character `?`, screen-reader text alternative, and 320px responsive rules; verify `JyutpingText.test.tsx` and a 320px layout check.

## 3. Recording and playback (M6)

- [x] 3.1 Add `WebMediaRecorder` with secure-context checks, runtime MIME selection, 60s auto-stop, level metering, cleanup, and typed errors; verify adapter/unit behavior and TypeScript.
- [x] 3.2 Add `HtmlAudioPlayback`, `useRecorder`, `usePlayback`, and record/play/re-record/delete controls; verify the SongPage test performs a record round trip with the fake recorder.
- [x] 3.3 Run `pnpm verify` (36 tests) and measure the lazy Jyutping chunk at 279.88 KB gzip; record in `docs/STATUS.md`.

## 4. Verification

- [x] 4.1 Drive the real app in a browser: create a song, verify ruby rendering and console cleanliness, record with a fake or real microphone, play back, reload, and confirm persistence.
- [x] 4.2 Update `docs/STATUS.md` and the execution table; archive this change.

## Workflow follow-up

- Archive with `/openspec-archive-change` after 4.1–4.2 are complete.
- Keep the main specs (`song-library-ui`, `lyrics-study-view`, `line-recording`) in sync for future UI changes.
