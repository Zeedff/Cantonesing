# Tasks

- [x] 1.1 Add OpenSpec change, version alignment, release signing config, and keystore handling (ignored).
- [x] 1.2 Generate CantoneSing launcher icon/splash assets and set the adaptive background.
- [x] 1.3 Add `verify` and tag-release GitHub Actions, including keystore secrets and checksums.
- [x] 1.4 Add About footer (version, license, source/privacy links) with a UI test.
- [x] 1.5 Add privacy/community files, download page, and RELEASING/DISTRIBUTION docs.
- [x] 1.6 Update README/CHANGELOG/MOBILE/STATUS/DEVELOPMENT_PLAN, run `pnpm verify` and `pnpm check:spec`.
- [x] 1.7 Build and verify the signed APK (23 MB, versionCode 3, certificate checked, audio bank present).
- [x] 1.8 Replace placeholders, create the GitHub/Gitee repos and install the initial signed build (3) on a device.
- [x] 1.9 Prepare build 4 with the latest mobile fixes and license files. Sign locally, check the APK and web zip, update Chinese download instructions and make CI signing opt-in.
- [x] 1.10 Verify the old certificate, upgrade build 3 to build 4 on a device, launch and compare the installed SHA-256.
- [ ] 1.11 Complete functional checks, publish identical APKs and checksums on both hosts, verify anonymous downloads and the Pages QR code, then archive.
