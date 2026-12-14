import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_COMMUNICATION_CARDS,
  DEFAULT_PLACES,
  DEFAULT_PROFILES,
  DEFAULT_ROUTINES,
} from '../data/defaults';
import {
  AppPreferences,
  CommunicationCard,
  MovementSession,
  RoutineItem,
  SensoryPlace,
  SensoryProfile,
} from '../types/nexo';
import { audioEngine } from '../utils/audioEngine';
import { triggerHapticPattern } from '../utils/hapticEngine';

const STORAGE_KEY = 'nexo_sensorial_v1';

interface PersistedState {
  profiles: SensoryProfile[];
  activeProfileId: string;
  pauseProfileId: string;
  routines: RoutineItem[];
  places: SensoryPlace[];
  cards: CommunicationCard[];
  movements: MovementSession[];
  preferences: AppPreferences;
}

const DEFAULT_PREFERENCES: AppPreferences = {
  theme: 'light',
  reducedMotion: false,
  showHardwareSimulator: true,
  applyScreenLensTint: false,
  soundChimesEnabled: true,
  hapticsEnabled: true,
};

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        profiles: parsed.profiles?.length ? parsed.profiles : DEFAULT_PROFILES,
        activeProfileId: parsed.activeProfileId || 'enfoque',
        pauseProfileId: parsed.pauseProfileId || 'descompresion',
        routines: parsed.routines?.length ? parsed.routines : DEFAULT_ROUTINES,
        places: parsed.places?.length ? parsed.places : DEFAULT_PLACES,
        cards: parsed.cards?.length ? parsed.cards : DEFAULT_COMMUNICATION_CARDS,
        movements: parsed.movements || [],
        preferences: { ...DEFAULT_PREFERENCES, ...(parsed.preferences || {}) },
      };
    }
  } catch {
    // fallback to defaults
  }
  return {
    profiles: DEFAULT_PROFILES,
    activeProfileId: 'enfoque',
    pauseProfileId: 'descompresion',
    routines: DEFAULT_ROUTINES,
    places: DEFAULT_PLACES,
    cards: DEFAULT_COMMUNICATION_CARDS,
    movements: [],
    preferences: DEFAULT_PREFERENCES,
  };
}

