export type TabId =
  | 'control'
  | 'umbrales'
  | 'rutinas'
  | 'mapas'
  | 'comunicacion'
  | 'ajustes';

export type SupportNeedId =
  | ''
  | 'down'
  | 'up'
  | 'move'
  | 'breath'
  | 'calm'
  | 'unsure';

export type HapticPattern =
  | 'pulso-suave'
  | 'pulso-ancla'
  | 'ritmico'
  | 'respiracion'
  | 'desactivado';

export type SoundscapeType =
  | 'none'
  | 'pink'
  | 'brown'
  | 'rain'
  | 'harmonic';

export type AudioFocusMode =
  | 'Voz clara'
  | 'Filtro urbano'
  | 'Ambiente abierto'
  | 'Ruido rosa suave';

export interface SensoryProfile {
  id: string;
  name: string;
  subtitle: string;
  color: string;
  isDefault?: boolean;
  core: {
    pattern: HapticPattern;
    intensity: number; // 0 - 100
    label: string;
  };
  beacon: {
    kelvin: number; // 2000 - 5500
    brightness: number; // 0 - 100
  };
  lens: {
    tintPct: number; // 0 - 85
  };
  audio: {
    attenuationDb: number; // 0 to -40
    focusMode: AudioFocusMode;
    soundscape: SoundscapeType;
    volume: number; // 0 - 100
  };
}

export interface RoutineItem {
  id: string;
  title: string;
  time: string;
  durationMin: number;
  profileId: string;
  enabled: boolean;
  notes: string;
}

export type SensoryLoadLevel = 'bajo' | 'medio' | 'alto';

export interface SensoryPlace {
  id: string;
  name: string;
  category: string;
  noiseLoad: SensoryLoadLevel;
  lightLoad: SensoryLoadLevel;
  crowdLoad: SensoryLoadLevel;
  recommendedProfileId: string;
  quietSpot: string;
  notes: string;
  coords: { x: number; y: number }; // 0-100 relative spatial map coordinates
}

export interface CommunicationCard {
  id: string;
  category: 'pausa' | 'entorno' | 'comunicacion' | 'apoyo';
  title: string;
  message: string;
  color: string;
}

export interface MovementSession {
  id: string;
  label: string;
  steps: number;
  minutes: number;
  timestamp: string;
}

export type ThemePreference = 'light' | 'dark' | 'system';

export interface AppPreferences {
  theme: ThemePreference;
  reducedMotion: boolean;
  showHardwareSimulator: boolean;
  applyScreenLensTint: boolean;
  soundChimesEnabled: boolean;
  hapticsEnabled: boolean;
}
