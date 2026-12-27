# Changelog

All notable changes to CantoneSing are recorded here. The format follows Keep a Changelog; versions use semantic versioning.

## [Unreleased]

## [0.8.1] - 2026-12-28

### Android 与网页版

- 导入本机音频时，如果系统只标记为通用二进制文件，应用会按已知扩展名识别格式。

**Android 7.0 及以上** 请下载 `cantonesing-0.8.1.apk`（约 24 MB，构建号 10）。沿用 0.8.0 正式版签名，请直接覆盖更新。调试包签名不同，无法直接覆盖，卸载会删除本机数据。

**网页版** 请下载 `cantonesing-0.8.1-web.zip`，解压后将 `dist/` 作为静态站点根目录，通过 HTTPS 或 localhost 访问。继续使用原浏览器及站点地址可访问已有数据。

APK 签名证书 SHA-256 为 `7b1c2f1ac5db1269ca1f14c0a413ecf68e139e848122a249c1ae3cddd37bfad8`。

两个文件均可用附件 `SHA256SUMS.txt` 校验。无需账号，歌曲和录音保存在本机。应用不附带歌曲和歌词。只有主动配置并使用 Azure 自然语音时才会向 Microsoft 发送当前行文本。

[三端下载页](https://zeedff.github.io/Cantonesing/) · [iOS 0.8.0 build 6 未签名测试版](https://github.com/Zeedff/Cantonesing/releases/tag/ios-0.8.0-build.6) · [隐私政策](https://github.com/Zeedff/Cantonesing/blob/master/PRIVACY.md) · [第三方署名](https://github.com/Zeedff/Cantonesing/blob/master/NOTICE.md)

## [iOS 0.8.0 build 6] - 2026-12-28

- iOS 回放时将可解码的录音转换为临时双声道音频，两侧播放相同的人声，保留原始录音。「原曲跟唱」回放改用独立解码的原声，处理静音后调回 100% 仍无声的问题。

- 修复 iOS「原曲跟唱」导入时本机 MP3 和 LRC 可能变灰的问题。选择后在本机校验格式，误选不会替换已选文件。

- 新增 iOS 18.4+ 测试工程和 GitHub Actions 未签名 IPA 构建。安装需另行签名，详见[移动端说明](docs/MOBILE.md#ios-测试构建)。

## [0.8.0] - 2026-12-25

### CantoneSing 安卓版

下载 **cantonesing-0.8.0.apk** 在 Android 7.0 及以上系统安装，约 24 MB。无需账号，默认离线使用。网页压缩包供自行部署。

- 逐字显示粤拼和声调，点字或整句听标准发音，录下自己的跟读并回放。
- 导入本机音频和 LRC，跟着原曲逐句或整段练唱。请自行准备有权使用的素材。
- 改善手机系统栏遮挡和歌词换行，把「标准」「录音」放在每句歌词下方。
- 手机「原曲跟唱」底栏默认两行，点「原曲」展开文件信息和管理操作，节省歌词显示空间。
- 原曲跟唱在手机上把时间戳与整句标准读音、原声、跟唱及录音并排放到歌词下方，给粤拼和长句留出更多空间。
- 歌曲库先显示歌名，再显示更新日期。进度条、已录句数和「进入练习」同排，删除移至右上角。
- 歌曲库页脚显示作者、邮箱和版本。点邮箱可写信，点「关于与隐私」可查看录音说明、粤拼来源、MIT 许可、源码和隐私链接。
- 正式签名版本号 0.8.0，内部版本号 9。安装包和网页版附带许可证、第三方署名及隐私政策。

歌曲、歌词、录音和原声保存在本机。仅使用自选 Azure 自然语音时会发送当前行文字。调试版无法直接覆盖安装，卸载会清除本机数据。

核对文件请使用附件 `SHA256SUMS.txt`。签名证书 SHA-256 为
`7b1c2f1ac5db1269ca1f14c0a413ecf68e139e848122a249c1ae3cddd37bfad8`。

### 开发与发布

- 新增手机预览、正式签名构建、应用图标、启动页、版本检查和可选的自动签名发布。
- 新增下载页、隐私政策、安全报告渠道、反馈模板及歌曲库页脚的版本和隐私链接。

## [0.7.0] - 2026-12-13

### Added

- Title-only song creation, manual lyrics entry/editing in the workspace, and automatic lyrics generation from an LRC imported into an empty song.
- Scaffold a Capacitor 8 Android shell with microphone permissions, hardware-back handling, mobile build scripts, and a device verification guide. A debug APK builds with the local JDK 21/Android SDK toolchain; device verification is still pending.

## [0.6.0] - 2026-12-13

### Changed

- Keep the original reference track playing when switching to 逐句跟读, with a compact background player and a dedicated playback lane.
- Cache the current song's `StudyView` and reference track across mode switches; returning to a mode reuses loaded data instead of reading IndexedDB/dictionary again.

## [0.5.3] - 2026-12-13

### Added

- Per-character standard Jyutping playback in 原曲跟唱; the line timestamp remains the seek control, and the whole-line standard button now sits before the lyrics like 逐句跟读.

### Fixed

- Keep the workspace header stable when switching modes: title, progress, recording count, tabs, and menu render from navigation state during loading; direct loads use skeletons instead of wrong fallback titles.
- Put the mode tabs at the same position in both modes by ordering the header as title row → tabs → study-only progress.
- Split the 原曲跟唱 bottom dock into a playback-status column and a recording-control column on desktop.

## [0.5.2] - 2026-12-13

### Changed

- Polish the library into a compact songbook and the lyrics into continuous paper sheets; song titles use a serif display face, per-line card chrome is removed, and hover styles are gated to hover-capable devices.
- Slim the song-workspace sticky header, move 原曲跟唱 playback/take controls into a bottom dock, add a shared more menu for pronunciation settings and clearing recordings, and lock mode tabs while recording.
- Add mobile viewport/theme-color/touch basics and larger range/error hit areas.
- Align the 逐句跟读 and 原曲跟唱 song-title sizes and move the recorded-line count to the right of the progress bar.

## [0.5.1] - 2026-12-13

### Changed

- Rename the study page to “逐句跟读” and the local-reference page to “原曲跟唱”; update entries, back links, copy, and tests.
- Reduce each song card to one “进入练习” entry and add a shared song-workspace header with `逐句跟读 | 原曲跟唱` tabs.
- Move the per-song clear-recordings action to the top of both practice pages; keep the song, lyrics, reference track, and LRC on clear.
- Move the standard-line control before the lyrics, lead the action row with record, and align the action group with the standard button.

## [0.5.0] - 2026-12-13

### Added

- Per-line standard reading on the 原曲跟唱 page, independent of the original/take timeline.
- Clear-all-recordings action at the top of the 逐句跟读 and 原曲跟唱 pages, with confirmation; song, lyrics, and reference audio are preserved.
- Record a full take or re-record any timed lyric line while the local reference plays; line takes are shared with the 逐句跟读 page.
- Two-layer replay: voice plus backing on one timeline, backing volume 0–100% and mute, voice-only playback when muted, seek and progress.
- Per-line original segment playback and per-line sing-along playback.
- Reference sync metadata (backing anchor, vocal lead-in skip, reference version) with IndexedDB v3; takes warn after the reference or timeline changes.
- Headphone guidance and local-only recording disclosure.

### Removed

- Retired the standalone full-recording page, study-page entry, `/full-recording` route, and its export UI. Existing `scope=full` recordings remain in IndexedDB but are no longer shown; use the follow-along page's full take for new whole-passage recordings.

### Fixed

- First take playback no longer fails with “播放已取消” because initial media loading events are not treated as cancellation.

## [0.4.0] - 2026-12-12

### Added

- Local reference track per song: choose an original/backing audio file from this device, optionally add an LRC timeline, and open a dedicated “跟原曲” page. Audio and LRC stay in IndexedDB and are never uploaded; no URL, streaming, DRM, or bundled songs.
- Best-effort LRC parsing and alignment: standard timestamps, fractions, multiple tags, BOM/CRLF, `offset`, enhanced word tags, duplicate-line consumption, ordinal fallback, and unmatched-line reporting without changing the lyrics.
- Sticky sleeve-style player with play/pause, seek, current time/duration, replace/update, confirmed removal, active-line highlight, click-to-seek, and auto-scroll that yields to manual scrolling and reduced motion.
- IndexedDB v2 migration with a guarded upgrade, `referenceTracks` store, and cascade deletion; `LocalFilePicker` port/adapter with 100 MB audio and 2 MB LRC limits.
- Shared playback port now supports pause, resume, seek, current time, duration, and progress subscriptions.

### Changed

- Study page “跟原曲” entry shows whether a local reference track is imported without loading its audio bytes.

## [0.3.1] - 2026-12-12

### Added

- Export the current song's full-passage recording in its original format (usually WebM/Opus, or the actual recorded MIME), with no per-line or bulk export.

## [0.3.0] - 2026-12-12

### Added

- Dedicated full-passage recording page with all lyrics visible and sticky controls: record, play, re-record, delete, and original-format export; capped at 5 minutes.
- Full-passage entry card above the study-page lyrics.

## [0.2.0] - 2026-12-12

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
