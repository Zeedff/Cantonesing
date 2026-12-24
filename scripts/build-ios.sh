#!/usr/bin/env bash
# Run via pnpm ios:ipa, after Capacitor sync. Signing happens on the tester's machine.
set -euo pipefail
cd "$(dirname "$0")/.."
if ! command -v xcodebuild >/dev/null; then
  echo "This step requires macOS and Xcode. Use the iOS workflow from Ubuntu." >&2
  exit 1
fi

work=$(mktemp -d "${TMPDIR:-/tmp}/cantonesing-ios.XXXXXXXX")
trap 'rm -rf "$work"' EXIT
out="$PWD/ios/App/output"
ipa=CantoneSing-ios-unsigned.ipa
mkdir -p "$out" "$work/Payload"

xcodebuild -version
xcodebuild -project ios/App/App.xcodeproj -scheme App \
  -configuration Release -sdk iphoneos -destination 'generic/platform=iOS' \
  -derivedDataPath "$work/DerivedData" \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO \
  CURRENT_PROJECT_VERSION="${GITHUB_RUN_NUMBER:-1}" build

app="$work/Payload/App.app"
ditto "$work/DerivedData/Build/Products/Release-iphoneos/App.app" "$app"
xcrun lipo -verify_arch arm64 "$app/App"
(cd "$work" && zip -qry "$ipa" Payload)
python3 scripts/verify_ipa.py "$work/$ipa" dist
mv "$work/$ipa" "$out/$ipa"
(cd "$out" && shasum -a 256 "$ipa" | tee SHA256SUMS.txt)
