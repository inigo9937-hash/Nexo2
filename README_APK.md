# NEXO Sensorial — Compilar APK para Android

Este paquete contiene el código completo de la app **NEXO Sensorial** (React + Vite + PWA + configuración de Capacitor).

## Opción 1: Compilar el APK automáticamente en GitHub (sin instalar Android Studio)
1. Sube esta carpeta a un repositorio en GitHub (rama `main`).
2. Ve a la pestaña **Actions** en GitHub y ejecuta el flujo **Build Android APK (NEXO Sensorial)** (ya incluido en `.github/workflows/build-android-apk.yml`).
3. Al finalizar (~2 minutos), descarga el artefacto `nexo-sensorial-debug-apk` con el archivo `app-debug.apk`.

## Opción 2: Compilar el APK en tu ordenador
Requisitos: Node.js 20+, Java 17 y Android SDK (Android Studio).

```bash
chmod +x build-apk-local.sh
./build-apk-local.sh
```

El archivo instalable quedará en:
`android/app/build/outputs/apk/debug/app-debug.apk`
