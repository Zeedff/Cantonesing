# Tasks

## 1. M1 — Domain model, ports, and parsing

- [ ] 1.1 Add `src/domain/model/{song,audio,jyutping,errors}.ts` and verify `pnpm typecheck` passes with the domain types exported from `src/domain/index.ts`.
- [ ] 1.2 Add the port interfaces (`SongRepository`, `PronunciationDictionary`, `AudioRecorder`, `AudioPlayback`, `PitchAnalyzer`, `IdGenerator`, `Clock`) and verify `pnpm check:arch` reports domain has no outside imports.
- [ ] 1.3 Implement `parseLyrics` with CRLF normalization, trimming, blank-line removal, stable IDs/indexes, and verify unit tests cover CRLF, empty input, blank stanzas, and mixed content.
- [ ] 1.4 Implement pure `annotateLine` (tone splitting and extraction) with a mock reading source, and verify unit tests cover punctuation, multi-syllable readings, and unknown characters.

## 2. M2 — Jyutping adapter and study view

- [ ] 2.1 Implement `ToJyutpingDictionary` with cached dynamic import and default/CJS interop, and verify integration tests resolve 銀行→`ngan4 hong4`, 行走→`hang4 zau2`, 長大/長短, 音樂/快樂, 重新/重量, 愛好/睡覺.
- [ ] 2.2 Implement `getStudyView` with a `FakeDictionary`, returning annotated lines, recordings, and progress; verify application tests cover a normal song and an unknown song ID.
- [ ] 2.3 Handle dictionary-load failure and unknown characters explicitly, and verify tests prove a failed import can be retried and a missing character does not throw.
- [ ] 2.4 Run `pnpm build` and verify the lazy Jyutping chunk is at most 300 KB gzip; record the measured size in `docs/STATUS.md`.

## 3. M3 — IndexedDB repository and song/recording use cases

- [ ] 3.1 Implement the v1 IndexedDB schema (`songs`, `recordings`, `analyses`, `meta` + indices) with a schema-version meta record, and verify a fake-indexeddb test opens all stores.
- [ ] 3.2 Implement song CRUD, recording `ArrayBuffer` + MIME round-trip, atomic replace, and cascade delete; verify fake-indexeddb tests cover reload persistence, replacement removing old analyses, and song deletion cascading.
- [ ] 3.3 Add `CryptoIdGenerator` and `SystemClock` adapters plus `InMemorySongRepository`; verify application tests use fakes without jsdom/IndexedDB.
- [ ] 3.4 Implement `createSong`, `deleteSong`, `listSongSummaries`, `saveLineRecording`, and `deleteRecording`; verify application tests cover validation, summary counts, replacement, and deletion.
- [ ] 3.5 Verify `pnpm verify` passes (typecheck, lint, tests, architecture, build) and update `docs/STATUS.md` + the execution table.

## Workflow follow-up

- Archive this change with `/openspec-archive-change` (or `openspec archive v1-foundation`) after implementation and verification.
- Confirm `openspec/specs/` now contains the four capabilities and that `openspec validate --strict` passes.
