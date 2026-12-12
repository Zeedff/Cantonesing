# Design

## Context

The domain, application use cases, Jyutping adapter, and IndexedDB repository are already in place (see archived `v1-foundation`). This change records the UI and audio layer that composes them. The app is a local browser app; no backend or network is involved at runtime.

## Goals / Non-Goals

**Goals:**

- A calm, record-sleeve-inspired library and study experience that works at 320px width.
- Accessible ruby rendering: visual annotations are hidden from screen readers and replaced by a readable text alternative.
- A single recorder and single player, with explicit error messages and no silent failures.
- Audio kept as `ArrayBuffer` + MIME in IndexedDB; `Blob`/object URLs exist only in the playback adapter.

**Non-Goals:**

- Whole-song recording, pitch analysis, LRC timing, mobile packaging, or sharing.
- A component library or design system package.

## Decisions

### Composition and UI boundaries

`src/app/createServices.ts` constructs `IdbSongRepository`, `ToJyutpingDictionary`, `WebMediaRecorder`, and `HtmlAudioPlayback`, then wires the use cases into `AppServices`. UI reaches them through `ServicesProvider`/`useServices`; it never constructs adapters.

Alternative: instantiate adapters inside pages (fewer files, but breaks tests and portability).

### Ruby rendering

Each Han code point becomes `<ruby>` with `<rt>` and an `<rp>` fallback. The tone digit is a colored span inside `<rt>`; the romanization stays muted. A visually hidden text alternative such as `原句（粤拼：...）` is the only content exposed to assistive technology.

Alternative: absolute-positioned annotations (fragile on wrap) or a rich-text ruby editor (too heavy).

### Recorder lifecycle

`WebMediaRecorder` checks secure context, selects a supported MIME type at runtime, collects chunks, and assembles the Blob only on stop. Duration comes from `performance.now()` because WebM metadata may report `Infinity`. The audio context/analyser for the level meter is best-effort and always closed. `useRecorder` owns the single active line, maps errors to Chinese messages, and exposes manual stop plus an auto-stop callback.

Alternative: AudioWorklet/PCM (better for future pitch analysis but heavier for v1).

### Playback lifecycle

`HtmlAudioPlayback` reconstructs a Blob from bytes + MIME, creates one object URL, and revokes it on stop, end, or replacement. `usePlayback` tracks the active recording id and stops playback when recording starts.

### State and routing

HashRouter keeps the app static-hostable and Capacitor-friendly. Pages use local state plus explicit reload keys; no global state library. Dialogs use native `<dialog>` with a fallback for test environments.

## Risks / Trade-offs

- **Microphone passthrough in the VM** → verify in a real browser; fall back to a host browser through an SSH tunnel.
- **WebM duration metadata** → always use the recorder timer.
- **Safari codec differences** → store the actual MIME type; never assume WebM.
- **60fps level updates** → the adapter may throttle if profiling shows jank; the UI only needs a rough meter.
- **Retroactive specs** → these specs were written alongside M4–M6 in one continuous session; future changes must propose first.
