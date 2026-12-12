# Design

## Context

See `proposal.md` and `docs/adr/0001-layered-architecture.md`. The repository currently has only the Vite shell, project constraints, and tooling. This change builds the first real layers: domain model, ports, lyrics parsing, Jyutping adapter, IndexedDB adapter, and application use cases. UI and audio adapters are separate changes.

## Goals / Non-Goals

**Goals:**

- Pure, browser-free `domain` and `application` code that can be unit tested with fakes.
- A stable port set so later UI, recorder, player, and pitch analyzer can be added without changing core behavior.
- A versioned IndexedDB schema that already reserves analysis and metadata stores.
- A reusable `to-jyutping` adapter with word-level context and explicit failure behavior.

**Non-Goals:**

- React pages/components, recording, playback, LRC, or pitch analysis.
- Whole-song recording UI; only the storage/model shape is reserved.
- End-to-end tests or browser automation.

## Decisions

### Ports and dependency inversion

Define ports in `src/domain/ports`: `SongRepository`, `PronunciationDictionary`, `AudioRecorder`, `AudioPlayback`, `PitchAnalyzer`, `IdGenerator`, `Clock`. Application use cases are factories receiving these ports; the composition root (`src/app/createServices.ts`) is the only place that constructs concrete adapters.

Alternatives considered: importing `idb`/`to-jyutping` directly in use cases (faster but untestable and not portable); a DI container library (unnecessary for this size).

### Audio is represented as ArrayBuffer in the domain

`RecordedClip` carries encoded `bytes: ArrayBuffer`, MIME type, duration, sample rate, channel count. Playback/reconstruction of `Blob` and object URLs belongs to the audio adapter.

Why: keeps domain/application free of DOM types, avoids Blob-in-IDB quirks, and makes future pitch decoding straightforward. Alternative: persist Blob (simpler initially, but couples core to browser types).

### Jyutping adapter wraps to-jyutping

`ToJyutpingDictionary` dynamically imports `to-jyutping`, caches the promise, handles default/CJS interop, and maps its per-character output to domain readings. `domain/jyutping/annotate.ts` is pure: it splits multi-syllable readings and extracts tone digits.

Why: `to-jyutping` already provides a compact word-level trie and is far smaller than a first-party JSON dictionary. Alternative: build a rime-cantonese dictionary pipeline (larger, slower to ship, more license/segmentation work).

### IndexedDB schema version 1

Stores: `songs`, `recordings`, `analyses` (empty in v1), `meta`. Recordings store `ArrayBuffer` + MIME plus metadata; scope is `line` or `full`. Indices: `by-song`, `by-line`, `by-song-scope`, `by-line-kind`, `by-created`. The adapter maps the domain's discriminated union to flat `scopeKind`/`lineId` fields for indexing.

Why: avoids a later migration just to add analysis storage; flat index fields work reliably with IndexedDB key paths. Alternative: add stores later with a version bump (acceptable but unnecessary churn).

### Use-case factories and fakes

Each use case is a factory (`createCreateSong({ repo, ids, clock })`). Tests use `InMemorySongRepository`, `FakeDictionary`, `FakeRecorder`, and `FakePlayer`. All application behavior is tested without jsdom or IndexedDB.

Why: keeps business rules deterministic and fast to test. Alternative: test through React/IndexedDB (slower, less precise).

## Risks / Trade-offs

- **to-jyutping Vite interop** → dynamic import with `default ?? module` fallback; adjust alias/optimizeDeps if needed; verify chunk size.
- **Dictionary size** → lazy import and a 300 KB gzip budget; measure after build.
- **IndexedDB quota/private mode** → typed `StorageError`, no silent partial success.
- **Schema drift** → version bump + migration tests + ADR for any store/index change.
- **Reading accuracy** → lexical readings only; document tone-sandhi omission; per-line overrides are reserved but not exposed in v1.

## Migration Plan

v1 creates the database from scratch at version 1. There is no prior data. Future versions must implement `upgrade(db, oldVersion, newVersion)` migrations and tests before changing stores or indices. Rollback for v1 is deleting the local database (development only).

## Open Questions

None that affect the specs or task breakdown. Per-line pronunciation overrides and pitch analysis are deferred to later changes.
