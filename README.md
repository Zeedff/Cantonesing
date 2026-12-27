# CantoneSing · 粤语歌练习

把喜欢的歌带进来，点一个字听粤语发音，录下一句跟读，再配着自己的原曲练唱。免费开源，无需注册。

**[三端下载页](https://zeedff.github.io/Cantonesing/)** · [网页版 0.8.1 ZIP](https://github.com/Zeedff/Cantonesing/releases/download/v0.8.1/cantonesing-0.8.1-web.zip)（解压后通过 HTTPS 或 localhost 托管 `dist/`）

## 下载 iOS 测试版

**[iOS 0.8.0 build 6 · 未签名 IPA](https://github.com/Zeedff/Cantonesing/releases/download/ios-0.8.0-build.6/cantonesing-0.8.0-ios-build6-unsigned.ipa)** · [校验文件](https://github.com/Zeedff/Cantonesing/releases/download/ios-0.8.0-build.6/SHA256SUMS.txt) · [签名和安装](docs/MOBILE.md#下载和真机验收)

适用于 iOS 18.4 及以上的 iPhone。该包已通过首轮真机验收，需要在电脑上自行签名，无法直接点开安装。已安装 build 6 无需重装。

在 iOS 测试版的「原曲跟唱」中，分别点音频和 LRC 按钮，若弹出菜单请点「选取文件」，再从「我的 iPhone」选择对应文件。应用会在选取后检查文件类型与大小。
iOS 测试版回放录音时会在本机临时生成左右声道相同的人声副本，保留原始录音。回放逐句或整段跟唱时，拖动「原声」只调整伴奏或原曲，拉到 0% 可单听人声，拉回 100% 恢复原声音量。首次跟唱回放需要在本机解码原曲，长曲可能要稍等。

## 下载 Android 版

**[直接下载安卓版 APK · v0.8.1](https://github.com/Zeedff/Cantonesing/releases/download/v0.8.1/cantonesing-0.8.1.apk)**　·　[手机扫码下载](https://zeedff.github.io/Cantonesing/)　·　[版本说明](https://github.com/Zeedff/Cantonesing/releases/tag/v0.8.1)

适用于 Android 7.0 及以上，约 24 MB。点击上方链接从 GitHub 下载 `cantonesing-0.8.1.apk`，无需登录。电脑用户可打开[下载页](https://zeedff.github.io/Cantonesing/)，用手机扫描页面底部的二维码。

[校验文件](https://github.com/Zeedff/Cantonesing/releases/download/v0.8.1/SHA256SUMS.txt) · [网页版 ZIP（自行部署）](https://github.com/Zeedff/Cantonesing/releases/download/v0.8.1/cantonesing-0.8.1-web.zip)

1. 用手机浏览器下载 APK，按系统提示允许安装。首次录音时允许使用麦克风。
2. 新建歌曲，输入歌名。在「逐句跟读」粘贴歌词，或在「原曲跟唱」导入自己的音频和 LRC 文件。
3. 点汉字听单字读音，点「标准」听整句。戴耳机录音可减少原声串入。
4. 手机上，有时间标记的歌词下方可听标准读音、试听原声、跟唱和录音。点这一排最右边的时间跳到该句。
5. 手机上「原曲跟唱」底部可直接播放、拖动进度和录制整段。点时间旁的「原曲」可查看文件名、LRC 匹配情况，或替换、移除参考音。

**更新前请保留现有应用。** 相同正式签名的新版可直接覆盖安装。调试版签名不同，卸载会删除本机歌曲和录音。请先确认是否需要保留这些数据。

应用不附带歌曲或歌词。默认离线使用，只有启用自选 Azure 自然语音时会发送当前行文字。详见[隐私政策](PRIVACY.md)和[第三方署名](NOTICE.md)。下载后可对照发行版的 `SHA256SUMS.txt` 校验文件。

**Author:** Zeed · **Email:** [fanwenjier@163.com](mailto:fanwenjier@163.com)

## English

A local-first app for learning Cantonese songs. [Download the signed APK](https://github.com/Zeedff/Cantonesing/releases/download/v0.8.1/cantonesing-0.8.1.apk) for Android 7.0+ from GitHub Releases. The web build is for self-hosting. See [distribution](docs/DISTRIBUTION.md).

## Features

- Create a song with just a title; add plain-text lyrics in the workspace, or import an LRC and use its text as lyrics when the song has none.
- Per-character Jyutping with tone numbers and tone-colored digits.
- Six-tone legend with LSHK tone numbers; readings are lexical (no tone-sandhi rewriting).
- Per-line recording, playback, re-record, and delete.
- “原曲跟唱”: switch to it from the song workspace tabs; import your own local audio file (and optionally an LRC timeline) onto the dedicated 原曲跟唱 page with play/pause, seek (even before first play), active-line highlighting, click-to-seek, and auto-scroll. Reference audio is optional and never uploaded.
- Open the workspace with one “进入练习” entry; inside the song workspace, use the top `逐句跟读 | 原曲跟唱` tabs. If reference audio is playing, it keeps playing when you switch to 逐句跟读, which shows a compact background player.
- Sing along with the reference: record a full take or re-record any timed line while the backing plays. Replay voice + backing together, lower or mute the backing to hear only your voice, and listen to any line's original segment. Per-line takes are shared with the 逐句跟读 page.
- Clear all recordings for the current song from the top of the 逐句跟读 or 原曲跟唱 page with confirmation; the song, lyrics, and imported reference stay.
- Both practice pages support standard Jyutping: tap individual characters or use the whole-line button. On phones, 逐句跟读 uses compact type, keeps the controls close to the lyrics and balances longer lines where supported. In 逐句跟读, 标准 and 录音 sit together below the lyrics, followed by playback with duration and delete after recording. In 原曲跟唱, timed lines on phones put standard pronunciation and the timestamp on the action row below the lyrics. Other lines keep the speaker before the text. This works even before importing a reference track.
- Standard pronunciation: tap a character for its offline Jyutping syllable, or play the whole line (Azure natural speech when configured, otherwise silence-trimmed offline syllable playback); adjustable 1.0×–1.6× with a 1.3× default “适中” pace.
- In 歌曲库, find the song title first, with its update date below. The progress bar, recorded line count and 进入练习 share a row. The delete button is at the top right of each song.
- The 歌曲库 footer shows the author and a contact email. Copy the address or select it to open your email app. Expand 关于与隐私 next to the version for recording storage details, Jyutping credits, the license, source code and privacy policy.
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
- [`docs/DISTRIBUTION.md`](docs/DISTRIBUTION.md) — current download channels and store requirements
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
6. ~~Capacitor Android packaging and signed APK distribution~~ (v0.8). The first iOS device tests passed with build 6. The unsigned [iOS test release](https://github.com/Zeedff/Cantonesing/releases/tag/ios-0.8.0-build.6) requires local signing. App Store distribution and data export/import remain.
