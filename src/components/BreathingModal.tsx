import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, X } from 'lucide-react';
import { BREATHING_PRESETS } from '../data/defaults';
import { audioEngine } from '../utils/audioEngine';
import { triggerHapticPattern } from '../utils/hapticEngine';

interface BreathingModalProps {
  open: boolean;
  onClose: () => void;
  soundChimesEnabled: boolean;
  hapticsEnabled: boolean;
}

type Phase = 'inhale' | 'hold' | 'exhale' | 'holdAfter';

const PHASE_LABELS: Record<Phase, string> = {
  inhale: 'Inhala despacio',
  hold: 'Mantén suave',
  exhale: 'Suelta el aire',
  holdAfter: 'Pausa vacía',
};

export const BreathingModal: React.FC<BreathingModalProps> = ({
  open,
  onClose,
  soundChimesEnabled,
  hapticsEnabled,
}) => {
  const [presetId, setPresetId] = useState(BREATHING_PRESETS[0].id);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<Phase>('inhale');
  const [secondsLeft, setSecondsLeft] = useState(BREATHING_PRESETS[0].inhale);
  const [cycles, setCycles] = useState(0);

  const preset = BREATHING_PRESETS.find((p) => p.id === presetId) || BREATHING_PRESETS[0];

  useEffect(() => {
    if (!open) {
      setRunning(false);
      setPhase('inhale');
      setSecondsLeft(preset.inhale);
      setCycles(0);
    }
  }, [open, preset.inhale]);

  useEffect(() => {
    if (!running) return;

    const timer = setTimeout(() => {
      if (secondsLeft > 1) {
        setSecondsLeft((prev) => prev - 1);
        return;
      }

      let nextPhase: Phase = 'inhale';
      if (phase === 'inhale') {
        nextPhase = preset.hold > 0 ? 'hold' : 'exhale';
      } else if (phase === 'hold') {
        nextPhase = 'exhale';
      } else if (phase === 'exhale') {
        if (preset.holdAfter > 0) {
          nextPhase = 'holdAfter';
        } else {
          nextPhase = 'inhale';
          setCycles((c) => c + 1);
        }
      } else {
        nextPhase = 'inhale';
        setCycles((c) => c + 1);
      }

      setPhase(nextPhase);
      setSecondsLeft(preset[nextPhase]);
      if (soundChimesEnabled) {
        audioEngine.playGentleChime(nextPhase === 'inhale' ? 432 : nextPhase === 'exhale' ? 360 : 396);
      }
      if (hapticsEnabled) {
        triggerHapticPattern('pulso-suave', 30, true);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [running, secondsLeft, phase, preset, soundChimesEnabled, hapticsEnabled]);

  if (!open) return null;

  const scaleClass =
    !running
      ? 'scale-95'
      : phase === 'inhale' || phase === 'hold'
        ? 'scale-110'
        : 'scale-75';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="breathing-modal-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#2A343D] p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="breathing-modal-title"
              className="text-lg font-bold text-[#1D2422] dark:text-[#EEF2F0]"
            >
              Respiración guiada
            </h2>
            <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0] mt-0.5">
              A tu ritmo · puedes pausar en cualquier segundo
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ejercicio de respiración"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5E6B66] dark:text-[#98A6B0] hover:bg-[#F1F4F1] dark:hover:bg-[#222B33]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <label htmlFor="breathingPresetSelect" className="block text-xs font-semibold text-[#4B5853] dark:text-[#B4C0C9]">
            Ritmo
          </label>
          <select
            id="breathingPresetSelect"
            value={presetId}
            onChange={(e) => {
              const next = BREATHING_PRESETS.find((p) => p.id === e.target.value) || BREATHING_PRESETS[0];
              setRunning(false);
              setPresetId(next.id);
              setPhase('inhale');
              setSecondsLeft(next.inhale);
            }}
            className="w-full min-h-[44px] px-3 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-sm text-[#1D2422] dark:text-[#EEF2F0]"
          >
            {BREATHING_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0]">{preset.description}</p>
        </div>

        <div className="py-4 flex flex-col items-center justify-center">
          <div className="relative w-44 h-44 flex items-center justify-center">
            <div
              className={`absolute inset-0 rounded-full bg-[#4E7FA6]/20 transition-transform duration-1000 ease-out ${scaleClass}`}
            />
            <div
              className={`w-32 h-32 rounded-full bg-[#4E7FA6] text-white flex flex-col items-center justify-center shadow-lg transition-transform duration-1000 ease-out ${scaleClass}`}
            >
              <span className="text-3xl font-bold font-mono-tabular">{secondsLeft}</span>
              <span className="text-xs font-medium mt-1 opacity-90">
                {running ? PHASE_LABELS[phase] : 'Listo'}
              </span>
            </div>
          </div>
          <p className="mt-4 text-xs text-[#5E6B66] dark:text-[#98A6B0] tabular-nums">
            Ciclos completados: <strong className="text-[#1D2422] dark:text-[#EEF2F0]">{cycles}</strong>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              if (!running && soundChimesEnabled) {
                audioEngine.playGentleChime(432);
              }
              setRunning((r) => !r);
            }}
            className="min-h-[48px] rounded-xl bg-[#4E7FA6] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95 transition"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{running ? 'Pausar' : 'Iniciar'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setPhase('inhale');
              setSecondsLeft(preset.inhale);
              setCycles(0);
            }}
            className="min-h-[48px] rounded-xl bg-[#F3F5F3] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-[#1D2422] dark:text-[#EEF2F0] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reiniciar</span>
          </button>
        </div>
      </div>
    </div>
  );
};
