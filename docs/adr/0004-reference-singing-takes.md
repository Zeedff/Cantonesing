# ADR 0004: Reference Singing Takes and Two-Layer Playback

- Status: Accepted
- Date: 2026-12-12

## Context

Users want to sing along with their locally imported reference track: record their voice while the original plays, then hear either voice + original or voice alone. With LRC, they also want per-line original playback and per-line takes. Two constraints shape the design:

1. The app must not transcode or mix the copyrighted backing into the user's file; users must be able to mute the backing and hear the untouched vocal.
2. A line recording made on the reference page should not create a second, conflicting take beside the study page's line recording.

## Decision

### Data

- Extend `Recording` with optional `referenceSync: { startMs, vocalSkipMs, referenceTrackUpdatedAt }` and add `scope.kind = 'reference-full'`.
- Keep using the existing `recordings` store. A per-line reference take is a normal `line` recording with sync metadata; a full take is a single `reference-full` recording per song. Existing study/full/export filters remain untouched.
- Bump IndexedDB to **version 3**. The value shape changes but no store or index is added; the guarded upgrade only advances the stored schema version. A v2→v3 migration test verifies reference tracks and recordings survive. Ordinary recordings omit sync metadata.

### Recording and alignment

- Start the microphone first; after it reports recording, start the reference at `startMs - 1.5s` as a pre-roll.
- Measure the wall-clock gap between recorder start and reference playback start, add the pre-roll lead, and store it as `vocalSkipMs`. The raw microphone file is never re-encoded or trimmed.
- On playback, the vocal starts at `vocalSkipMs` and the backing at `startMs`; the study page also skips `vocalSkipMs` for a shared line take.
- If browser autoplay policy blocks the reference, cancel the take and show an error instead of saving a misaligned clip.
- A changed reference track/timeline is not destructively handled: takes remain and the page warns that they may be out of sync.

### Playback

- Add a separate `LayeredPlayback` port rather than overloading the single-track `AudioPlayback` with backing-specific concepts.
- `HtmlLayeredPlayback` uses two `HTMLAudioElement`s and object URLs. Both start near-simultaneously; progress is based on the vocal. Muting the backing sets its volume to 0 while it keeps playing, so unmuting stays aligned.
- Backing volume is adjustable 0–100% (default 70%); raising volume from zero unmutes.
- UI coordinates the single active source: original playback, line-segment playback, layered take playback, and recording stop each other.

## Standard pronunciation on the reference page

The page also needs standard Jyutping reading per line. It uses a dedicated `AudioPlayback` adapter for pronunciation clips instead of reusing the original or layered adapter: standard clips have their own short timeline and must not overwrite the original playhead, active line, or take progress. The UI still enforces single-active audio: starting standard reading stops the original/take, and starting music/take/recording stops standard reading. Standard reading works even when no reference track or LRC exists.

## Privacy and copyright

- Reference audio, LRC, and user takes remain in IndexedDB and are never uploaded.
- The app does not bundle or fetch media and does not bypass DRM.
- Recording uses the microphone only. With speakers, the backing can bleed into the microphone; the UI recommends headphones and does not attempt echo cancellation or mix removal.

## Consequences

- Voice-only playback is lossless and instant because the vocal was never mixed with the backing.
- Two media elements may be a few milliseconds out of phase; this is acceptable for practice and avoids decoding large files into Web Audio buffers.
- Per-line takes share storage and behavior with the study page; re-recording in either place replaces the single line clip.
- Sync data is additive and backward-compatible for old recordings; no data rewrite is needed.
- Full-take export and pitch comparison remain out of scope for this change.
