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

- iOS/Xcode project and App Store signing
- App-store submission (Google Play / domestic stores) and software copyright/filing
- Native file/share/backup plugins and data export
- Native microphone/file-picker plugins if WebView behavior proves insufficient on a target device
- Background audio/playback service
