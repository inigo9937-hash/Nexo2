import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Check,
  Plus,
  Shield,
  Sliders,
  Trash2,
  Waves,
  Wind,
  Zap,
} from 'lucide-react';
import { SUPPORT_OPTIONS } from '../data/defaults';
import { SensoryProfile, SupportNeedId, TabId } from '../types/nexo';

interface ControlTabProps {
  profiles: SensoryProfile[];
  activeProfile: SensoryProfile;
  pauseProfileId: string;
  onSelectProfile: (id: string, reason?: string) => void;
  onDeleteProfile: (id: string) => void;
  onSetPauseProfileId: (id: string) => void;
  onOpenCreateProfile: () => void;
  onOpenBreathing: () => void;
  onNavigateTab: (tab: TabId) => void;
}

function getProfileIcon(id: string) {
  switch (id) {
    case 'enfoque':
      return <Activity className="w-5 h-5" />;
    case 'transito':
      return <Shield className="w-5 h-5" />;
    case 'activacion':
      return <Zap className="w-5 h-5" />;
    case 'descompresion':
      return <Waves className="w-5 h-5" />;
    default:
      return <Sliders className="w-5 h-5" />;
  }
}

export const ControlTab: React.FC<ControlTabProps> = ({
  profiles,
  activeProfile,
  pauseProfileId,
  onSelectProfile,
  onDeleteProfile,
  onSetPauseProfileId,
  onOpenCreateProfile,
  onOpenBreathing,
  onNavigateTab,
}) => {
  const [selectedNeed, setSelectedNeed] = useState<SupportNeedId>('');
  const [revealedNeed, setRevealedNeed] = useState<SupportNeedId>('');
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const holdTimerRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);

  const stopHold = () => {
    setIsHolding(false);
    setHoldProgress(0);
    if (holdTimerRef.current) {
      cancelAnimationFrame(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const startHold = () => {
    if (isHolding) return;
    setIsHolding(true);
    holdStartRef.current = performance.now();

    const step = (now: number) => {
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(100, (elapsed / 1000) * 100);
      setHoldProgress(pct);
      if (pct >= 100) {
        stopHold();
        const pauseTarget = profiles.find((p) => p.id === pauseProfileId) || profiles[0];
        if (pauseTarget) {
          onSelectProfile(pauseTarget.id, `Modo pausa aplicado: ${pauseTarget.name}`);
        }
        return;
      }
      holdTimerRef.current = requestAnimationFrame(step);
    };

    holdTimerRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) cancelAnimationFrame(holdTimerRef.current);
    };
  }, []);

  const currentSupport =
    revealedNeed && revealedNeed in SUPPORT_OPTIONS
      ? SUPPORT_OPTIONS[revealedNeed as Exclude<SupportNeedId, ''>]
      : null;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2422] dark:text-[#EEF2F0] tracking-tight text-balance">
            Ajustes rápidos
          </h1>
          <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0] mt-0.5">
            Elige una plantilla o guarda una combinación propia · Simulador de interfaz local
          </p>
        </div>
        <span
          className="text-xs font-semibold px-3 py-1.5 rounded-lg text-white shrink-0 whitespace-nowrap"
          style={{ backgroundColor: activeProfile.color }}
        >
          {activeProfile.name}
        </span>
      </div>

      {/* Selector de estado actual */}
      <section className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-3">
        <div>
          <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0]">
            ¿Qué te vendría bien ahora?
          </h2>
          <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0] mt-1 leading-relaxed">
            Elige según este momento, no según una etiqueta. NEXO no detecta tu estado ni iniciará ejercicios sin que los abras.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
          <select
            id="currentSupportNeed"
            aria-label="Ahora me vendría bien"
            value={selectedNeed}
            onChange={(e) => setSelectedNeed(e.target.value as SupportNeedId)}
            className="w-full min-h-[44px] px-3 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs font-medium text-[#1D2422] dark:text-[#EEF2F0]"
          >
            <option value="">Elige si te apetece (opcional)</option>
            <option value="down">Bajar estímulos</option>
            <option value="up">Activarme un poco</option>
            <option value="move">Explorar movimiento</option>
            <option value="breath">Probar respiración guiada</option>
            <option value="calm">Estoy en calma; no cambiar nada</option>
            <option value="unsure">No lo sé todavía</option>
          </select>

          <button
            type="button"
            onClick={() => setRevealedNeed(selectedNeed)}
            className="min-h-[44px] px-4 rounded-xl bg-[#F3F5F3] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0] hover:bg-[#EAEFEA] dark:hover:bg-[#27313A] transition whitespace-nowrap"
          >
            Ver opciones
          </button>
        </div>

        <p role="status" aria-live="polite" className="text-xs text-[#5E6B66] dark:text-[#98A6B0]">
          {currentSupport ? currentSupport.status : 'No hay nada activo. Puedes dejarlo así.'}
        </p>

        {currentSupport && (
          <div className="space-y-2 pt-1">
            {currentSupport.suggestions.map((sug) => (
              <div
                key={sug.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-[#F6F8F6] dark:bg-[#1F2830] border border-[#E6EAE6] dark:border-[#2B353E]"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#1D2422] dark:text-[#EEF2F0]">
                    {sug.title}
                  </p>
                  <p className="text-[11px] text-[#5E6B66] dark:text-[#98A6B0] mt-0.5">
                    {sug.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (sug.actionType === 'profile' && sug.targetId) {
                      onSelectProfile(sug.targetId);
                    } else if (sug.actionType === 'breathing') {
                      onOpenBreathing();
                    } else if (sug.actionType === 'tab-movement') {
                      onNavigateTab('rutinas');
                    } else if (sug.actionType === 'tab-messages') {
                      onNavigateTab('comunicacion');
                    } else {
                      setRevealedNeed('');
                      setSelectedNeed('');
                    }
                  }}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#5C8D76] text-white text-xs font-semibold shrink-0 whitespace-nowrap"
                >
                  {sug.actionLabel}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Cuadrícula de Perfiles */}
      <section aria-label="Perfiles sensoriales">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {profiles.map((profile) => {
            const isActive = profile.id === activeProfile.id;
            return (
              <div
                key={profile.id}
                className={`relative rounded-2xl bg-white dark:bg-[#182026] border transition-all ${
                  isActive
                    ? 'border-[#1D2422] dark:border-[#EEF2F0] shadow-sm'
                    : 'border-[#E2E6E2] dark:border-[#263038]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectProfile(profile.id)}
                  aria-pressed={isActive}
                  className="w-full h-full p-4 text-left flex flex-col justify-between min-h-[146px] rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5C8D76]"
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: profile.color }}
                    >
                      {getProfileIcon(profile.id)}
                    </span>
                    <span
                      className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs transition ${
                        isActive
                          ? 'bg-[#1D2422] dark:bg-[#EEF2F0] text-white dark:text-[#11161A] border-transparent'
                          : 'border-[#D2D8D3] dark:border-[#34404A] text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="mt-3">
                    <h2 className="text-sm sm:text-base font-bold text-[#1D2422] dark:text-[#EEF2F0] leading-tight">
                      {profile.name}
                    </h2>
                    <p className="text-[11px] text-[#5E6B66] dark:text-[#98A6B0] mt-1 leading-snug line-clamp-2">
                      {profile.subtitle}
                    </p>
                  </div>
                </button>

                {!profile.isDefault && (
                  <button
                    type="button"
                    onClick={() => onDeleteProfile(profile.id)}
                    aria-label={`Eliminar ajuste ${profile.name}`}
                    className="absolute bottom-2.5 right-2.5 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#74827C] hover:text-red-600 dark:hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Crear ajuste propio */}
      <section className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 flex items-center justify-between gap-3">
        <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0] leading-relaxed">
          Las plantillas son solo puntos de partida. Puedes crear combinaciones distintas para lugares, actividades o momentos del día.
        </p>
        <button
          type="button"
          onClick={onOpenCreateProfile}
          className="min-h-[44px] px-4 rounded-xl bg-[#5C8D76] text-white text-xs font-bold shrink-0 inline-flex items-center gap-1.5 whitespace-nowrap hover:opacity-95 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Crear ajuste</span>
        </button>
      </section>

      {/* Respiración guiada (opcional) */}
      <section className="rounded-2xl bg-white dark:bg-[#182026] border border-[#4E7FA6]/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full bg-[#4E7FA6]/15 flex items-center justify-center shrink-0">
            <Wind className="w-5 h-5 text-[#4E7FA6]" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0]">
              Respiración guiada (opcional)
            </p>
            <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0] mt-0.5">
              No se inicia hasta que tú lo elijas.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenBreathing}
          className="min-h-[44px] px-4 rounded-xl bg-[#F3F5F3] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0] whitespace-nowrap hover:opacity-90 transition"
        >
          Abrir ejercicio
        </button>
      </section>

      {/* Botón de pausa mantén 1s */}
      <section className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-2.5">
        <label
          htmlFor="pauseProfileSelect"
          className="block text-xs font-semibold text-[#4B5853] dark:text-[#B4C0C9]"
        >
          Mi botón de pausa aplica este ajuste:
        </label>
        <select
          id="pauseProfileSelect"
          value={pauseProfileId}
          onChange={(e) => onSetPauseProfileId(e.target.value)}
          className="w-full min-h-[44px] px-3 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-sm text-[#1D2422] dark:text-[#EEF2F0]"
        >
          {profiles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault();
              startHold();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              stopHold();
            }
          }}
          aria-describedby="pauseHelpText"
          className="w-full min-h-[56px] rounded-2xl bg-[#F4F7FA] dark:bg-[#1B252E] relative overflow-hidden flex items-center justify-center gap-2.5 font-bold text-sm text-[#1D2422] dark:text-[#EEF2F0] border border-[#4E7FA6]/50 select-none touch-none active:scale-[0.99] transition-transform"
        >
          <div
            className="absolute left-0 top-0 bottom-0 bg-[#4E7FA6]/35 pointer-events-none"
            style={{ width: `${holdProgress}%` }}
          />
          <Shield className="w-5 h-5 text-[#4E7FA6] relative z-10 shrink-0" />
          <span className="relative z-10">
            {isHolding ? 'Manteniendo pausa...' : 'Mantén 1s para activar mi pausa'}
          </span>
        </button>

        <p id="pauseHelpText" className="text-[11px] text-[#5E6B66] dark:text-[#98A6B0]">
          Puedes elegir una combinación distinta en cualquier momento.
        </p>
      </section>
    </div>
  );
};
