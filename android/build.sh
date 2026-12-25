#!/usr/bin/env bash
# Đóng gói app web thành APK bằng công cụ có sẵn trong Android SDK, không cần Gradle.
# Dùng: ANDROID_HOME=... android/build.sh   ->   android/build/cv-revision.apk
set -euo pipefail
cd "$(dirname "$0")"

TOOLS=$(ls -d "$ANDROID_HOME"/build-tools/*/ | grep -E '/[0-9.]+/$' | sort -V | tail -1)
JAR=$(ls "$ANDROID_HOME"/platforms/android-*/android.jar | grep -E 'android-[0-9.]+/' | sort -V | tail -1)
CODE=$(git rev-list --count HEAD)
PKG=io/github/phuockhanhle/cvrevision
echo "build-tools: $TOOLS  platform: $JAR  version: $CODE"

rm -rf build && mkdir -p build/assets/www build/gen/$PKG build/classes build/dex
cp -r ../index.html ../app.js ../parse.js ../style.css ../icons ../questions build/assets/www/
echo "package io.github.phuockhanhle.cvrevision; class BuildInfo { static final String VERSION = \"$CODE\"; }" > build/gen/$PKG/BuildInfo.java

"${TOOLS}aapt2" compile --dir res -o build/res.zip
"${TOOLS}aapt2" link -I "$JAR" --manifest AndroidManifest.xml --java build/gen -A build/assets \
  --min-sdk-version 30 --target-sdk-version 34 --version-code "$CODE" --version-name "1.$CODE" \
  -o build/app.apk build/res.zip
javac -encoding UTF-8 -nowarn -source 17 -target 17 -classpath "$JAR" -d build/classes src/MainActivity.java build/gen/$PKG/*.java
"${TOOLS}d8" --release --min-api 30 --lib "$JAR" --output build/dex $(find build/classes -name '*.class')
(cd build/dex && zip -q ../app.apk classes.dex)
"${TOOLS}zipalign" -f -p 4 build/app.apk build/aligned.apk
# debug.keystore giữ nguyên giữa các lần build, để bản mới cài đè được lên bản cũ mà không mất tiến độ
"${TOOLS}apksigner" sign --ks debug.keystore --ks-pass pass:android --key-pass pass:android --out build/cv-revision.apk build/aligned.apk
"${TOOLS}apksigner" verify --print-certs build/cv-revision.apk | head -2
ls -l build/cv-revision.apk
