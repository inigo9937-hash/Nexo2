import React from 'react';
import { Eye, Headphones, Play, Square, Sun, Vibrate } from 'lucide-react';
import {
  AudioFocusMode,
  HapticPattern,
  SensoryProfile,
  SoundscapeType,
} from '../types/nexo';
import { audioEngine } from '../utils/audioEngine';
import { patternDisplayLabel, triggerHapticPattern } from '../utils/hapticEngine';

interface ChannelsTabProps {
  profile: SensoryProfile;
  isAudioPlaying: boolean;
  applyScreenLensTint: boolean;
  hapticsEnabled: boolean;
  onUpdateProfile: (updater: (current: SensoryProfile) => SensoryProfile) => void;
  onToggleAudio: () => void;
  onStopAudio: () => void;
  onToggleScreenTint: (val: boolean) => void;
  onShowToast: (msg: string) => void;
}

const FOCUS_MODES: AudioFocusMode[] = [
  'Voz clara',
  'Filtro urbano',
  'Ambiente abierto',
  'Ruido rosa suave',
];

const SOUNDSCAPES: { id: SoundscapeType; label: string }[] = [
  { id: 'none', label: 'Silencio' },
  { id: 'pink', label: 'Ruido rosa' },
  { id: 'brown', label: 'Ruido marrón' },
  { id: 'rain', label: 'Lluvia suave' },
  { id: 'harmonic', label: 'Tono cálido' },
];

const HAPTIC_PATTERNS: HapticPattern[] = [
  'pulso-suave',
  'pulso-ancla',
  'ritmico',
  'respiracion',
  'desactivado',
];

