#!/usr/bin/env bash
set -euo pipefail

# 1. Instalar dependencias y compilar la web
npm install
npm run build

# 2. Empaquetar en proyecto Android con Capacitor
npm install @capacitor/core @capacitor/cli @capacitor/android
if [ ! -d "android" ]; then
  npx cap add android
else
  npx cap sync android
fi

# 3. Compilar el archivo APK (requiere Android SDK y Java 17)
cd android
chmod +x gradlew
./gradlew assembleDebug
echo "APK generado en: android/app/build/outputs/apk/debug/app-debug.apk"
