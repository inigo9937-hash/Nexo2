import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl bg-[#5C8D76] text-white text-xs font-semibold hover:opacity-95 transition whitespace-nowrap shrink-0'
            : 'w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#5C8D76] text-white text-sm font-semibold hover:opacity-95 transition whitespace-nowrap'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Instalar en Android</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border border-[#D4DBD6] dark:border-[#2C363F] bg-white dark:bg-[#1E262E] text-[#1D2422] dark:text-[#EEF2F0] text-xs font-semibold hover:bg-[#EEF2EE] dark:hover:bg-[#252E37] transition whitespace-nowrap shrink-0'
            : 'w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#D4DBD6] dark:border-[#2C363F] bg-white dark:bg-[#1E262E] text-[#1D2422] dark:text-[#EEF2F0] text-sm font-semibold hover:bg-[#EEF2EE] dark:hover:bg-[#252E37] transition whitespace-nowrap'
        }
      >
        <Smartphone className="w-4 h-4 shrink-0" />
        <span>{isIOS ? 'Instalar en iOS' : 'Instalar App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#2A333C] p-5 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h3
                id="pwa-guide-title"
                className="text-base font-bold text-[#1D2422] dark:text-[#EEF2F0]"
              >
                {isIOS ? 'Instalar en iPhone / iPad' : 'Instalar en Android o Escritorio'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Cerrar guía de instalación"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#5E6B66] dark:text-[#98A6B0] hover:bg-[#EEF2EE] dark:hover:bg-[#252E37]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {isIOS ? (
              <ol className="text-sm text-[#4B5853] dark:text-[#B4C0C9] space-y-2 list-decimal pl-5 leading-relaxed">
                <li>Abre esta app en Safari y pulsa el botón <strong>Compartir</strong>.</li>
                <li>Desplázate y selecciona <strong>Añadir a pantalla de inicio</strong>.</li>
                <li>Pulsa <strong>Añadir</strong> para usar NEXO en modo pantalla completa.</li>
              </ol>
            ) : (
              <ol className="text-sm text-[#4B5853] dark:text-[#B4C0C9] space-y-2 list-decimal pl-5 leading-relaxed">
                <li>Abre esta URL en <strong>Chrome</strong> o <strong>Edge</strong> en tu Android.</li>
                <li>Pulsa el menú del navegador (tres puntos) y elige <strong>Instalar aplicación</strong> o <strong>Añadir a pantalla de inicio</strong>.</li>
                <li>Si necesitas un archivo <code>.apk</code> instalable sin navegador, ve a la pestaña <strong>Ajustes</strong> para descargar el proyecto Capacitor listo para compilar.</li>
              </ol>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-[#5C8D76] text-white text-sm font-semibold"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#D49A42] px-3 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Modo sin conexión · Datos locales activos</span>
    </div>
  );
};
