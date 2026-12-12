# CantoneSing

A local-first web app for learning Cantonese songs: paste lyrics, read per-character Jyutping, and record/play back your pronunciation line by line.

> Status: v1 under construction. See [`docs/STATUS.md`](docs/STATUS.md) and [`docs/DEVELOPMENT_PLAN.md`](docs/DEVELOPMENT_PLAN.md).

## Features (v1)

- Paste plain-text lyrics, one line per lyric line.
- Per-character Jyutping with tone numbers and optional tone colors.
- Per-line recording, playback, re-record, and delete.
- Everything stays in your browser (IndexedDB); no account, no upload, no backend.
- Responsive layout prepared for future mobile packaging.

## Run locally

```bash
pnpm install
pnpm dev
```

Open <http://localhost:5173>.

```bash
pnpm verify   # typecheck + lint + test + architecture check + build
```

## Architecture

The codebase uses hexagonal layers: `domain` → `application` → `adapters` → `ui`, composed in `app`. Dependencies point inward and are enforced by dependency-cruiser and ESLint. See:

- [`AGENTS.md`](AGENTS.md) — project contract for humans and coding agents
- [`docs/adr/0001-layered-architecture.md`](docs/adr/0001-layered-architecture.md)
- [`openspec/`](openspec/) — behavior specs and changes (when initialized)

## Data and privacy

Songs and recordings are stored locally in IndexedDB. Recordings never leave the browser. Clearing site data deletes them; export/import is planned.

## Jyutping attribution

Jyutping readings are produced by [to-jyutping](https://github.com/CanCLID/to-jyutping) (BSD-2-Clause, CanCLID). The underlying dictionary data is derived from [Rime-Cantonese](https://github.com/rime/rime-cantonese) (CC BY 4.0, CanCLID) and used unmodified. Full notices are in [`NOTICE.md`](NOTICE.md).

Readings are lexical (dictionary tones); tone sandhi is not applied.

## Roadmap

1. Whole-song recording/playback (schema already supports it).
2. LRC import + reference/backing audio.
3. Pitch comparison per line.
4. Pronunciation overrides and tone-mark display.
5. Capacitor mobile packaging and data export/import.
