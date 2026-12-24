# CantoneSing

A local-first app for learning Cantonese songs: paste lyrics, read per-character Jyutping, and record/play back your pronunciation line by line. Free and open source (MIT).

## Download / 下载

- **Android APK:** [GitHub Releases](https://github.com/Zeedff/Cantonesing/releases/latest) · [Gitee 国内镜像](https://gitee.com/zeedff/cantone-sing/releases)
- **Requirements:** Android 7.0+ (minSdk 24), about 24 MB (the offline syllable bank is bundled).
- **Install:** allow “install unknown apps” for your browser, install the APK, then grant microphone access on first recording.
- **Verify:** each release ships `SHA256SUMS.txt`; the GitHub and Gitee APKs are identical and signed with the same key.
- **Updates:** use [Obtainium](https://github.com/ImranR98/Obtainium) with the GitHub repo URL, or install a newer APK over the old one (same signature).
- **Data:** songs, lyrics, recordings, and imported audio stay on the device. No account, no backend. See [PRIVACY.md](PRIVACY.md).

The web app can also be built and self-hosted; see “Run locally”. Store listings and iOS are intentionally deferred; see [docs/DISTRIBUTION.md](docs/DISTRIBUTION.md).

## Features

- Create a song with just a title; add plain-text lyrics in the workspace, or import an LRC and use its text as lyrics when the song has none.
- Per-character Jyutping with tone numbers and tone-colored digits.
- Six-tone legend with LSHK tone numbers; readings are lexical (no tone-sandhi rewriting).
- Per-line recording, playback, re-record, and delete.
- “原曲跟唱”: switch to it from the song workspace tabs; import your own local audio file (and optionally an LRC timeline) onto the dedicated 原曲跟唱 page with play/pause, seek (even before first play), active-line highlighting, click-to-seek, and auto-scroll. Reference audio is optional and never uploaded.
- Open the workspace with one “进入练习” entry; inside the song workspace, use the top `逐句跟读 | 原曲跟唱` tabs. If reference audio is playing, it keeps playing when you switch to 逐句跟读, which shows a compact background player.
- Sing along with the reference: record a full take or re-record any timed line while the backing plays. Replay voice + backing together, lower or mute the backing to hear only your voice, and listen to any line's original segment. Per-line takes are shared with the 逐句跟读 page.
- Clear all recordings for the current song from the top of the 逐句跟读 or 原曲跟唱 page with confirmation; the song, lyrics, and imported reference stay.
- Both practice pages support standard Jyutping: tap individual characters or use the whole-line button. On phones, 逐句跟读 uses compact type, keeps the controls close to the lyrics and balances longer lines where supported. In 逐句跟读, 标准 and 录音 sit together below the lyrics, followed by playback with duration and delete after recording. In 原曲跟唱 the standard button precedes the lyrics. This works even before importing a reference track.
- Standard pronunciation: tap a character for its offline Jyutping syllable, or play the whole line (Azure natural speech when configured, otherwise silence-trimmed offline syllable playback); adjustable 1.0×–1.6× with a 1.3× default “适中” pace.
- Responsive 歌曲库, 逐句跟读, and 原曲跟唱 pages, dark mode, keyboard focus, reduced-motion support.
- By default everything stays in your browser (IndexedDB); no account and no backend. Optional Azure natural line speech sends only line text when a key is configured.

## Requirements

- Node.js 22.20+ (this repo is developed on Node 22.23 and pnpm 11).
- A modern browser with `MediaRecorder` and `getUserMedia`; Firefox 130 on localhost is the current development target.

## Run locally

```bash
pnpm install
git config core.hooksPath .githooks   # one-time per clone
pnpm start                              # installs audio if needed, starts Vite, opens the browser
```

`pnpm start` is the one-command path. `pnpm dev` starts Vite without opening a browser; `pnpm setup:audio` only refreshes the offline syllable bank. Set `NO_OPEN=1` if you do not want a browser window.

Run `pnpm dev:mobile` for a live phone-sized preview. If Vite is already running, open [/mobile.html](http://127.0.0.1:5173/mobile.html) on its origin. The library and practice headers respect Android system bars. See [mobile preview](docs/MOBILE.md#live-preview).

Open <http://localhost:5173>. Microphone access works on `localhost` (a secure context); on a LAN IP you need HTTPS.

```bash
pnpm verify      # version check + typecheck + lint + test + architecture check + build
pnpm check:spec  # OpenSpec strict validation
```

Android release builds need JDK 21 + Android SDK 36 and a local release keystore; see [`docs/RELEASING.md`](docs/RELEASING.md).

```bash
pnpm mobile:apk:release   # signed APK (requires android/keystore.properties)
pnpm mobile:apk           # debug APK
pnpm mobile:aab           # Android App Bundle for future store use
```

## Project docs

- [`AGENTS.md`](AGENTS.md) — the authoritative project contract for humans and coding agents
- [`docs/DEVELOPMENT_PLAN.md`](docs/DEVELOPMENT_PLAN.md) — full plan and live execution table
- [`docs/STATUS.md`](docs/STATUS.md) — current milestone, next steps, blockers, verification
- [`docs/UI_MAP.md`](docs/UI_MAP.md) — canonical page/feature names and where each control lives
- [`docs/RELEASING.md`](docs/RELEASING.md) — signing, versioning, CI, and GitHub/Gitee release steps
- [`docs/DISTRIBUTION.md`](docs/DISTRIBUTION.md) — current download channels and deferred store/iOS thresholds
- [`PRIVACY.md`](PRIVACY.md) — local-first data handling and the optional Azure path
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — development, verification, and commit conventions
- [`docs/adr/0001-layered-architecture.md`](docs/adr/0001-layered-architecture.md) — why the layers exist
- [`docs/adr/0002-standard-pronunciation.md`](docs/adr/0002-standard-pronunciation.md) — offline + Azure pronunciation design
- [`docs/adr/0003-local-reference-track.md`](docs/adr/0003-local-reference-track.md) — local reference audio, LRC alignment, and storage v2
- [`docs/adr/0004-reference-singing-takes.md`](docs/adr/0004-reference-singing-takes.md) — singing takes, sync metadata, and two-layer playback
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

Songs, recordings, and any imported reference audio/LRC are stored locally in IndexedDB. User recordings, singing takes, and reference files never leave the browser. Clearing site data deletes them; audio export is not currently offered; the previous standalone full-recording export was retired. Reference audio and LRC must be files you have the right to use: CantoneSing does not fetch, stream, bundle, or distribute music, and does not bypass DRM. Headphones are recommended while recording over the backing; speakers can bleed into the microphone. See [PRIVACY.md](PRIVACY.md) for the full policy.

Standard pronunciation is offline by default using the jyutnet syllable bank. If you configure an Azure Speech key in “发音设置”, whole-line text is sent to Microsoft Azure for natural speech; character-level audio stays offline. The key is stored only in this browser's localStorage and can be cleared. See [`docs/adr/0002-standard-pronunciation.md`](docs/adr/0002-standard-pronunciation.md).

Recordings are stored as encoded `ArrayBuffer` + MIME type; playback reconstructs a Blob at the adapter boundary. WebM duration may be `Infinity` in metadata, so the recorder timer is authoritative.

## Jyutping attribution

Jyutping readings are produced by [to-jyutping](https://github.com/CanCLID/to-jyutping) (BSD-2-Clause, CanCLID). The underlying dictionary data is derived from [Rime-Cantonese](https://github.com/rime/rime-cantonese) (CC BY 4.0, CanCLID) and used unmodified.

Standard character audio uses the [jyutnet Cantonese syllable bank](https://github.com/jyutnet/jyutnet-cantonese-syllables) (粵音資料集叢, CC BY 4.0). Full notices are in [`NOTICE.md`](NOTICE.md). The lazy dictionary chunk is ~280 KB gzip; the syllable bank is downloaded separately and gitignored.

## Roadmap

1. ~~Whole-song recording/playback~~ (v0.3; standalone screen/export retired in v0.5 — record a full take on the 原曲跟唱 page instead).
2. ~~LRC import + local reference/backing audio~~ (done in v0.4).
3. ~~Sing-along recording over the reference with two-layer playback~~ (done in v0.5).
4. Pitch comparison per line (Web Audio decode + pitch extraction).
5. Pronunciation overrides and tone-mark display.
6. ~~Capacitor Android packaging and signed APK distribution~~ (v0.8); data export/import and iOS remain.
