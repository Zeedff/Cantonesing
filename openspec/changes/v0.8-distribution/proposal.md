# Proposal

## Why

v0.7.0 is feature-complete enough for real users, but it can only be built as a debug APK on this machine. There is no signed release, no download channel, no privacy policy, and no CI. A stranger cannot safely download, install, verify, or update it.

The user has chosen: free open source + donations, APK/GitHub/Gitee first, no app stores or iOS yet, and no compliance accounts for now.

## What Changes

- Add Android release signing, version alignment (`0.8.0`, versionCode 3), and release build scripts.
- Replace the default Capacitor launcher icon/splash with CantoneSing branding.
- Add GitHub Actions for verification and tag-triggered signed APK releases.
- Add `PRIVACY.md`, `CONTRIBUTING.md`, `SECURITY.md`, issue templates, and a static download page.
- Add `docs/RELEASING.md` and `docs/DISTRIBUTION.md` covering GitHub/Gitee distribution and the deferred store/iOS thresholds.
- Add a lightweight About footer with the app version, license, source link, and privacy link.
- Do not change the MIT license, add payments, add a backend, or add app-store SDKs.

## Capabilities

No behavior contract changes; `skip_specs: true`.

## Impact

- `android/app/build.gradle`, `android/keystore.properties` (ignored), Android icon/splash resources
- `.github/workflows/`, community files, `site/`
- `scripts/check-version.mjs`, `package.json`
- `src/ui/pages/LibraryPage.tsx` footer, Vite version define
- README, CHANGELOG, MOBILE/STATUS/DEVELOPMENT_PLAN docs
