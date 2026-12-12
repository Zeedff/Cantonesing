# ADR 0003: Local Reference Track — Separate Store, Best-Effort LRC, Shared Player

- Status: Accepted
- Date: 2026-12-12

## Context

Users want to follow their own legally obtained original song or backing track. The app must not distribute, download, stream, or bundle copyrighted audio or lyrics, and it must not upload the user's files. Reference audio can be 10–100 MB, while the study page must stay lightweight. LRC files vary in timestamp precision, offsets, translation lines, repeated choruses, and punctuation, so alignment cannot be exact.

The existing `AudioPlayback` port only supported fire-and-forget `play(clip)` / `stop()`; there was no pause, seek, current time, duration, or progress. The database was at version 1 with an upgrade function that unconditionally created all stores, which would fail for existing users once a new store was added.

## Decision

1. **One `ReferenceTrack` per song, keyed by `songId`.** It stores encoded audio bytes, actual MIME, file name, optional raw LRC text, aligned `LineTiming[]`, unmatched count, and timestamps. It is not a `Recording`: it is not a user take and must not appear in recording progress or export.
2. **IndexedDB version 2.** Add a `referenceTracks` store with keyPath `songId` and no index. Guard every upgrade step with `if (oldVersion < N)`; deleting a song removes the reference track in the same transaction as recordings and analyses.
3. **Study page only receives `hasReferenceTrack: boolean`.** It never loads the bytes; the dedicated page loads the track.
4. **LRC parse/align is pure domain logic.** Parser supports `[mm:ss]`, `.xx`/`.xxx`, multiple tags, BOM/CRLF, `offset` (positive shifts earlier), enhanced word tags, and metadata. Alignment normalizes text (NFKC, whitespace/punctuation removal, lowercase), consumes duplicate lyric lines in order, and falls back to ordinal alignment only when no text matches and line counts are equal. The original lyrics are never modified; unmatched LRC lines simply do not highlight.
5. **Extend the single shared `AudioPlayback` port** with `load`, `pause/resume/seek/getCurrentTimeMs/getDurationMs/subscribeProgress` and an optional `startAtMs`. The reference page preloads metadata once so the slider and click-to-seek work before the first play. Do not add a second player. `HtmlAudioPlayback` keeps the object URL while paused and releases it on stop/end. Leaving the reference page stops playback.
6. **File access goes through a `LocalFilePicker` port.** `BrowserFilePicker` creates a hidden file input and reads `ArrayBuffer`/text; limits are 100 MB audio and 2 MB LRC. No URL, HLS/DASH, DRM, or online import path exists.
7. **Dedicated `/songs/:songId/reference` page.** It shows the full lyrics, a sticky sleeve-style player, a seek slider, active-line highlighting, click-to-seek, optional auto-scroll, replace/update, and confirmed removal. Auto-scroll does not fight manual scrolling and respects reduced motion.

## Privacy and copyright boundary

- Audio and LRC never leave the device; they are stored only in IndexedDB.
- The app does not provide or fetch media, does not bypass DRM, and bundles no copyrighted song or lyric content.
- The import UI states that users must have rights to the files and that the app neither distributes nor uploads them.
- Azure pronunciation remains independent: only line text may be sent when the user configures a key.

## Consequences

- Existing v1 data survives the v2 migration; a regression test opens a v1 database and verifies its songs.
- Reference audio is excluded from study-page payloads and from recording counts.
- LRC mismatches degrade to “audio plays, some lines do not highlight,” with a visible count, rather than blocking import or rewriting lyrics.
- Unsupported audio codecs fail with an actionable browser-format message; no transcoding is attempted.
- A 100 MB reference file may hit browser quota; the storage error is surfaced, and only one reference track is kept per song.
- Mobile packaging later only needs a new `LocalFilePicker` and audio adapter; domain/application remain browser-free.
