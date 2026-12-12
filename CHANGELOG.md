# Changelog

All notable changes to CantoneSing are recorded here. The format follows Keep a Changelog; versions use semantic versioning.

## [Unreleased]

### Added

- Standard Cantonese reference playback: offline jyutnet syllable audio per character, silence-trimmed line playback, optional Azure natural line speech with HiuMaan/WanLung/HiuGaai voices, local pronunciation settings, and 1.0×–1.6× fixed speed control centered on a 1.3× “适中” default.

## [0.1.0] - 2026-12-12

### Added

- Song library with plain-text lyric import, sample lyrics, per-song progress, and confirmed deletion.
- Per-character Jyutping via `to-jyutping`, tone numbers, tone-colored digits, six-tone legend, and unknown-character handling.
- Per-line recording, playback, re-record, and delete, with 60-second auto-stop, input-level meter, permission/error guidance, and single-recorder/single-player coordination.
- Local persistence in IndexedDB: songs, line/full recording model, analysis/meta stores reserved, atomic replacement, and cascade deletion.
- Hexagonal architecture (`domain` → `application` → `adapters` → `ui` → `app`) enforced by dependency-cruiser and ESLint.
- Responsive library/study UI, dark mode, keyboard focus, reduced-motion support, and screen-reader text alternatives for ruby.
- Project memory and workflow: `AGENTS.md`, `CLAUDE.md`, ADRs, OpenSpec specs/changes, `SessionStart` hook, and Git hooks.

### Known limitations

- Whole-song recording, LRC/timing, reference audio, and pitch comparison are planned for later versions.
- Jyutping is lexical (dictionary tone); tone sandhi is not applied.
- Browser/microphone support is verified on the development Firefox/VM setup; Safari/iOS behavior still needs testing.
- No data export/import yet; clearing site data deletes songs and recordings.
