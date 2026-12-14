import React, { useEffect, useRef, useState } from 'react';
import { Clock, Footprints, Pause, Play, Plus, Square, Trash2 } from 'lucide-react';
import { MovementSession, RoutineItem, SensoryProfile } from '../types/nexo';
import { audioEngine } from '../utils/audioEngine';

interface RoutinesTabProps {
  routines: RoutineItem[];
  profiles: SensoryProfile[];
  movements: MovementSession[];
  soundChimesEnabled: boolean;
  onToggleRoutine: (id: string) => void;
  onAddRoutine: (routine: RoutineItem) => void;
  onDeleteRoutine: (id: string) => void;
  onSelectProfile: (id: string, reason?: string) => void;
  onLogMovement: (session: MovementSession) => void;
}

export const RoutinesTab: React.FC<RoutinesTabProps> = ({
  routines,
  profiles,
  movements,
  soundChimesEnabled,
  onToggleRoutine,
  onAddRoutine,
  onDeleteRoutine,
  onSelectProfile,
  onLogMovement,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('10:00');
  const [durationMin, setDurationMin] = useState(20);
  const [profileId, setProfileId] = useState(profiles[0]?.id || 'enfoque');
  const [notes, setNotes] = useState('');

  // Active gentle routine timer
  const [activeRoutineId, setActiveRoutineId] = useState<string | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [timerPaused, setTimerPaused] = useState(false);

  // Gentle movement / step explorer
  const [sensorActive, setSensorActive] = useState(false);
  const [liveSteps, setLiveSteps] = useState(0);
  const lastPeakRef = useRef(0);

  useEffect(() => {
    if (!activeRoutineId || timerPaused) return;
    const t = setTimeout(() => {
      if (secondsRemaining <= 1) {
        setActiveRoutineId(null);
        setSecondsRemaining(0);
        if (soundChimesEnabled) audioEngine.playGentleChime(432);
      } else {
        setSecondsRemaining((prev) => prev - 1);
      }
    }, 1000);
    return () => clearTimeout(t);
  }, [activeRoutineId, timerPaused, secondsRemaining, soundChimesEnabled]);

  useEffect(() => {
    if (!sensorActive) return;

    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc) return;
      const mag = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2);
      const now = Date.now();
      if (mag > 12.2 && now - lastPeakRef.current > 380) {
        lastPeakRef.current = now;
        setLiveSteps((s) => s + 1);
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [sensorActive]);

  const startRoutineTimer = (routine: RoutineItem) => {
    setActiveRoutineId(routine.id);
    setSecondsRemaining(routine.durationMin * 60);
    setTimerPaused(false);
    onSelectProfile(routine.profileId, `Rutina iniciada: ${routine.title}`);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddRoutine({
      id: `r-${Date.now()}`,
      title: title.trim(),
      time,
      durationMin,
      profileId,
      enabled: true,
      notes: notes.trim() || 'Transición suave personalizada.',
    });
    setTitle('');
    setNotes('');
    setShowForm(false);
  };

  const formatMMSS = (totalSec: number) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const activeRoutine = routines.find((r) => r.id === activeRoutineId);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2422] dark:text-[#EEF2F0] tracking-tight">
            Rutinas y movimiento
          </h1>
          <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0] mt-0.5">
            Bloques predecibles y pausas de movimiento sin presión
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="min-h-[44px] px-3.5 rounded-xl bg-[#5C8D76] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? 'Cerrar' : 'Nueva rutina'}</span>
        </button>
      </div>

      {/* Temporizador activo si hay rutina en marcha */}
      {activeRoutine && (
        <section className="rounded-2xl bg-[#1D2422] dark:bg-[#232D36] text-white p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-white/75 truncate">En curso · {activeRoutine.title}</p>
            <p className="text-2xl font-bold font-mono-tabular mt-0.5">
              {formatMMSS(secondsRemaining)}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTimerPaused((p) => !p)}
              aria-label={timerPaused ? 'Reanudar bloque' : 'Pausar bloque'}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/15 flex items-center justify-center"
            >
              {timerPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setActiveRoutineId(null)}
              aria-label="Finalizar bloque"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/15 flex items-center justify-center"
            >
              <Square className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-3"
        >
          <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0]">Añadir rutina</h2>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nombre del bloque (ej. Lectura antes de dormir)"
            className="w-full min-h-[44px] px-3 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-sm text-[#1D2422] dark:text-[#EEF2F0]"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              aria-label="Hora"
              className="min-h-[44px] px-2.5 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs font-mono-tabular text-[#1D2422] dark:text-[#EEF2F0]"
            />
            <input
              type="number"
              min={1}
              max={180}
              value={durationMin}
              onChange={(e) => setDurationMin(Number(e.target.value))}
              aria-label="Duración en minutos"
              className="min-h-[44px] px-2.5 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs font-mono-tabular text-[#1D2422] dark:text-[#EEF2F0]"
            />
            <select
              value={profileId}
              onChange={(e) => setProfileId(e.target.value)}
              aria-label="Perfil asociado"
              className="min-h-[44px] px-2 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs text-[#1D2422] dark:text-[#EEF2F0]"
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Nota breve (opcional)"
            className="w-full min-h-[44px] px-3 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs text-[#1D2422] dark:text-[#EEF2F0]"
          />
          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#5C8D76] text-white text-xs font-semibold"
          >
            Guardar rutina
          </button>
        </form>
      )}

      {/* Lista de rutinas */}
      <section className="space-y-2.5">
        {routines.map((routine) => {
          const prof = profiles.find((p) => p.id === routine.profileId);
          return (
            <div
              key={routine.id}
              className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#5E6B66] dark:text-[#98A6B0] font-mono-tabular">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>{routine.time}</span>
                  <span aria-hidden="true">·</span>
                  <span>{routine.durationMin} min</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-sans font-semibold text-[#1D2422] dark:text-[#EEF2F0]">
                    {prof?.name || 'Ajuste'}
                  </span>
                </div>
                <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0]">
                  {routine.title}
                </h2>
                <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0]">{routine.notes}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startRoutineTimer(routine)}
                  className="min-h-[40px] px-3 rounded-xl bg-[#F3F5F3] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0] inline-flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Iniciar</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleRoutine(routine.id)}
                  aria-pressed={routine.enabled}
                  className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold transition ${
                    routine.enabled
                      ? 'bg-[#5C8D76]/15 text-[#3B6652] dark:text-[#89BCA3]'
                      : 'bg-[#F3F5F3] dark:bg-[#202931] text-[#6E7B76] dark:text-[#87959F]'
                  }`}
                >
                  {routine.enabled ? 'Activa' : 'Pausada'}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteRoutine(routine.id)}
                  aria-label={`Eliminar rutina ${routine.title}`}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#7B8883] hover:text-red-600 dark:hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Explorador de movimiento */}
      <section className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Footprints className="w-5 h-5 text-[#5C8D76]" />
            <div>
              <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0]">
                Movimiento libre y pasos
              </h2>
              <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0]">
                Sin metas obligatorias · para descargar tensión
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={async () => {
              if (!sensorActive && typeof DeviceMotionEvent !== 'undefined') {
                const reqPerm = (DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> })
                  .requestPermission;
                if (typeof reqPerm === 'function') {
                  try {
                    const res = await reqPerm();
                    if (res !== 'granted') return;
                  } catch {
                    return;
                  }
                }
              }
              setSensorActive((s) => !s);
            }}
            className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border transition whitespace-nowrap ${
              sensorActive
                ? 'bg-[#5C8D76] text-white border-[#5C8D76]'
                : 'bg-[#F3F5F3] dark:bg-[#202931] text-[#1D2422] dark:text-[#EEF2F0] border-[#E2E6E2] dark:border-[#2D3740]'
            }`}
          >
            {sensorActive ? 'Sensor activo' : 'Activar sensor'}
          </button>
        </div>

        <div className="flex items-center justify-between p-3 rounded-xl bg-[#F6F8F6] dark:bg-[#1F2830]">
          <span className="text-xs text-[#5E6B66] dark:text-[#98A6B0]">Pasos en esta sesión</span>
          <span className="text-lg font-bold font-mono-tabular text-[#1D2422] dark:text-[#EEF2F0]">
            {liveSteps}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              setLiveSteps((s) => s + 50);
              onLogMovement({
                id: `m-${Date.now()}`,
                label: 'Caminata suave',
                steps: 50,
                minutes: 2,
                timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
              });
            }}
            className="min-h-[44px] px-2 rounded-xl bg-[#F3F5F3] dark:bg-[#202931] text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0]"
          >
            +50 pasos
          </button>
          <button
            type="button"
            onClick={() =>
              onLogMovement({
                id: `m-${Date.now()}`,
                label: 'Estiramiento hombros',
                steps: 0,
                minutes: 2,
                timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
              })
            }
            className="min-h-[44px] px-2 rounded-xl bg-[#F3F5F3] dark:bg-[#202931] text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0]"
          >
            Estiramiento
          </button>
          <button
            type="button"
            onClick={() =>
              onLogMovement({
                id: `m-${Date.now()}`,
                label: 'Balanceo / descarga',
                steps: 0,
                minutes: 3,
                timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
              })
            }
            className="min-h-[44px] px-2 rounded-xl bg-[#F3F5F3] dark:bg-[#202931] text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0]"
          >
            Pausa corporal
          </button>
        </div>

        {movements.length > 0 && (
          <ul className="divide-y divide-[#ECEFEF] dark:divide-[#252E36] text-xs">
            {movements.slice(0, 4).map((m) => (
              <li key={m.id} className="py-2 flex items-center justify-between text-[#5E6B66] dark:text-[#98A6B0]">
                <span className="font-medium text-[#1D2422] dark:text-[#EEF2F0]">{m.label}</span>
                <span className="font-mono-tabular">
                  {m.steps > 0 ? `${m.steps} pasos · ` : ''}
                  {m.minutes} min · {m.timestamp}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
