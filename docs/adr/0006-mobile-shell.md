# ADR 0006: Capacitor Android Shell and Mobile Boundaries

- Status: Accepted
- Date: 2026-12-13

## Context

The app is a local-first web SPA. Users want a mobile build, while the current Linux/WSL environment has no Java or Android SDK. The web app already covers responsive layout, safe-area CSS, MediaRecorder, HTMLAudio, IndexedDB, and file inputs.

## Decision

- Add a Capacitor 8 Android shell (`com.cantonesing.app`, webDir `dist`). Capacitor 9 is not used because its CLI requires Node >=24 while this project runs Node 22.
- Keep the web SPA as the single implementation. Browser capabilities remain in existing adapters; the only new platform code is hardware-back handling in the composition root.
- Request `RECORD_AUDIO` and `MODIFY_AUDIO_SETTINGS`; Capacitor's WebChromeClient handles the WebView microphone permission prompt. File inputs, IndexedDB, MediaRecorder, and HTMLAudio stay WebView-native.
- Set `allowBackup="false"` so Android cloud backup cannot upload the local song/recording database.
- `mobile:sync` builds and copies assets; native Gradle/APK generation requires JDK 21 + Android SDK and is not considered verified until it runs on a device.

## Consequences

- Mobile packaging is incremental and reuses the tested web behavior.
- iOS, app icons/splash branding, signing, store packaging, native backup/export, and a native microphone/file-picker replacement remain deferred.
- Hardware back goes through history when possible and otherwise minimizes rather than hard-exiting.
- WebView-specific device verification is mandatory before calling the mobile build done.