export const ChannelsTab: React.FC<ChannelsTabProps> = ({
  profile,
  isAudioPlaying,
  applyScreenLensTint,
  hapticsEnabled,
  onUpdateProfile,
  onToggleAudio,
  onStopAudio,
  onToggleScreenTint,
  onShowToast,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2422] dark:text-[#EEF2F0] tracking-tight">
            Canales sensoriales
          </h1>
          <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0] mt-0.5">
            Ajustando: <strong className="text-[#1D2422] dark:text-[#EEF2F0]">{profile.name}</strong>
          </p>
        </div>
      </div>

      {/* Audio & Paisaje Sonoro */}
      <section className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Headphones className="w-5 h-5 text-[#5C8D76]" />
            <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0]">
              Sonido y paisaje acústico
            </h2>
          </div>
          <button
            type="button"
            onClick={onToggleAudio}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition ${
              isAudioPlaying
                ? 'bg-[#C86D51] text-white'
                : 'bg-[#5C8D76] text-white'
            }`}
          >
            {isAudioPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isAudioPlaying ? 'Detener audio' : 'Reproducir aquí'}</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#4B5853] dark:text-[#B4C0C9]">
            <span>Atenuación simulada</span>
            <span className="font-mono-tabular font-semibold">{profile.audio.attenuationDb} dB</span>
          </div>
          <input
            type="range"
            min={-40}
            max={0}
            step={1}
            value={profile.audio.attenuationDb}
            onChange={(e) => {
              const val = Number(e.target.value);
              onUpdateProfile((c) => ({ ...c, audio: { ...c.audio, attenuationDb: val } }));
            }}
            aria-label="Atenuación sonora en decibelios"
            className="w-full accent-[#5C8D76]"
          />
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-semibold text-[#4B5853] dark:text-[#B4C0C9]">
            Filtro de escucha
          </span>
          <div className="grid grid-cols-2 gap-2">
            {FOCUS_MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() =>
                  onUpdateProfile((c) => ({ ...c, audio: { ...c.audio, focusMode: mode } }))
                }
                className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold border transition ${
                  profile.audio.focusMode === mode
                    ? 'bg-[#1D2422] dark:bg-[#EEF2F0] text-white dark:text-[#11161A] border-transparent'
                    : 'bg-[#F6F8F6] dark:bg-[#202931] text-[#1D2422] dark:text-[#EEF2F0] border-[#E2E6E2] dark:border-[#2D3740]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-semibold text-[#4B5853] dark:text-[#B4C0C9]">
            Generador sonoro local (Web Audio)
          </span>
          <div className="flex flex-wrap gap-2">
            {SOUNDSCAPES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  onUpdateProfile((c) => ({ ...c, audio: { ...c.audio, soundscape: s.id } }));
                  if (isAudioPlaying) {
                    if (s.id === 'none') {
                      onStopAudio();
                    } else {
                      audioEngine.start(s.id, profile.audio.volume);
                    }
                  }
                }}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border transition ${
                  profile.audio.soundscape === s.id
                    ? 'bg-[#5C8D76] text-white border-[#5C8D76]'
                    : 'bg-[#F6F8F6] dark:bg-[#202931] text-[#1D2422] dark:text-[#EEF2F0] border-[#E2E6E2] dark:border-[#2D3740]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#4B5853] dark:text-[#B4C0C9]">
            <span>Volumen del sonido ambiental</span>
            <span className="font-mono-tabular font-semibold">{profile.audio.volume}%</span>
          </div>
          <input
            type="range"
            min={5}
            max={100}
            value={profile.audio.volume}
            onChange={(e) => {
              const vol = Number(e.target.value);
              audioEngine.updateVolume(vol);
              onUpdateProfile((c) => ({ ...c, audio: { ...c.audio, volume: vol } }));
            }}
            aria-label="Volumen sonido ambiental"
            className="w-full accent-[#5C8D76]"
          />
        </div>
      </section>

      {/* Luz & Lens */}
      <section className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Sun className="w-5 h-5 text-[#D49A42]" />
            <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0]">
              Luz Beacon y filtro Lens
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onToggleScreenTint(!applyScreenLensTint)}
            className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition ${
              applyScreenLensTint
                ? 'bg-[#4E7FA6] text-white border-[#4E7FA6]'
                : 'bg-[#F6F8F6] dark:bg-[#202931] text-[#1D2422] dark:text-[#EEF2F0] border-[#E2E6E2] dark:border-[#2D3740]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{applyScreenLensTint ? 'Tinte en pantalla: Sí' : 'Probar tinte aquí'}</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#4B5853] dark:text-[#B4C0C9]">
            <span>Temperatura de color (Beacon)</span>
            <span className="font-mono-tabular font-semibold">{profile.beacon.kelvin}K</span>
          </div>
          <input
            type="range"
            min={2000}
            max={5500}
            step={100}
            value={profile.beacon.kelvin}
            onChange={(e) => {
              const kelvin = Number(e.target.value);
              onUpdateProfile((c) => ({ ...c, beacon: { ...c.beacon, kelvin } }));
            }}
            aria-label="Temperatura de color"
            className="w-full accent-[#D49A42]"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#4B5853] dark:text-[#B4C0C9]">
            <span>Brillo Beacon</span>
            <span className="font-mono-tabular font-semibold">{profile.beacon.brightness}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={profile.beacon.brightness}
            onChange={(e) => {
              const brightness = Number(e.target.value);
              onUpdateProfile((c) => ({ ...c, beacon: { ...c.beacon, brightness } }));
            }}
            aria-label="Brillo Beacon"
            className="w-full accent-[#D49A42]"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#4B5853] dark:text-[#B4C0C9]">
            <span>Opacidad de filtro visual (Lens)</span>
            <span className="font-mono-tabular font-semibold">{profile.lens.tintPct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={85}
            value={profile.lens.tintPct}
            onChange={(e) => {
              const tintPct = Number(e.target.value);
              onUpdateProfile((c) => ({ ...c, lens: { ...c.lens, tintPct } }));
            }}
            aria-label="Tinte Lens"
            className="w-full accent-[#4E7FA6]"
          />
        </div>
      </section>

      {/* Tacto Core */}
      <section className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Vibrate className="w-5 h-5 text-[#4E7FA6]" />
            <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0]">
              Tacto y vibración (Core)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              const ok = triggerHapticPattern(
                profile.core.pattern,
                profile.core.intensity,
                hapticsEnabled
              );
              onShowToast(
                ok
                  ? `Pulso enviado: ${profile.core.label}`
                  : 'Este navegador no soporta vibración física'
              );
            }}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#F3F5F3] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0]"
          >
            Probar pulso
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {HAPTIC_PATTERNS.map((pat) => (
            <button
              key={pat}
              type="button"
              onClick={() =>
                onUpdateProfile((c) => ({
                  ...c,
                  core: {
                    ...c.core,
                    pattern: pat,
                    label: patternDisplayLabel(pat),
                  },
                }))
              }
              className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border transition ${
                profile.core.pattern === pat
                  ? 'bg-[#1D2422] dark:bg-[#EEF2F0] text-white dark:text-[#11161A] border-transparent'
                  : 'bg-[#F6F8F6] dark:bg-[#202931] text-[#1D2422] dark:text-[#EEF2F0] border-[#E2E6E2] dark:border-[#2D3740]'
              }`}
            >
              {patternDisplayLabel(pat)}
            </button>
          ))}
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#4B5853] dark:text-[#B4C0C9]">
            <span>Intensidad háptica</span>
            <span className="font-mono-tabular font-semibold">{profile.core.intensity}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={profile.core.intensity}
            onChange={(e) => {
              const intensity = Number(e.target.value);
              onUpdateProfile((c) => ({ ...c, core: { ...c.core, intensity } }));
            }}
            aria-label="Intensidad háptica"
            className="w-full accent-[#4E7FA6]"
          />
        </div>
      </section>
    </div>
  );
};
