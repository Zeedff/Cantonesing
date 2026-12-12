# ADR 0002: Standard Pronunciation — Offline Syllables + Optional Azure

- Status: Accepted
- Date: 2026-12-12

## Context

CantoneSing users need a standard Cantonese reference for whole lines and individual characters. The target browser/OS has no reliable Cantonese Web Speech voice. A natural cloud TTS gives the best whole-line prosody but requires a network and an API key; a browser-only neural model with clear licensing and practical size was not available.

Two useful sources were verified:

- **jyutnet Cantonese syllable bank**: 5,358 native Hong Kong male recordings, named by Jyutping, Ogg Opus, CC BY 4.0, ~22.3 MB. It gives reading-specific, offline character audio, but a line is a sequence of syllables rather than natural connected speech.
- **Azure Speech `zh-HK` neural voices** (`HiuMaan`, `WanLung`, `HiuGaai`): natural whole-line speech via the MIT browser SDK, requiring a key/region and network.

## Decision

Use a hybrid, port-based design:

1. **Single characters always use jyutnet**, keyed by the syllable(s) already produced by `to-jyutping` for that line. This avoids polyphonic guessing and works offline.
2. **Lines prefer Azure natural speech when configured** (key, region, voice, `preferNaturalLine`), with automatic fallback to the jyutnet syllable sequence and a visible notice on failure.
3. Expose `PronunciationSource` and `SpeechSettingsStore` ports. Adapters are `JyutnetPronunciationSource`, `AzureSpeechPronunciationSource`, and `LocalStorageSpeechSettingsStore`. A future Google/Edge/offline adapter can be added without changing UI or application logic.
4. Default voice is `zh-HK-HiuMaanNeural`; the settings dialog can switch to `WanLungNeural` or `HiuGaaiNeural`.
5. Offer fixed standard-playback speeds centered on the user-confirmed 1.3× “适中” pace: 1.0/1.15/1.3/1.45/1.6. Trim leading/trailing silence from jyutnet syllables and use a ~15 ms gap to avoid a draggy line. User recordings always play at 1.0×.
6. Cache synthesized clips in memory only for now. No IndexedDB schema change; persistent caching can be added later with a migration and ADR.
7. Download the jyutnet bank with `pnpm setup:audio`; the 22 MB asset set is gitignored and attributed in `NOTICE.md`.

## Privacy and permissions

- With no Azure key, standard pronunciation is fully offline: neither lyrics nor recordings leave the browser.
- With Azure configured, **line text** is sent to Microsoft Azure for synthesis. User recordings are never uploaded.
- The Azure key is stored only in this browser's localStorage, shown masked, and can be cleared. There is no backend token service; the key is readable by scripts on this origin.
- The settings dialog states these boundaries before the user opts in.

## Consequences

- The app gains an offline baseline that works on the current Linux/Firefox target without keys or a local service.
- Natural line quality requires Azure configuration and network; the fallback is clear and labeled.
- Safari/iOS before 18.4 may not decode Ogg Opus; an AAC/MP3 fallback or a different syllable source is needed before mobile release.
- Character buttons add dense interactive targets; roving tabindex and a later “capsule strip” option are the escape hatches if 320px use is too dense.

## Alternatives considered

- **Browser Web Speech only**: rejected; no reliable Cantonese voice on the target and no dependable phoneme control.
- **Unofficial Edge TTS**: rejected; unofficial service, token churn, browser restrictions, and license/ToS risk.
- **Offline neural TTS**: rejected for now; no license-clear, small, browser-ready Cantonese model was verified.
- **Azure-only**: rejected; loses the exact per-character reading and makes the default path depend on a key/network.
