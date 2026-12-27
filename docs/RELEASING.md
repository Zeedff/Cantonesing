# Releasing CantoneSing

This is the operational checklist for a public release. Distribution strategy lives in [`DISTRIBUTION.md`](DISTRIBUTION.md).

## Prerequisites

- Node 22.20+ and pnpm 11.
- JDK 21, Android SDK 36, build-tools 36.0.0 (`~/.local/share/cantonesing-mobile` on the development machine).
- The release keystore and its password. On this machine they live outside the repo:

```text
~/.local/share/cantonesing-mobile/keys/release.keystore
~/.local/share/cantonesing-mobile/keys/keystore.properties   # 600; never commit
android/keystore.properties -> symlink to the file above     # ignored by git
```

Back the keystore up in two places (password manager + offline copy). Losing it means existing users cannot upgrade over the installed app.

## Version bump

1. `package.json` → `version`.
2. `android/app/build.gradle` → `versionName` (must match) and `versionCode` (must increase by at least 1).
   Update both `MARKETING_VERSION` values in `ios/App/App.xcodeproj/project.pbxproj` to match. iOS tests use an independent build number.
3. `CHANGELOG.md` → add `## [<version>] - YYYY-MM-DD` with user-facing notes.
4. `docs/STATUS.md` and `docs/DEVELOPMENT_PLAN.md` → record the milestone.
5. `site/index.html` → update the footer version, APK URL and file name. Update the APK, release notes, web archive and checksum URLs in README.md and site/index.html as applicable.
6. Run `pnpm check:version` (also part of `pnpm verify`).

Never reuse or decrease `versionCode`.

## Local release build

```bash
pnpm install
pnpm setup:audio          # downloads the CC BY 4.0 jyutnet syllable bank
pnpm verify               # version + typecheck + lint + tests + arch + build
pnpm check:spec
pnpm mobile:apk:release   # signed if android/keystore.properties exists
```

Output: `android/app/build/outputs/apk/release/app-release.apk`.

Verify before publishing:

```bash
apksigner verify --print-certs android/app/build/outputs/apk/release/app-release.apk
aapt dump badging android/app/build/outputs/apk/release/app-release.apk | head
sha256sum android/app/build/outputs/apk/release/app-release.apk
unzip -l android/app/build/outputs/apk/release/app-release.apk | grep -m1 'audio/jyutnet'
```

Expected: package `com.cantonesing.app`, versionName `0.8.x`, minSdk 24, a non-debug certificate, and the offline audio bank inside the APK.

Current release certificate (publish this in release notes so users can verify future APKs):

```text
Signer #1 certificate DN: CN=CantoneSing, OU=Release, O=CantoneSing, L=Hong Kong, ST=Hong Kong, C=HK
Signer #1 certificate SHA-256 digest: 7b1c2f1ac5db1269ca1f14c0a413ecf68e139e848122a249c1ae3cddd37bfad8
```

If the keystore is ever regenerated, this fingerprint changes and existing installs cannot upgrade in place.

## Joint release (2026-12-28)

Use `v0.8.1` for Android build 10 and the web ZIP. Keep the accepted iOS IPA unchanged. Tag its actual build commit `5e7fe95` as `ios-0.8.0-build.6` and attach the unsigned IPA and its checksum to a separate GitHub prerelease with `--latest=false`. Verify the IPA against the version in its own source commit. Mirror both tags and master to Gitee. Verify anonymous downloads and confirm that Latest resolves to the stable release.

## Local publication example (v0.8.0)

Keep the signing key on the build machine. Leave the repository variable `ANDROID_CI_SIGNING` unset. Build and verify as above. On this workstation the cached Gradle fallback is documented in [MOBILE.md](MOBILE.md).

Prepare the exact files once, before testing on a device. Use a fresh output directory per release.

