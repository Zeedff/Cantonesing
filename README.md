# CantoneSing

A local-first web app for learning Cantonese songs: paste lyrics, read per-character Jyutping, and record/play back your pronunciation line by line.

## Features (v1)

- Paste plain-text lyrics, one line per lyric line.
- Per-character Jyutping with tone numbers and tone-colored digits.
- Six-tone legend with LSHK tone numbers; readings are lexical (no tone-sandhi rewriting).
- Per-line recording, playback, re-record, and delete.
- Responsive library and study pages, dark mode, keyboard focus, reduced-motion support.
- Everything stays in your browser (IndexedDB); no account, no upload, no backend.

## Requirements

- Node.js 22.20+ (this repo is developed on Node 22.23 and pnpm 11).
- A modern browser with `MediaRecorder` and `getUserMedia`; Firefox 130 on localhost is the current development target.

## Run locally

```bash
pnpm install
git config core.hooksPath .githooks   # one-time per clone
pnpm dev
```

Open <http://localhost:5173>. Microphone access works on `localhost` (a secure context); on a LAN IP you need HTTPS.

```bash
pnpm verify      # typecheck + lint + test + architecture check + build
pnpm check:spec  # OpenSpec strict validation
```

## Project docs

- [`AGENTS.md`](AGENTS.md) — the authoritative project contract for humans and coding agents
- [`docs/DEVELOPMENT_PLAN.md`](docs/DEVELOPMENT_PLAN.md) — full plan and live execution table
- [`docs/STATUS.md`](docs/STATUS.md) — current milestone, next steps, blockers, verification
- [`docs/adr/0001-layered-architecture.md`](docs/adr/0001-layered-architecture.md) — why the layers exist
- [`docs/POLISH.md`](docs/POLISH.md) — user-in-the-loop polish rounds
- [`openspec/`](openspec/) — behavior specs and archived changes
- [`.agents/skills/apple-design`](.agents/skills/apple-design) — MIT Apple HIG reference skill used for UI reviews
- [`NOTICE.md`](NOTICE.md) — third-party attribution

## Architecture

Hexagonal layers, dependencies pointing inward:

```text
domain (pure) → application (use cases) → adapters (browser/IDB/dictionary/audio)
                                              ↓
                                        ui (React) → app (composition root)
```

`pnpm check:arch` (dependency-cruiser) fails on reverse dependencies and cycles; ESLint blocks forbidden third-party imports per layer. New browser capabilities follow: port → adapter → composition → fake + tests.

## Data and privacy

Songs and recordings are stored locally in IndexedDB. Recordings never leave the browser. Clearing site data deletes them; export/import is planned.

Recordings are stored as encoded `ArrayBuffer` + MIME type; playback reconstructs a Blob at the adapter boundary. WebM duration may be `Infinity` in metadata, so the recorder timer is authoritative.

## Jyutping attribution

Jyutping readings are produced by [to-jyutping](https://github.com/CanCLID/to-jyutping) (BSD-2-Clause, CanCLID). The underlying dictionary data is derived from [Rime-Cantonese](https://github.com/rime/rime-cantonese) (CC BY 4.0, CanCLID) and used unmodified. Full notices are in [`NOTICE.md`](NOTICE.md). The lazy dictionary chunk is ~280 KB gzip.

## Roadmap

1. Whole-song recording/playback (schema and recording model already support it).
2. LRC import + reference/backing audio.
3. Pitch comparison per line (Web Audio decode + pitch extraction).
4. Pronunciation overrides and tone-mark display.
5. Capacitor mobile packaging and data export/import.
