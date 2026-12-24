# Distribution Strategy

Last updated: 2026-12-25 (v0.8.0 build 7).

## Current decision

- License: MIT, free open source.
- Revenue: donations only. No paywall, accounts, or license server.
- First channels: GitHub Releases + Gitee Releases + a static download page.
- App stores and iOS: deferred; thresholds are recorded below.
- Downloads: signed APK for Android 7.0+ (minSdk 24), plus an optional web zip.
- Copyright stance: the app never bundles, fetches, streams, or distributes lyrics or music. Users import their own files.

## Channels

| Channel | Status | Notes |
| --- | --- | --- |
| GitHub Releases | Primary | `https://github.com/Zeedff/Cantonesing/releases/latest` |
| Gitee Releases | Mainland mirror | <https://gitee.com/zeedff/cantone-sing/releases>; upload the same APK, web zip and checksum file |
| Download page | Workflow ready | `site/index.html` via `.github/workflows/pages.yml`; enable Pages with “GitHub Actions” source, then verify the download page and `site/download-qr.svg` |
| Obtainium | Supported by design | Users add the GitHub repo URL and track releases; no submission needed |
| Web app | Optional | GitHub Pages; data is per-browser and not shared with the APK |

## What users download

Each release should contain:

- `cantonesing-<version>.apk` — signed release build.
- `cantonesing-<version>-web.zip` — static web build for self-hosting.
- `SHA256SUMS.txt` — checksums for both.

Release notes must state Android version, approximate size (about 24 MB because the offline syllable bank is bundled), local-only storage, no account, and the debug→release uninstall warning for the first signed build.

## Deferred channels and thresholds

| Channel | Cost / requirements | When to consider |
| --- | --- | --- |
| 酷安 | Real-name; some categories ask for software copyright | After the APK has real users and device reports |
| F-Droid | Must be fully FOSS; the bundled Microsoft Speech SDK is proprietary | Only after a `foss` flavor without Azure and a reproducible build |
| Google Play | $25; personal accounts need 12 testers for 14 days; Data safety, target API, privacy policy | When there is overseas demand |
| Mainland stores (Huawei/Xiaomi/OPPO/vivo/应用宝) | Software copyright (软著), APP filing (备案), real-name, privacy policy; 1–3 months | When mainland scale justifies compliance work |
| iOS / App Store | $99/year, macOS/Xcode or cloud macOS CI, Capacitor iOS project, review; China storefront also needs APP filing | Deferred; TestFlight is the cheaper first step |

### Why not stores yet

- The current app is a local-first WebView shell. Store review is manageable, but the account, filing, and asset work is large relative to the user base.
- Domestic stores require software copyright and APP filing; those are business/compliance costs, not engineering blockers.
- iOS needs a separate native project and signing pipeline; nothing in the current roadmap requires it.

### If stores are revisited

- Budget 2–4 weeks of engineering for iOS plus review time.
- Prepare store listing assets without artist names, album art, or copyrighted lyrics.
- Disclose optional Azure line-text processing; make “Data Not Collected” accurate by keeping analytics out.
- For Google Play, build an AAB (`pnpm mobile:aab`) and use Play App Signing.

## Donations

- Primary: 爱发电 (mainland; requires real-name verification).
- Secondary: GitHub Sponsors (payout availability depends on region).
- Placement: README, repository sidebar (`FUNDING.yml`), release notes, and an optional About link. Never gate features.
- Do not treat donations as projected revenue until an account is verified and receiving payouts.

## Paid options (not planned)

If monetization becomes necessary, choose in this order:

1. **Paid store build** — source stays MIT and free; stores charge for convenience. Lowest engineering cost.
2. **Pro unlock** — export, pitch comparison, bundled TTS quota, or cloud sync. Requires a license backend or store IAP, an OpenSpec change, and an ADR.
3. **Team/education license** — schools and clubs; no consumer payment system needed.

Avoid subscriptions while the app has no recurring server cost (Azure keys are user-supplied).

## Copyright and attribution

- No bundled or downloaded lyrics/music.
- jyutnet syllable recordings: CC BY 4.0, attribution in `NOTICE.md` and in the app.
- to-jyutping / Rime-Cantonese: BSD-2-Clause / CC BY 4.0, attribution in `NOTICE.md` and the About copy.
- Distribution pages must not use song titles, artist names, or album art as marketing material.
