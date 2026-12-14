import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  Monitor,
  Moon,
  RotateCcw,
  Smartphone,
  Sun,
  Upload,
} from 'lucide-react';
import { AppPreferences, ThemePreference } from '../types/nexo';
import { PWAInstallButton } from './PWAInstallBanner';

interface SettingsTabProps {
  preferences: AppPreferences;
  onSetPreferences: (patch: Partial<AppPreferences>) => void;
  onResetAll: () => void;
  onExportBackup: () => string;
  onImportBackup: (json: string) => boolean;
  onOpenManual: () => void;
  onShowToast: (msg: string) => void;
}

const CAPACITOR_WORKFLOW = `name: Build Android APK (NEXO Sensorial)
on:
  workflow_dispatch:
  push:
    branches: [ main ]

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17
      - run: npm ci
      - run: npm run build
      - run: npm install @capacitor/core @capacitor/cli @capacitor/android
      - run: npx cap add android || npx cap sync android
      - run: cd android && chmod +x gradlew && ./gradlew assembleDebug
      - uses: actions/upload-artifact@v4
        with:
          name: nexo-sensorial-debug-apk
          path: android/app/build/outputs/apk/debug/app-debug.apk
`;

const LOCAL_APK_SCRIPT = `#!/usr/bin/env bash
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

# 3. Compilar el archivo APK (requiere Android SDK / Java 17)
cd android
./gradlew assembleDebug
echo "APK generado en: android/app/build/outputs/apk/debug/app-debug.apk"
`;

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  preferences,
  onSetPreferences,
  onResetAll,
  onExportBackup,
  onImportBackup,
  onOpenManual,
  onShowToast,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);

  const bubblewrapCmd = `npx @bubblewrap/cli init --manifest=${typeof window !== 'undefined' ? window.location.origin : ''}/manifest.webmanifest && npx @bubblewrap/cli build`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(bubblewrapCmd);
      setCopiedCmd(true);
      onShowToast('Comando copiado al portapapeles');
      setTimeout(() => setCopiedCmd(false), 2000);
    } catch {
      onShowToast('No se pudo copiar automáticamente');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-[#1D2422] dark:text-[#EEF2F0] tracking-tight">
          Ajustes y exportación Android
        </h1>
        <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0] mt-0.5">
          Apariencia, accesibilidad, instalación PWA y compilación APK
        </p>
      </div>

      {/* Manual de usuario en Lectura Fácil */}
      <section className="rounded-2xl bg-white dark:bg-[#182026] border border-[#5C8D76]/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#5C8D76]/15 text-[#5C8D76] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0]">
              Manual de usuario (Lectura fácil)
            </h2>
            <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0]">
              Explicación sencilla paso a paso con lectura en voz alta.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenManual}
          className="min-h-[44px] px-4 rounded-xl bg-[#5C8D76] text-white text-xs font-semibold shrink-0 whitespace-nowrap"
        >
          Abrir manual
        </button>
      </section>

      {/* Tema visual */}
      <section className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-3">
        <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0]">Tema de pantalla</h2>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'light', label: 'Claro', icon: Sun },
              { id: 'dark', label: 'Oscuro', icon: Moon },
              { id: 'system', label: 'Sistema', icon: Monitor },
            ] as { id: ThemePreference; label: string; icon: React.FC<{ className?: string }> }[]
          ).map((item) => {
            const Icon = item.icon;
            const active = preferences.theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSetPreferences({ theme: item.id })}
                className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-1.5 transition ${
                  active
                    ? 'bg-[#1D2422] dark:bg-[#EEF2F0] text-white dark:text-[#11161A] border-transparent'
                    : 'bg-[#F6F8F6] dark:bg-[#202931] text-[#1D2422] dark:text-[#EEF2F0] border-[#E2E6E2] dark:border-[#2D3740]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Preferencias sensoriales y accesibilidad */}
      <section className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-3">
        <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0]">
          Comodidad sensorial
        </h2>

        {(
          [
            {
              key: 'reducedMotion',
              label: 'Reducir animaciones',
              desc: 'Desactiva transiciones de pulso y escala.',
            },
            {
              key: 'applyScreenLensTint',
              label: 'Aplicar tinte Lens sobre esta app',
              desc: 'Suaviza el brillo usando el color del perfil activo.',
            },
            {
              key: 'soundChimesEnabled',
              label: 'Sonido suave al cambiar perfil',
              desc: 'Tono breve de confirmación (Web Audio).',
            },
            {
              key: 'hapticsEnabled',
              label: 'Vibración táctil en móvil',
              desc: 'Usa el motor de vibración de Android si está disponible.',
            },
            {
              key: 'showHardwareSimulator',
              label: 'Mostrar simulador de hardware',
              desc: 'Vista previa de Core, Beacon LED y Lens.',
            },
          ] as { key: keyof AppPreferences; label: string; desc: string }[]
        ).map((item) => {
          const checked = Boolean(preferences[item.key]);
          return (
            <label
              key={item.key}
              className="flex items-center justify-between gap-3 py-1.5 cursor-pointer"
            >
              <div>
                <p className="text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0]">
                  {item.label}
                </p>
                <p className="text-[11px] text-[#5E6B66] dark:text-[#98A6B0]">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onSetPreferences({ [item.key]: e.target.checked })}
                className="w-5 h-5 accent-[#5C8D76] shrink-0"
              />
            </label>
          );
        })}
      </section>

      {/* Instalación directa en Android / iOS */}
      <section className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-3">
        <div className="flex items-center gap-2.5">
          <Smartphone className="w-5 h-5 text-[#5C8D76]" />
          <div>
            <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0]">
              Instalar en móvil (PWA sin conexión)
            </h2>
            <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0]">
              Funciona sin internet en Android e iOS con icono propio en tu pantalla de inicio.
            </p>
          </div>
        </div>
        <PWAInstallButton />
      </section>

      {/* Compilar APK nativo con Capacitor / Bubblewrap */}
      <section className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-3">
        <div>
          <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0]">
            Compilar archivo .APK para Android
          </h2>
          <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0] mt-1 leading-relaxed">
            Este entorno web no incluye el compilador Android SDK/Gradle para generar binarios <code>.apk</code> directamente. El proyecto ya incluye <code>capacitor.config.json</code> y el flujo de compilación para generarlo en tu equipo o en GitHub Actions en 2 minutos:
          </p>
        </div>

        <a
          href="/nexo-sensorial-proyecto.zip"
          download="nexo-sensorial-proyecto.zip"
          onClick={() => onShowToast('Descargando proyecto completo (.zip)')}
          className="w-full min-h-[48px] px-4 rounded-xl bg-[#5C8D76] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95 transition"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>Descargar proyecto completo (.zip)</span>
        </a>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              downloadTextFile('build-android-apk.yml', CAPACITOR_WORKFLOW);
              onShowToast('Descargado workflow GitHub Actions');
            }}
            className="min-h-[44px] px-3 rounded-xl bg-[#F3F5F3] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0] inline-flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Descargar GitHub Action (.yml)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              downloadTextFile('build-apk-local.sh', LOCAL_APK_SCRIPT);
              onShowToast('Descargado script local Capacitor');
            }}
            className="min-h-[44px] px-3 rounded-xl bg-[#F3F5F3] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0] inline-flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Descargar script Capacitor (.sh)</span>
          </button>
        </div>

        <div className="rounded-xl bg-[#F6F8F6] dark:bg-[#13191E] border border-[#E6EAE6] dark:border-[#263038] p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#4B5853] dark:text-[#B4C0C9]">
              Opción rápida TWA (Bubblewrap desde esta URL):
            </span>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="min-h-[32px] px-2.5 rounded-lg bg-white dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-[11px] font-semibold text-[#1D2422] dark:text-[#EEF2F0] inline-flex items-center gap-1"
            >
              {copiedCmd ? <Check className="w-3 h-3 text-[#5C8D76]" /> : <Copy className="w-3 h-3" />}
              <span>{copiedCmd ? 'Copiado' : 'Copiar'}</span>
            </button>
          </div>
          <code className="block text-[11px] font-mono-tabular text-[#4B5853] dark:text-[#98A6B0] break-all">
            {bubblewrapCmd}
          </code>
        </div>
      </section>

      {/* Copia de seguridad de datos */}
      <section className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-3">
        <div>
          <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0]">
            Copia de seguridad personal
          </h2>
          <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0] mt-0.5">
            Guarda o restaura tus perfiles, rutinas, lugares y tarjetas en un archivo JSON privado.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => downloadTextFile('nexo-sensorial-copia.json', onExportBackup())}
            className="min-h-[44px] px-3 rounded-xl bg-[#F3F5F3] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0] inline-flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Exportar copia (.json)</span>
          </button>

          <label className="min-h-[44px] px-3 rounded-xl bg-[#F3F5F3] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0] inline-flex items-center justify-center gap-1.5 cursor-pointer">
            <Upload className="w-4 h-4 shrink-0" />
            <span>Importar copia (.json)</span>
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  if (typeof reader.result === 'string') {
                    onImportBackup(reader.result);
                  }
                };
                reader.readAsText(file);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </section>

      {/* Restablecer datos */}
      <section className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#1D2422] dark:text-[#EEF2F0]">
            Restablecer configuración local
          </p>
          <p className="text-[11px] text-[#5E6B66] dark:text-[#98A6B0]">
            Vuelve a las plantillas, rutinas y tarjetas iniciales.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#F3F5F3] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0] inline-flex items-center gap-1.5 shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restablecer</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[40px] px-3 rounded-xl bg-[#F3F5F3] dark:bg-[#202931] text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0]"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                onResetAll();
                setConfirmReset(false);
              }}
              className="min-h-[40px] px-3 rounded-xl bg-[#C86D51] text-white text-xs font-semibold"
            >
              Confirmar
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
