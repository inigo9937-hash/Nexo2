import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { SensoryProfile } from '../types/nexo';

interface HardwareSimulatorProps {
  profile: SensoryProfile;
  expanded: boolean;
  onToggleExpanded: () => void;
  isAudioPlaying: boolean;
  onToggleAudio: () => void;
}

function kelvinToColor(kelvin: number): string {
  if (kelvin <= 2300) return '#F5BA7A';
  if (kelvin <= 2800) return '#F7D8A8';
  if (kelvin <= 3500) return '#FAE8C8';
  return '#F2F6FA';
}

export const HardwareSimulator: React.FC<HardwareSimulatorProps> = ({
  profile,
  expanded,
  onToggleExpanded,
  isAudioPlaying,
  onToggleAudio,
}) => {
  const beaconColor = kelvinToColor(profile.beacon.kelvin);
  const glowOpacity = Math.max(0.25, profile.beacon.brightness / 100);

  return (
    <section
      aria-label="Simulador de dispositivos NEXO"
      className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: profile.color }}
            aria-hidden="true"
          />
          <p className="text-xs text-[#54615C] dark:text-[#A4B0BA] truncate">
            <strong className="text-[#1D2422] dark:text-[#EEF2F0] font-semibold">Core</strong>{' '}
            simulado ·{' '}
            <strong className="text-[#1D2422] dark:text-[#EEF2F0] font-semibold">Beacon</strong> ·{' '}
            <strong className="text-[#1D2422] dark:text-[#EEF2F0] font-semibold">Lens</strong>
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={isAudioPlaying ? 'Detener sonido ambiental' : 'Reproducir sonido ambiental'}
            className={`min-h-[40px] min-w-[40px] px-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap ${
              isAudioPlaying
                ? 'bg-[#5C8D76] text-white border-[#5C8D76]'
                : 'bg-[#F3F5F3] dark:bg-[#202A32] text-[#1D2422] dark:text-[#EEF2F0] border-[#E2E6E2] dark:border-[#2D3842]'
            }`}
          >
            {isAudioPlaying ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{isAudioPlaying ? 'Sonando' : 'Audio'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleExpanded}
            aria-expanded={expanded}
            className="min-h-[40px] px-3 rounded-xl bg-[#F3F5F3] dark:bg-[#202A32] border border-[#E2E6E2] dark:border-[#2D3842] text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0] hover:opacity-90 transition whitespace-nowrap"
          >
            {expanded ? 'Ocultar' : 'Simulador'}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-[#ECEFEF] dark:border-[#252E36] grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-[#F6F8F6] dark:bg-[#1F2830] p-2.5 flex flex-col items-center justify-center">
            <div className="relative w-9 h-9 flex items-center justify-center mb-1.5">
              {profile.core.pattern !== 'desactivado' && (
                <span
                  className="absolute inset-0 rounded-full anim-gentle-ring"
                  style={{ backgroundColor: profile.color }}
                />
              )}
              <svg
                className="w-5 h-5 text-[#1D2422] dark:text-[#EEF2F0] relative z-10"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <rect x="6" y="4" width="12" height="16" rx="4" />
                <path d="M9 2h6M9 22h6" strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-[11px] font-semibold text-[#1D2422] dark:text-[#EEF2F0]">
              NEXO Core
            </span>
            <span className="text-[10px] text-[#5E6B66] dark:text-[#98A6B0] leading-tight mt-0.5 truncate max-w-full">
              {profile.core.label}
            </span>
          </div>

          <div className="rounded-xl bg-[#F6F8F6] dark:bg-[#1F2830] p-2.5 flex flex-col items-center justify-center">
            <div className="relative w-9 h-9 flex items-center justify-center mb-1.5">
              <span
                className="w-7 h-7 rounded-full transition-all duration-300 border border-black/10 dark:border-white/10"
                style={{
                  backgroundColor: beaconColor,
                  opacity: glowOpacity,
                  boxShadow: `0 0 ${Math.round(profile.beacon.brightness / 6)}px ${beaconColor}`,
                }}
              />
            </div>
            <span className="text-[11px] font-semibold text-[#1D2422] dark:text-[#EEF2F0]">
              Beacon LED
            </span>
            <span className="text-[10px] text-[#5E6B66] dark:text-[#98A6B0] leading-tight mt-0.5 font-mono-tabular">
              {profile.beacon.kelvin}K · {profile.beacon.brightness}%
            </span>
          </div>

          <div className="rounded-xl bg-[#F6F8F6] dark:bg-[#1F2830] p-2.5 flex flex-col items-center justify-center">
            <div className="relative w-9 h-9 flex items-center justify-center mb-1.5">
              <div
                className="w-8 h-5 rounded-md border border-[#8A9691] dark:border-[#5D6A73] flex items-center justify-center transition-colors duration-300"
                style={{
                  backgroundColor: `${profile.color}${Math.round(
                    Math.max(0.12, profile.lens.tintPct / 100) * 255
                  )
                    .toString(16)
                    .padStart(2, '0')}`,
                }}
              >
                <span className="text-[9px] font-bold text-[#1D2422] dark:text-[#EEF2F0] tabular-nums">
                  {profile.lens.tintPct}%
                </span>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#1D2422] dark:text-[#EEF2F0]">
              Lens / Audio
            </span>
            <span className="text-[10px] text-[#5E6B66] dark:text-[#98A6B0] leading-tight mt-0.5 truncate max-w-full tabular-nums">
              {profile.audio.attenuationDb} dB · {profile.audio.focusMode}
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
