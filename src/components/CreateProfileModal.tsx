import React, { useState } from 'react';
import { X } from 'lucide-react';
import { HapticPattern, SensoryProfile, SoundscapeType } from '../types/nexo';
import { patternDisplayLabel } from '../utils/hapticEngine';

interface CreateProfileModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (profile: SensoryProfile) => void;
}

const SWATCH_COLORS = ['#5C8D76', '#4E7FA6', '#D49A42', '#C86D51', '#6E7F8D', '#7A6F9B'];

export const CreateProfileModal: React.FC<CreateProfileModalProps> = ({
  open,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [color, setColor] = useState(SWATCH_COLORS[0]);
  const [pattern, setPattern] = useState<HapticPattern>('pulso-suave');
  const [kelvin, setKelvin] = useState(2700);
  const [brightness, setBrightness] = useState(45);
  const [tintPct, setTintPct] = useState(40);
  const [attenuationDb, setAttenuationDb] = useState(-22);
  const [soundscape, setSoundscape] = useState<SoundscapeType>('pink');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    const newProfile: SensoryProfile = {
      id: `custom-${Date.now()}`,
      name: trimmed,
      subtitle: subtitle.trim() || 'Ajuste propio guardado en este dispositivo',
      color,
      isDefault: false,
      core: {
        pattern,
        intensity: 40,
        label: patternDisplayLabel(pattern),
      },
      beacon: {
        kelvin,
        brightness,
      },
      lens: {
        tintPct,
      },
      audio: {
        attenuationDb,
        focusMode: attenuationDb <= -28 ? 'Filtro urbano' : 'Voz clara',
        soundscape,
        volume: 30,
      },
    };
    onSave(newProfile);
    setName('');
    setSubtitle('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-profile-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#2A343D] p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h2 id="create-profile-title" className="text-lg font-bold text-[#1D2422] dark:text-[#EEF2F0]">
            Crear ajuste propio
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5E6B66] dark:text-[#98A6B0]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profileName" className="block text-xs font-semibold text-[#4B5853] dark:text-[#B4C0C9]">
            Nombre del ajuste
          </label>
          <input
            id="profileName"
            type="text"
            required
            maxLength={32}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Lectura en tren, Oficina tarde..."
            className="w-full min-h-[44px] px-3 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-sm text-[#1D2422] dark:text-[#EEF2F0]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profileSub" className="block text-xs font-semibold text-[#4B5853] dark:text-[#B4C0C9]">
            Nota breve (opcional)
          </label>
          <input
            id="profileSub"
            type="text"
            maxLength={60}
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="Ej. Luz tibia y atenuación media"
            className="w-full min-h-[44px] px-3 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-sm text-[#1D2422] dark:text-[#EEF2F0]"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-semibold text-[#4B5853] dark:text-[#B4C0C9]">Color identificativo</span>
          <div className="flex items-center gap-2.5">
            {SWATCH_COLORS.map((swatch) => (
              <button
                key={swatch}
                type="button"
                onClick={() => setColor(swatch)}
                aria-label={`Color ${swatch}`}
                className={`w-9 h-9 rounded-full transition-transform ${
                  color === swatch ? 'ring-2 ring-offset-2 ring-[#1D2422] dark:ring-white scale-105' : ''
                }`}
                style={{ backgroundColor: swatch }}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="newPattern" className="block text-xs font-semibold text-[#4B5853] dark:text-[#B4C0C9]">
              Tacto Core
            </label>
            <select
              id="newPattern"
              value={pattern}
              onChange={(e) => setPattern(e.target.value as HapticPattern)}
              className="w-full min-h-[44px] px-2.5 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs text-[#1D2422] dark:text-[#EEF2F0]"
            >
              <option value="pulso-suave">Pulso suave</option>
              <option value="pulso-ancla">Pulso ancla</option>
              <option value="ritmico">Rítmico suave</option>
              <option value="respiracion">Pausa lenta</option>
              <option value="desactivado">Desactivado</option>
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="newSoundscape" className="block text-xs font-semibold text-[#4B5853] dark:text-[#B4C0C9]">
              Paisaje sonoro
            </label>
            <select
              id="newSoundscape"
              value={soundscape}
              onChange={(e) => setSoundscape(e.target.value as SoundscapeType)}
              className="w-full min-h-[44px] px-2.5 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs text-[#1D2422] dark:text-[#EEF2F0]"
            >
              <option value="none">Silencio</option>
              <option value="pink">Ruido rosa</option>
              <option value="brown">Ruido marrón</option>
              <option value="rain">Lluvia suave</option>
              <option value="harmonic">Armónico cálido</option>
            </select>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex justify-between text-xs text-[#4B5853] dark:text-[#B4C0C9]">
            <span>Temperatura luz</span>
            <span className="font-mono-tabular font-semibold">{kelvin}K</span>
          </div>
          <input
            type="range"
            min={2000}
            max={5000}
            step={100}
            value={kelvin}
            onChange={(e) => setKelvin(Number(e.target.value))}
            className="w-full accent-[#5C8D76]"
          />

          <div className="flex justify-between text-xs text-[#4B5853] dark:text-[#B4C0C9]">
            <span>Brillo Beacon / Tinte Lens</span>
            <span className="font-mono-tabular font-semibold">{brightness}% / {tintPct}%</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="range"
              min={5}
              max={100}
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              aria-label="Brillo Beacon"
              className="w-full accent-[#5C8D76]"
            />
            <input
              type="range"
              min={0}
              max={85}
              value={tintPct}
              onChange={(e) => setTintPct(Number(e.target.value))}
              aria-label="Tinte Lens"
              className="w-full accent-[#5C8D76]"
            />
          </div>

          <div className="flex justify-between text-xs text-[#4B5853] dark:text-[#B4C0C9]">
            <span>Atenuación sonora</span>
            <span className="font-mono-tabular font-semibold">{attenuationDb} dB</span>
          </div>
          <input
            type="range"
            min={-40}
            max={0}
            step={1}
            value={attenuationDb}
            onChange={(e) => setAttenuationDb(Number(e.target.value))}
            className="w-full accent-[#5C8D76]"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[48px] rounded-xl bg-[#F3F5F3] dark:bg-[#202931] text-sm font-semibold text-[#1D2422] dark:text-[#EEF2F0]"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex-1 min-h-[48px] rounded-xl bg-[#5C8D76] text-white text-sm font-semibold"
          >
            Guardar ajuste
          </button>
        </div>
      </form>
    </div>
  );
};
