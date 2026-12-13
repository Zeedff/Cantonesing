# Design

## Creation

`CreateSongInput.lyricsText` becomes optional. `createSong` requires a non-blank title; when lyrics are blank it persists `lyricsText: ''` and `lines: []`. The create dialog only shows the title. The sample action may still create the bundled sample lyrics through a hidden initial value.

## Manual lyrics

Add `updateSongLyrics({ songId, lyricsText })`:
- Parse non-empty plain text with the existing parser; reject empty submissions.
- Replace the song's `lines` and `lyricsText`; bump `updatedAt`.
- If a reference track with LRC exists, re-run LRC alignment against the new lines and persist new timings. Existing recordings are retained but may no longer match new line IDs; the editor warns when recordings exist.

A `LyricsDialog` is reachable from the workspace "更多" menu in both modes and from an empty-study-page call to action. Saving reloads the workspace view/cache.

## LRC import

When `song.lines.length === 0` and a valid LRC is supplied:
- Use `parseLrc` to get ordered text/timestamps.
- Create lyric lines from those texts with new IDs and persist the song first.
- Align the parsed LRC to the new lines, producing full timings and zero unmatched counts.
- Return `lyricsImported: true` so the page can tell the user and reload.

If the song already has lines, keep the current non-destructive alignment. Empty LRC text is still rejected; audio-only import remains valid.

## Storage

No schema change: Song already stores lyrics lines, and ReferenceTrack already stores LRC/timings.
