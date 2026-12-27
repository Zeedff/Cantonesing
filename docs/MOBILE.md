# Mobile Build Notes

## Live preview

运行 `pnpm dev:mobile` 自动打开手机预览。已有开发服务时，在同一地址打开 `/mobile.html`，默认是 http://127.0.0.1:5173/mobile.html 。预览与同源开发页共享本地数据，增删歌曲会同步影响开发库。工具页不进入 dist 或 APK。

- 切换 320、360、375、393、412 或桌面 1280 宽度，应用保持当前页面。保存样式后可直接查看热更新。取消“适应窗口”查看原始大小。
- 手机模式默认模拟顶部 32px、底部 24px，灰色区域表示系统栏。桌面模式自动关闭模拟。出现横向溢出、首页标题超过两行、顶部遮挡、窄屏歌曲库新建按钮或已录句数换行、原曲跟唱时间戳在窄屏独占一行或弹窗按钮换行时，工具栏显示提示。
- 回归检查用空歌曲库切至 320 × 568，确认首页标题两行、标志位于灰区下方、新建歌曲弹窗按钮各为单行。用示例检查两种练习模式，再切 375 和桌面确认无横向溢出。
- 电脑浏览器的字体、触控、软键盘与实际 Android WebView 有差异，发布前仍需真机验收。


## Status

The Capacitor 8 Android shell is scaffolded in `android/`. Debug and signed release APKs build with a locally installed JDK 21 + Android SDK 36 + Gradle 8.14.3. Signed builds 4, 5, 6, 7, 8 and 9 installed successively over build 3 on a phone and launched. The existing library entry and recording count were visible after the upgrade. The installed APK matched the local SHA-256 and the microphone permission was retained. The functional checklist below is still pending. Public distribution starts at v0.8.0; see [`RELEASING.md`](RELEASING.md) and [`DISTRIBUTION.md`](DISTRIBUTION.md).

## Prerequisites

- Node 22 (Capacitor 9 is intentionally not used; its CLI requires Node 24)
- JDK 21
- Android Studio or Android command-line tools, platform SDK 36, build-tools
- `ANDROID_HOME` / `ANDROID_SDK_ROOT`
- A physical Android device with USB debugging or an emulator

## Commands

```bash
pnpm mobile:sync         # build web assets + cap sync android
pnpm mobile:apk          # sync + assembleDebug (requires JDK/Android SDK on PATH)
pnpm mobile:apk:release  # sync + assembleRelease (signed if keystore.properties exists)
pnpm mobile:aab          # sync + bundleRelease (future store use)
pnpm mobile:open         # sync + open Android Studio
pnpm mobile:run          # sync + install/run on a connected device
```

The generated `android/` project is source. Build outputs, `.gradle`, `local.properties`, copied web assets, and keystores are ignored or must never be committed.

## Release signing

