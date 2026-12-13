# Mobile Build Notes

## Status

The Capacitor 8 Android shell is scaffolded in `android/`. A debug APK has been built with a locally installed JDK 21 + Android SDK 36 + Gradle 8.14.3. No Android device/emulator was attached, so the device checklist below is still pending.

## Prerequisites

- Node 22 (Capacitor 9 is intentionally not used; its CLI requires Node 24)
- JDK 21
- Android Studio or Android command-line tools, platform SDK 36, build-tools
- `ANDROID_HOME` / `ANDROID_SDK_ROOT`
- A physical Android device with USB debugging or an emulator

## Commands

```bash
pnpm mobile:sync    # build web assets + cap sync android
pnpm mobile:apk     # sync + assembleDebug (requires JDK/Android SDK on PATH)
pnpm mobile:open    # sync + open Android Studio
pnpm mobile:run     # sync + install/run on a connected device
```

The generated `android/` project is source. Build outputs, `.gradle`, `local.properties`, copied web assets, and keystores are ignored or must never be committed.

## Local toolchain used here

- JDK 21: `~/.local/share/cantonesing-mobile/jdk-21`
- Android SDK 36: `~/.local/share/cantonesing-mobile/android-sdk`
- Gradle 8.14.3: `~/.local/share/cantonesing-mobile/gradle-8.14.3`
- Mirrors: TUNA (JDK), Tencent (Android SDK/Gradle), Aliyun Maven init script
- Debug APK: `android/app/build/outputs/apk/debug/app-debug.apk` (ignored by git)

A Gradle/Android Studio on another machine can use the same `mobile:sync` output; set `JAVA_HOME`/`ANDROID_HOME` (or `sdk.dir` in `local.properties`) first.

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

- iOS/Xcode project and store signing
- Branded launcher icon/splash
- Native file/share/backup plugins and data export
- Native microphone/file-picker plugins if WebView behavior proves insufficient on a target device
- Background audio/playback service
