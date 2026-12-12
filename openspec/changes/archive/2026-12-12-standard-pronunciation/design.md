# Design

## Context

See `proposal.md`. The app already has contextual Jyutping (`AnnotatedChar.syllables`), a single `AudioPlayback` port, and a hexagonal adapter pattern. The target Firefox/Linux environment has no reliable Cantonese Web Speech voice, and runtime cloud TTS conflicts with the previous no-network default.

## Goals / Non-Goals

**Goals:** exact per-character readings offline; natural whole-line speech when the user opts in; a source/voice abstraction; no persistence migration.

**Non-Goals:** full-song recording, pitch comparison, Azure key distribution/backend token service, persistent pronunciation cache, or a bundled natural TTS model.

## Decisions

- **jyutnet bank for characters.** 5,358 native Hong Kong male syllable clips named by Jyutping (CC BY 4.0, 22.3 MB). Character audio is keyed by the already-annotated syllable(s), so polyphonic characters get the context reading. Missing syllables are explicit errors.
- **Line playback is layered.** Default: trim leading/trailing silence from each syllable, concatenate with a ~15 ms gap into a WAV clip. If Azure is configured and natural lines are preferred: call Azure; on any failure, fall back to the local sequence and raise a notice.
- **Ports.** `PronunciationSource { id, synthesize(target) }` returns a `RecordedClip`; jyutnet and Azure are interchangeable adapters. `SpeechSettingsStore` abstracts local key/region/voice settings.
- **Application service.** `createPronunciationService` owns an in-memory cache and in-flight dedupe, keys by source/voice/target, and chooses Azure only for lines. `clearCache()` is called after settings changes.
- **Playback.** `usePlayback` is generalized to `toggle(key, clip, playbackRate?)` so user recordings and standard pronunciation share one `HtmlAudioPlayback`; standard audio uses the configured 1.0–1.6× rate (default 1.3× “适中”) while user recordings stay at 1.0×. Recording start calls `pronunciation.stop()`.
- **Assets.** `scripts/fetch-jyutnet.mjs` downloads a codeload tarball, extracts `sound/kt`, flattens the Opus files into `public/audio/jyutnet`, and verifies count. Assets are gitignored; `pnpm setup:audio` is a one-time setup. The attribution is in `NOTICE.md` and the About UI.
- **Azure.** Official browser SDK (MIT), lazy dynamic import, default `zh-HK-HiuMaanNeural`, MP3 24 kHz mono. Key/region/voice come from settings; no key is compiled into the bundle.

## Risks / Trade-offs

- **Segmented line prosody** → label it as offline syllable playback, offer Azure natural speech; do not fake intonation.
- **22.3 MB / 5,358 files** → lazy per-syllable fetch, not part of the JS bundle; setup script is gitignored.
- **Safari/iOS Ogg Opus** → currently verified for Firefox/Chromium; older iOS needs an AAC/MP3 fallback later.
- **Azure key in localStorage** → personal local app; masked input, clear action, explicit privacy notice; no backend token service.
- **Azure cost/terms** → F0 suitable for personal experimentation; bundled redistribution of generated audio would require S0. Line text is sent to Microsoft only when configured.
- **Polyphonic line TTS** → Azure may choose a context reading that differs from the displayed Jyutping; the UI notes standard pronunciation is the reference, while single-character audio follows the annotation.
- **Memory-only cache** → no IndexedDB v2 migration; reloading re-synthesizes Azure lines. A persistent cache can be added later with a schema/ADR.

## Migration Plan

No database changes. Implement adapters and UI, run `pnpm setup:audio`, then verify offline first and Azure with a user key. Rollback: remove the feature adapters/services; jyutnet files are local and gitignored.

## Open Questions

- Whether to transcode jyutnet Opus to AAC/MP3 for iOS <18.4 (deferred).
- Whether to add persistent pronunciation caching (deferred).
