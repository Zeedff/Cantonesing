# Design

## Context

`RecordingScope` already includes `{ kind: 'full' }`; IndexedDB stores/indexes and `replaceRecording` are scope-agnostic, and progress counts already filter to line scope. No schema change is required. The existing `AudioRecorder`/`AudioPlayback` adapters are reusable.

## Goals / Non-Goals

**Goals:** one local full take per song; simple start/stop, playback, replace, delete; 5-minute limit; one recorder/player.

**Non-Goals:** LRC/timing, line alignment, original-song audio, multiple full takes, pitch analysis.

## Decisions

- **Use case:** add `saveFullRecording` mirroring `saveLineRecording` but validating only the song and constructing `scope:{kind:'full'}`; call `repo.replaceRecording`.
- **Recorder:** generalize `useRecorder` to a target id (`'full'` or `line:<id>`) and a per-start `maxDurationMs`; keep one hook instance so the single-active guarantee remains.
- **UI:** add a dedicated `FullRecordingPage` route and a `FullRecordingEntry` card on the study page above the lyrics. The page has sticky `FullRecordingBar` controls, static annotated lyrics, and its own save/replace/delete confirmations. Line recording remains on the study page.
- **Progress:** unchanged filters continue to exclude full recordings.
- **No schema migration/ADR:** the data shape already supports full scope.

## Risks / Trade-offs

- A 5-minute Opus take is roughly 0.8–1 MB; acceptable for one take.
- No timeline means the full take cannot be navigated by lyric line; this is explicit in the UI copy.
- Re-record replaces the previous take; history is a future feature.