- Keystore + password live outside the repo (`~/.local/share/cantonesing-mobile/keys/` on this machine); `android/keystore.properties` is an ignored symlink.
- `android/app/build.gradle` reads `ANDROID_KEYSTORE_PATH`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD` first, then `keystore.properties`.
- Optional CI signing requires the repository variable `ANDROID_CI_SIGNING=true` for tag pushes and the four repository secrets listed in [`RELEASING.md`](RELEASING.md).
- `versionCode` must increase on every published build; `pnpm check:version` keeps `versionName` aligned with `package.json`.
- Debug and release builds have different signatures, so installing release over debug requires uninstalling first (local data is lost).

## Branding assets

`python3 scripts/generate-android-icons.py` regenerates the launcher icons and splash images (Pillow is a local tool only, not an app dependency). The design is a vinyl record on warm paper, matching the app’s record-sleeve/lyric-notebook visual language.

## Local toolchain used here

- JDK 21: `~/.local/share/cantonesing-mobile/jdk-21`
- Android SDK 36: `~/.local/share/cantonesing-mobile/android-sdk`
- Gradle 8.14.3: `~/.local/share/cantonesing-mobile/gradle-8.14.3`
- Mirrors: TUNA (JDK), Tencent (Android SDK/Gradle), Aliyun Maven init script
- Debug APK: `android/app/build/outputs/apk/debug/app-debug.apk` (ignored by git)

A Gradle/Android Studio on another machine can use the same `mobile:sync` output; set `JAVA_HOME`/`ANDROID_HOME` (or `sdk.dir` in `local.properties`) first.

If the wrapper download from `services.gradle.org` is slow, use the local Gradle directly after a sync:

```bash
pnpm mobile:sync
~/.local/share/cantonesing-mobile/gradle-8.14.3/bin/gradle -p android assembleRelease
```

## Permissions and native behavior

- Manifest: `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS`, `INTERNET`.
- Capacitor's WebView permission bridge prompts for microphone access; the app still checks secure context and `getUserMedia`.
- `allowBackup="false"`: songs, recordings, and reference audio stay local and are not included in Android cloud backup.
- Hardware back navigates WebView history when possible, otherwise minimizes the app.
- Soft keyboard uses `adjustResize`; viewport includes `viewport-fit=cover` and `interactive-widget=resizes-content`.

## Device verification checklist

1. Library → create song → per-character Jyutping renders.
2. Record a line: microphone prompt appears; permission denied/no-device states are readable; playback works.
3. Import a local audio file and LRC; full dock, seek, line highlighting, line original/standard/take playback.
4. Record a full and a per-line take; kill/relaunch app; data persists.
5. Switch 原曲跟唱 ↔ 逐句跟读 while reference audio plays; background mini bar and stop-before-study-audio work.
6. Rotate, open/close the soft keyboard in song creation/settings, inspect safe-area top/bottom at 320/375 widths.
7. Check Android back at library/workspace/dialog states; confirm no hard exit during a recording.
8. Clear app data only after confirming recordings are local; there is no bulk export yet.

## Known deferred work

- iOS system backup and restore testing, TestFlight and App Store signing
- App-store submission (Google Play / domestic stores) and software copyright/filing
- Native file/share/backup plugins and data export
- Native microphone/file-picker plugins if WebView behavior proves insufficient on a target device
- Background audio/playback service

## iOS 测试构建

`ios/` 与 Android 共用 Capacitor 8、`com.cantonesing.app`、`dist` 和业务代码。首轮部署目标为 iOS 18.4，详见 [ADR 0007](adr/0007-ios-foundation.md)。系统备份与恢复仍待实测，测试时只使用可丢弃的自有素材。

2026-12-28，iOS 0.8.0（build 6）完成首轮 iPhone 验收。已确认本地 MP3 与 LRC 导入、播放与歌词高亮、离线粤语标准发音、录音跟唱、双耳人声和原声静音及恢复。重启与覆盖升级后歌曲、原曲和录音均保留。

### Ubuntu 开发与 macOS 构建

- Ubuntu 可运行 `pnpm install --frozen-lockfile`、`pnpm ios:sync` 和 `python3 -B scripts/test_verify_ipa.py`。同步会准备离线音节库、构建网页、复制资源并刷新 Swift 包配置。首次下载需要联网。
- 有 Xcode 26+ 的 Mac 可直接运行 `pnpm ios:ipa`。输出在 `ios/App/output/`。图标和启动图已入库，可在装有 Pillow 与项目字体的 Ubuntu 上通过 `python3 scripts/generate-ios-icons.py` 重建。
- Android 和 iOS 共用 `master`。在 [Build unsigned iOS IPA](https://github.com/Zeedff/Cantonesing/actions/workflows/ios-build.yml) 点击 **Run workflow**，选择 `master`。默认使用 `macos-26-intel`，也可选择 `macos-26`，两者都生成 arm64 真机包。此工作流不使用 Apple 凭据，不生成 Release，不更新 APK。
- 推送 `master` 时自动运行 Verify。iOS 自动打包仅监听 `feat/ios-foundation` 上的非文档改动。
- 打包脚本读取 IPA 内的 Mach-O 头并检查 arm64、iPhoneOS、麦克风说明、版本、应用资源、至少 5,358 个音节及署名，并逐个比对 dist 文件。每次运行以 GitHub 运行编号作为 iOS 构建号。

### 下载和真机验收

1. 从 [iOS 测试版发布页](https://github.com/Zeedff/Cantonesing/releases/tag/ios-0.8.0-build.6) 下载 `cantonesing-0.8.0-ios-build6-unsigned.ipa` 和同版 `SHA256SUMS.txt`。已安装 build 6 无需重装。其他内部构建需登录 GitHub，从对应运行的 Artifacts 下载 `CantoneSing-ios-unsigned-<编号>`（保留 14 天），解压外层 ZIP。
2. 在文件所在目录用 PowerShell 执行 `Get-FileHash .\*.ipa -Algorithm SHA256`，与 `SHA256SUMS.txt` 核对。未签名 IPA 无法直接在 iPhone 打开。
3. 在 Windows 宿主机或已通过 USB 直通并配对的 Ubuntu 虚拟机连接测试手机。Ubuntu 在文件所在目录运行 `sha256sum -c SHA256SUMS.txt`。若选择第三方工具在本地签名，先评估其系统兼容性和账户访问风险。仅在本机处理凭据，不上传到仓库、Actions 或问题报告。当前流程不含 TestFlight 分发。
4. 签名安装后，记录系统版本、构建号和首次启动结果。飞行模式下建歌，核对粤拼、单字与整句发音，测试麦克风拒绝、重新授权、录制与回放。
5. 从「文件」导入本机音频和 LRC。戴耳机录制逐句和整段跟唱，检查原曲音量、人声同步和中断恢复。核对安全区域、键盘和底栏。强制退出再启动，确认歌曲、原曲、录音保留并可播放。覆盖升级前后分别复查。

### iOS 文件选择回归

- 在「原曲跟唱」分别点「选择音频文件」和「选择 LRC 文件」。若看到来源菜单，点「选取文件」。从「我的 iPhone」选取原先灰显的 MP3 和 LRC，确认两个文件名都显示，再点「保存参考音」，检查播放和逐句高亮。
- iOS 不向系统传文件类型筛选条件。应用仍检查音频类型、LRC 文本和时间戳，音频上限 100 MB，LRC 上限 2 MB。误选非音频、无关文件或取消后，原选择应保留。Android 与网页保留系统筛选。

### iOS 耳机回放回归

- 用相同签名身份覆盖安装，保留原来的歌曲、MP3、LRC 和录音。戴上复现问题的有线耳机，先记录安装包构建号，再播放原曲确认左右声道，再在「逐句跟读」和「原曲跟唱」回放原来偏左的人声，检查双耳是否都能听到。
- 逐句和整段跟唱回放时把「原声」从 100% 拖到 30% 和 0%，再拉回 100%。确认原声减弱、静音、恢复，人声始终居中，进度不中断。暂停后继续，再试静音和取消静音。在 0% 和 100% 分别复查暂停、跳转和恢复，关闭回放后确认原声停止。最后用空白句录制一条新录音检查回放。