```bash
out=android/app/build/distribution/v0.8.0-build9
mkdir -p "$out"
cp android/app/build/outputs/apk/release/app-release.apk "$out/cantonesing-0.8.0.apk"
zip -qr "$out/cantonesing-0.8.0-web.zip" dist
node scripts/release-notes.mjs 0.8.0 > "$out/release-notes.md"
(cd "$out" && sha256sum cantonesing-0.8.0.apk cantonesing-0.8.0-web.zip > SHA256SUMS.txt && sha256sum -c SHA256SUMS.txt)
```

After acceptance, push the verified commit and its annotated tag to both hosts. Confirm public access, enable Pages with GitHub Actions, then publish using the signed local files.

```bash
gh release create v0.8.0 --verify-tag --title "CantoneSing 0.8.0" --notes-file "$out/release-notes.md" "$out/cantonesing-0.8.0.apk" "$out/cantonesing-0.8.0-web.zip" "$out/SHA256SUMS.txt"
```

The github-pages environment accepts deployments from master only. Deploy manually from master because release events run on tags and cannot deploy to this environment. Once the assets are public and the links on master are correct, run `gh workflow run pages.yml --ref master`. Check the resulting run, verify https://zeedff.github.io/Cantonesing/ and compare an anonymous download against the local SHA256SUMS.txt before sharing the QR code.

## GitHub Actions release

`.github/workflows/release.yml` runs on tags `v*` when the repository variable `ANDROID_CI_SIGNING=true` is set, or on manual dispatch. It verifies, builds the signed APK, creates a web zip, writes `SHA256SUMS.txt`, and publishes a GitHub Release.

Required repository secrets:

| Secret | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | `base64 -w0 release.keystore` |
| `ANDROID_KEYSTORE_PASSWORD` | keystore password |
| `ANDROID_KEY_ALIAS` | `cantonesing` |
| `ANDROID_KEY_PASSWORD` | key password |

Release flow:

```bash
git push origin master
git push origin v0.8.0
```

Then check the Actions run and the release page. The tag must match `package.json` or the workflow fails.

## Gitee mirror (mainland download)

Gitee requires a real-name-verified account for public repositories. Mirror manually for now; automate only after the cadence is stable.

```bash
git push gitee master v0.8.0
```

Then create a Gitee Release for the same tag and upload the same APK, web zip and SHA256SUMS.txt. Do not rebuild for Gitee: the checksum must match GitHub.

## Repository URLs

- GitHub: <https://github.com/Zeedff/Cantonesing>
- Gitee mirror: <https://gitee.com/zeedff/cantone-sing>
- Download page (GitHub Pages): enable Pages with “GitHub Actions” as the source; the workflow deploys `site/`.

Before tagging, confirm no placeholders remain:

```bash
grep -rn "__GITHUB_OWNER__\|__GITEE_OWNER__\|__AFDIAN_ID__" README.md src/ site/ .github/ 2>/dev/null
```

Expected: no output. `FUNDING.yml` stays commented until a donation account exists.

## Signature change warning

Debug and release APKs have different signatures. Installing a release APK over a debug install fails with a signature mismatch; users must uninstall first, which deletes local data. State this in release notes for the first signed build.

## Rollback

- Do not delete or move a published tag.
- If an APK is broken, mark the release as pre-release, add a warning to the notes, and publish a patch (`0.8.1`) with a higher `versionCode`.
- If a release leaks a secret or private file, remove the asset, rotate the secret, and publish a new patch.

## Quick checklist

- [ ] Version/versionCode/CHANGELOG aligned
- [ ] Placeholders replaced
- [ ] `pnpm verify` and `pnpm check:spec` green
- [ ] Signed APK verified with `apksigner`
- [ ] Real-device checklist in [`MOBILE.md`](MOBILE.md) passed
- [ ] GitHub Release assets + `SHA256SUMS.txt` published
- [ ] Gitee mirror tag + same APK uploaded
- [ ] Download page links work
- [ ] STATUS/plan updated and change archived
