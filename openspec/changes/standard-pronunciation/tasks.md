# Tasks

## 1. Offline assets and syllable source

- [x] 1.1 Add `scripts/fetch-jyutnet.mjs`, `pnpm setup:audio`, gitignore the downloaded bank, and add CC BY 4.0 attribution.
- [x] 1.2 Implement `JyutnetPronunciationSource` with silence trimming and WAV concatenation, typed missing-syllable/network errors; verify with `JyutnetPronunciationSource.test.ts` and `wav.test.ts`.

## 2. Ports, settings, and application service

- [x] 2.1 Add `PronunciationTarget`, `PronunciationResult`, `SpeechSettings`, `PronunciationSource`, and `SpeechSettingsStore`; export from the domain.
- [x] 2.2 Add `LocalStorageSpeechSettingsStore` and `createPronunciationService` with Azure preference, offline fallback, in-memory cache, and dedupe; verify with `getPronunciation.test.ts` and the storage test.

## 3. Playback coordination and UI

- [x] 3.1 Generalize `usePlayback` to `toggle(key, clip, playbackRate?)` / `activeKey`; update user recording playback and add `usePronunciation` with loading/error/fallback notice.
- [x] 3.2 Add line-level speaker, per-character buttons with roving tabindex/accessible names, active/loading states, and shared-player conflict handling; verify `SongPage.test.tsx` line/char targets and recording flow.

## 4. Azure natural line and settings

- [x] 4.1 Add `microsoft-cognitiveservices-speech-sdk` (MIT) and `AzureSpeechPronunciationSource` with lazy import, default `zh-HK-HiuMaanNeural`, MP3 output, and typed errors; verify with the adapter test using an injected fake SDK.
- [x] 4.2 Add the pronunciation settings dialog (key, region, voice, prefer-natural-line, clear key) and wire it to local settings + cache invalidation.
- [x] 4.3 Run `pnpm verify` and `pnpm check:spec`; confirm 55 tests pass and the Azure SDK stays in a lazy chunk.
- [x] 4.4 Add fixed standard-playback speed settings (1.0/1.15/1.3/1.45/1.6, default 1.3×) with user recordings unaffected; verify the settings test and `usePlayback` rate wiring.

- [x] 4.5 Clarify voice availability (Azure only, lines only), disable the voice selector without a key, add “保存并试听”, and stop playback when settings change.

## 5. Browser verification

- [ ] 5.1 Run `pnpm setup:audio` and open the app: verify single-character readings (`要` → `jiu3`, `會` by context), offline line playback, punctuation/no-audio behavior, and shared-player coordination with recording.
- [ ] 5.2 Provide an Azure key/region, verify HiuMaan natural line playback, switch to WanLung, clear the key and confirm offline fallback; then update `docs/STATUS.md`/`docs/POLISH.md` and archive this change.

## Workflow follow-up

- If the character tap targets are too dense at 320px, iterate within this change or add the deferred “single-character capsule strip” mode before archiving.
