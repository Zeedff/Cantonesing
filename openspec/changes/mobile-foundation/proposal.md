# Proposal

## Why

The app is responsive and local-first; the next product phase is mobile packaging. The current Linux/WSL environment has no Java or Android SDK, so this change prepares the shell and WebView compatibility without pretending an APK has been built and device-tested.

## What Changes

- Add Capacitor 9 (`core`, `cli`, `android`, `app`) and a capacitor config using `dist`.
- Generate the Android project and add microphone permission / soft-keyboard resizing.
- Add mobile scripts (`mobile:sync`, `mobile:open`, `mobile:run`).
- Handle the Android hardware back button through the composition root: go back in the hash history when possible, otherwise minimize.
- Add coarse-pointer form sizing so WebView inputs do not zoom.
- Document native build prerequisites, permissions, adapter boundaries, and a real-device verification checklist.
- Native APK build/device verification is explicitly blocked until JDK 21 + Android SDK are available.

## Capabilities

No user-flow spec changes; `skip_specs: true`. Mobile packaging reuses existing domain/application/UI behavior and adapters.

## Impact

- New dependencies/native project, `capacitor.config.ts`, scripts
- `src/app/main.tsx`, mobile CSS, docs/MOBILE.md, ADR 0006
- No IndexedDB schema change
