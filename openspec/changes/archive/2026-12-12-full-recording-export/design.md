# Design

## Context

The recording is stored as `ArrayBuffer` + real MIME type, so exporting the original file requires no transcoding. The UI is not allowed to use browser download APIs directly.

## Decisions

- Add `FileSaver` port returning no value; `BrowserFileSaver` creates a Blob/object URL and clicks a temporary anchor.
- Add `exportFullRecording(songTitle, recording)` application use case: builds a safe filename, picks the extension from MIME (webm/ogg/m4a/mp3/wav), and hands bytes/MIME to the saver.
- Add an export button to `FullRecordingBar` when a take exists. No export entry elsewhere.
- No import, bulk backup, or line recording export.

## Risks

- Older iOS may not play WebM/Opus; exported file is still the original, and a compatibility export can be added later.
- Object URL is revoked after a short delay to let the download start.
