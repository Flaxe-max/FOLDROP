#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export COCOAPODS_DISABLE_STATS=true
export CI=true

npm ci --prefer-offline --no-audit --no-fund --include=dev
node build.cjs
node --test tests/physics.cjs
# cap add already copies the game, registers Haptics and runs pod install.
if [[ -d ios/App ]]; then
  ./node_modules/.bin/cap sync ios
else
  ./node_modules/.bin/cap add ios
fi
node native.cjs ios
test -f ios/App/Pods/Manifest.lock || (cd ios/App && pod install)
grep -q CapacitorHaptics ios/App/Pods/Manifest.lock

work="$(mktemp -d "${TMPDIR:-/tmp}/foldrop.XXXXXXXX")"
xcodebuild -quiet -workspace ios/App/App.xcworkspace -scheme App \
  -sdk iphoneos -configuration Release -destination 'generic/platform=iOS' \
  -derivedDataPath "$work/build" CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO \
  ARCHS=arm64 COMPILER_INDEX_STORE_ENABLE=NO DEBUG_INFORMATION_FORMAT=dwarf \
  SWIFT_OPTIMIZATION_LEVEL=-Onone SWIFT_COMPILATION_MODE=incremental \
  GCC_OPTIMIZATION_LEVEL=0 build
app="$work/build/Build/Products/Release-iphoneos/App.app"
test -s "$app/App"
cmp www/index.html "$app/public/index.html"
mkdir "$work/Payload"
mv "$app" "$work/Payload/App.app"
(cd "$work" && zip -qry -1 FOLDROP-unsigned.ipa Payload)
unzip -tq "$work/FOLDROP-unsigned.ipa"
cp "$work/FOLDROP-unsigned.ipa" ./FOLDROP-unsigned.ipa
ls -lh FOLDROP-unsigned.ipa