export function useNexoState() {
  const [state, setState] = useState<PersistedState>(loadState);
  const [toast, setToast] = useState<string | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldDark =
        state.preferences.theme === 'dark' ||
        (state.preferences.theme === 'system' && prefersDark);
      root.classList.toggle('dark', shouldDark);
    };
    applyTheme();

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', applyTheme);
    return () => mq.removeEventListener('change', applyTheme);
  }, [state.preferences.theme]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', state.preferences.reducedMotion);
  }, [state.preferences.reducedMotion]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const activeProfile = useMemo(
    () =>
      state.profiles.find((p) => p.id === state.activeProfileId) ||
      state.profiles[0] ||
      DEFAULT_PROFILES[0],
    [state.profiles, state.activeProfileId]
  );

  const selectProfile = useCallback(
    (profileId: string, reason?: string) => {
      const found = state.profiles.find((p) => p.id === profileId);
      if (!found) return;
      setState((prev) => ({ ...prev, activeProfileId: profileId }));
      if (state.preferences.hapticsEnabled) {
        triggerHapticPattern(found.core.pattern, found.core.intensity, true);
      }
      if (state.preferences.soundChimesEnabled) {
        audioEngine.playGentleChime(found.id === 'descompresion' ? 396 : 440);
      }
      if (isAudioPlaying) {
        if (found.audio.soundscape === 'none') {
          audioEngine.stop();
          setIsAudioPlaying(false);
        } else {
          audioEngine.start(found.audio.soundscape, found.audio.volume);
        }
      }
      showToast(reason || `Perfil actualizado: ${found.name}`);
    },
    [state.profiles, state.preferences.hapticsEnabled, state.preferences.soundChimesEnabled, isAudioPlaying, showToast]
  );

  const updateActiveProfile = useCallback(
    (updater: (current: SensoryProfile) => SensoryProfile) => {
      setState((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.id === prev.activeProfileId ? updater(p) : p
        ),
      }));
    },
    []
  );

  const addCustomProfile = useCallback(
    (profile: SensoryProfile) => {
      setState((prev) => ({
        ...prev,
        profiles: [...prev.profiles, profile],
        activeProfileId: profile.id,
      }));
      showToast(`Ajuste guardado: ${profile.name}`);
    },
    [showToast]
  );

  const deleteCustomProfile = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.profiles.find((p) => p.id === id);
        if (!target || target.isDefault) return prev;
        const nextProfiles = prev.profiles.filter((p) => p.id !== id);
        const nextActive =
          prev.activeProfileId === id ? nextProfiles[0]?.id || 'enfoque' : prev.activeProfileId;
        const nextPause =
          prev.pauseProfileId === id ? 'descompresion' : prev.pauseProfileId;
        return {
          ...prev,
          profiles: nextProfiles,
          activeProfileId: nextActive,
          pauseProfileId: nextPause,
        };
      });
      showToast('Ajuste personalizado eliminado');
    },
    [showToast]
  );

  const setPauseProfileId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, pauseProfileId: id }));
  }, []);

  const stopSoundscape = useCallback(() => {
    audioEngine.stop();
    setIsAudioPlaying(false);
  }, []);

  const toggleSoundscape = useCallback(() => {
    if (isAudioPlaying) {
      audioEngine.stop();
      setIsAudioPlaying(false);
      showToast('Audio ambiental detenido');
    } else {
      const scape = activeProfile.audio.soundscape === 'none' ? 'pink' : activeProfile.audio.soundscape;
      if (activeProfile.audio.soundscape === 'none') {
        updateActiveProfile((c) => ({ ...c, audio: { ...c.audio, soundscape: 'pink' } }));
      }
      audioEngine.start(scape, activeProfile.audio.volume);
      setIsAudioPlaying(true);
      showToast('Audio ambiental activo');
    }
  }, [isAudioPlaying, activeProfile, updateActiveProfile, showToast]);

  const setPreferences = useCallback(
    (patch: Partial<AppPreferences>) => {
      setState((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, ...patch },
      }));
    },
    []
  );

  const toggleRoutine = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.map((r) =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  }, []);

  const addRoutine = useCallback(
    (routine: RoutineItem) => {
      setState((prev) => ({ ...prev, routines: [...prev.routines, routine] }));
      showToast(`Rutina añadida: ${routine.title}`);
    },
    [showToast]
  );

  const deleteRoutine = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.filter((r) => r.id !== id),
    }));
  }, []);

  const addPlace = useCallback(
    (place: SensoryPlace) => {
      setState((prev) => ({ ...prev, places: [place, ...prev.places] }));
      showToast(`Lugar guardado: ${place.name}`);
    },
    [showToast]
  );

  const deletePlace = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      places: prev.places.filter((p) => p.id !== id),
    }));
  }, []);

  const addCard = useCallback(
    (card: CommunicationCard) => {
      setState((prev) => ({ ...prev, cards: [card, ...prev.cards] }));
      showToast('Tarjeta guardada');
    },
    [showToast]
  );

  const deleteCard = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      cards: prev.cards.filter((c) => c.id !== id),
    }));
  }, []);

  const logMovement = useCallback(
    (session: MovementSession) => {
      setState((prev) => ({
        ...prev,
        movements: [session, ...prev.movements].slice(0, 20),
      }));
      showToast(`Actividad registrada: ${session.label}`);
    },
    [showToast]
  );

  const resetAllData = useCallback(() => {
    audioEngine.stop();
    setIsAudioPlaying(false);
    setState({
      profiles: DEFAULT_PROFILES,
      activeProfileId: 'enfoque',
      pauseProfileId: 'descompresion',
      routines: DEFAULT_ROUTINES,
      places: DEFAULT_PLACES,
      cards: DEFAULT_COMMUNICATION_CARDS,
      movements: [],
      preferences: DEFAULT_PREFERENCES,
    });
    showToast('Datos restablecidos a valores iniciales');
  }, [showToast]);

  const exportBackup = useCallback(() => {
    const payload = JSON.stringify(
      {
        app: 'NEXO Sensorial',
        version: 1,
        exportedAt: new Date().toISOString(),
        data: state,
      },
      null,
      2
    );
    showToast('Copia de seguridad exportada');
    return payload;
  }, [state, showToast]);

  const importBackup = useCallback(
    (jsonText: string): boolean => {
      try {
        const parsed = JSON.parse(jsonText) as { data?: Partial<PersistedState> } | Partial<PersistedState>;
        const data = 'data' in parsed && parsed.data ? parsed.data : (parsed as Partial<PersistedState>);
        if (!Array.isArray(data.profiles) || data.profiles.length === 0) {
          showToast('Archivo de copia no válido');
          return false;
        }
        audioEngine.stop();
        setIsAudioPlaying(false);
        setState({
          profiles: data.profiles,
          activeProfileId: data.activeProfileId || data.profiles[0].id,
          pauseProfileId: data.pauseProfileId || 'descompresion',
          routines: Array.isArray(data.routines) ? data.routines : DEFAULT_ROUTINES,
          places: Array.isArray(data.places) ? data.places : DEFAULT_PLACES,
          cards: Array.isArray(data.cards) ? data.cards : DEFAULT_COMMUNICATION_CARDS,
          movements: Array.isArray(data.movements) ? data.movements : [],
          preferences: { ...DEFAULT_PREFERENCES, ...(data.preferences || {}) },
        });
        showToast('Copia de seguridad restaurada');
        return true;
      } catch {
        showToast('No se pudo leer el archivo JSON');
        return false;
      }
    },
    [showToast]
  );

  return {
    ...state,
    activeProfile,
    toast,
    isAudioPlaying,
    showToast,
    selectProfile,
    updateActiveProfile,
    addCustomProfile,
    deleteCustomProfile,
    setPauseProfileId,
    toggleSoundscape,
    stopSoundscape,
    setPreferences,
    toggleRoutine,
    addRoutine,
    deleteRoutine,
    addPlace,
    deletePlace,
    addCard,
    deleteCard,
    logMovement,
    resetAllData,
    exportBackup,
    importBackup,
  };
}
