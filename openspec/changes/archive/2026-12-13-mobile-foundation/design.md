# Design

## Shell

- Capacitor `webDir: 'dist'`, appId `com.cantonesing.app`, app name `CantoneSing`.
- Android is the first target because the development environment is Linux/WSL. iOS will require macOS/Xcode.
- Do not change the React app architecture: the WebView hosts the same built SPA.

## Platform boundaries

- Browser APIs remain behind existing adapters (storage, recorder, playback, file picker, pronunciation).
- Capacitor-specific hardware back handling lives in the composition root (`src/app/main.tsx`), not in domain/application/UI pages.
- Android microphone access uses the manifest permission; the WebView must show the runtime prompt. This needs real-device verification.
- Native file chooser, IndexedDB, HTMLAudio, and MediaRecorder remain WebView capabilities; no native plugin replaces them in this phase.

## Build constraints

- `pnpm build` + `cap sync android` can be verified without an SDK.
- `cap open/run` and Gradle/APK generation need JDK 21 + Android SDK; record the blocker rather than marking APK verified.
- Do not commit build outputs, local.properties, keystores, or machine-specific paths.

## Deferred

- App icons/splash branding, store signing, iOS, native share/backup, offline update strategy, native permission plugin if the WebView prompt proves insufficient.
