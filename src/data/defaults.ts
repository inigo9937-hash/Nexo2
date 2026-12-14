import {
  CommunicationCard,
  RoutineItem,
  SensoryPlace,
  SensoryProfile,
  SupportNeedId,
} from '../types/nexo';

export const DEFAULT_PROFILES: SensoryProfile[] = [
  {
    id: 'enfoque',
    name: 'Concentración',
    subtitle: 'Plantilla editable · combina sonido, luz y tacto',
    color: '#5C8D76',
    isDefault: true,
    core: {
      pattern: 'pulso-suave',
      intensity: 35,
      label: 'Pulso suave',
    },
    beacon: {
      kelvin: 2700,
      brightness: 55,
    },
    lens: {
      tintPct: 35,
    },
    audio: {
      attenuationDb: -20,
      focusMode: 'Voz clara',
      soundscape: 'pink',
      volume: 28,
    },
  },
  {
    id: 'transito',
    name: 'Entorno intenso',
    subtitle: 'Plantilla editable · cambia solo lo que te ayuda',
    color: '#D49A42',
    isDefault: true,
    core: {
      pattern: 'pulso-ancla',
      intensity: 50,
      label: 'Pulso ancla',
    },
    beacon: {
      kelvin: 2400,
      brightness: 30,
    },
    lens: {
      tintPct: 65,
    },
    audio: {
      attenuationDb: -30,
      focusMode: 'Filtro urbano',
      soundscape: 'brown',
      volume: 35,
    },
  },
  {
    id: 'activacion',
    name: 'Más estímulo',
    subtitle: 'Plantilla editable · más señal en canales elegidos',
    color: '#C86D51',
    isDefault: true,
    core: {
      pattern: 'ritmico',
      intensity: 70,
      label: 'Rítmico suave',
    },
    beacon: {
      kelvin: 4000,
      brightness: 80,
    },
    lens: {
      tintPct: 10,
    },
    audio: {
      attenuationDb: -5,
      focusMode: 'Ambiente abierto',
      soundscape: 'harmonic',
      volume: 42,
    },
  },
  {
    id: 'descompresion',
    name: 'Menos estímulo',
    subtitle: 'Plantilla editable · menos señal en canales elegidos',
    color: '#4E7FA6',
    isDefault: true,
    core: {
      pattern: 'respiracion',
      intensity: 20,
      label: 'Pausa lenta',
    },
    beacon: {
      kelvin: 2200,
      brightness: 18,
    },
    lens: {
      tintPct: 75,
    },
    audio: {
      attenuationDb: -34,
      focusMode: 'Ruido rosa suave',
      soundscape: 'rain',
      volume: 24,
    },
  },
];

export interface SupportSuggestion {
  id: string;
  title: string;
  description: string;
  actionLabel: string;
  actionType: 'profile' | 'breathing' | 'tab-movement' | 'tab-messages' | 'none';
  targetId?: string;
}

export const SUPPORT_OPTIONS: Record<
  Exclude<SupportNeedId, ''>,
  { status: string; suggestions: SupportSuggestion[] }
> = {
  down: {
    status: 'Opciones suaves para bajar la carga sensorial sin prisas.',
    suggestions: [
      {
        id: 'down-profile',
        title: 'Aplicar plantilla «Menos estímulo»',
        description: 'Reduce luz, tinte y señal sonora de golpe en el simulador.',
        actionLabel: 'Aplicar ajuste',
        actionType: 'profile',
        targetId: 'descompresion',
      },
      {
        id: 'down-msg',
        title: 'Abrir tarjeta de comunicación',
        description: 'Muestra «Necesito unos minutos de silencio» en pantalla grande.',
        actionLabel: 'Ir a Mensajes',
        actionType: 'tab-messages',
      },
    ],
  },
  up: {
    status: 'Opciones para ganar algo de presencia y activación gradual.',
    suggestions: [
      {
        id: 'up-profile',
        title: 'Aplicar plantilla «Más estímulo»',
        description: 'Luz más neutra (4000K), tinte mínimo y pulso rítmico.',
        actionLabel: 'Aplicar ajuste',
        actionType: 'profile',
        targetId: 'activacion',
      },
      {
        id: 'up-move',
        title: 'Hacer una pausa de movimiento breve',
        description: 'Explora estiramientos suaves o camina 2 minutos.',
        actionLabel: 'Ir a Rutinas',
        actionType: 'tab-movement',
      },
    ],
  },
  move: {
    status: 'Ideas de movimiento libre sin objetivos rígidos.',
    suggestions: [
      {
        id: 'move-tab',
        title: 'Abrir explorador de movimiento',
        description: 'Registro opcional de pasos y micro-pausas corporales.',
        actionLabel: 'Abrir movimiento',
        actionType: 'tab-movement',
      },
    ],
  },
  breath: {
    status: 'La guía de respiración solo se inicia si decides abrirla.',
    suggestions: [
      {
        id: 'breath-open',
        title: 'Abrir ejercicio de respiración guiada',
        description: 'Ritmo visual configurable (4-4-6, cuadrada o 4-7-8).',
        actionLabel: 'Abrir ejercicio',
        actionType: 'breathing',
      },
    ],
  },
  calm: {
    status: 'Estás en calma. No hace falta cambiar ningún ajuste.',
    suggestions: [
      {
        id: 'calm-keep',
        title: 'Mantener configuración actual',
        description: 'Seguimos exactamente como estás ahora.',
        actionLabel: 'Cerrar opciones',
        actionType: 'none',
      },
    ],
  },
  unsure: {
    status: 'Puedes probar una transición pequeña o dejarlo tal cual.',
    suggestions: [
      {
        id: 'unsure-focus',
        title: 'Probar «Concentración» (punto medio)',
        description: 'Luz cálida moderada y filtro de voz equilibrado.',
        actionLabel: 'Probar plantilla',
        actionType: 'profile',
        targetId: 'enfoque',
      },
      {
        id: 'unsure-breath',
        title: 'Respiración guiada opcional',
        description: 'Un minuto a tu ritmo para comprobar cómo te sientes.',
        actionLabel: 'Abrir ejercicio',
        actionType: 'breathing',
      },
    ],
  },
};

export const DEFAULT_ROUTINES: RoutineItem[] = [
  {
    id: 'r-morning',
    title: 'Inicio tranquilo del día',
    time: '08:30',
    durationMin: 15,
    profileId: 'enfoque',
    enabled: true,
    notes: 'Luz cálida suave antes de revisar mensajes.',
  },
  {
    id: 'r-commute',
    title: 'Trayecto o zona concurrida',
    time: '09:15',
    durationMin: 25,
    profileId: 'transito',
    enabled: true,
    notes: 'Atenuación sonora y tinte visual alto.',
  },
  {
    id: 'r-deepwork',
    title: 'Bloque de tarea sostenida',
    time: '11:00',
    durationMin: 40,
    profileId: 'enfoque',
    enabled: true,
    notes: 'Ruido rosa bajo de fondo.',
  },
  {
    id: 'r-unload',
    title: 'Descompresión al volver',
    time: '18:30',
    durationMin: 20,
    profileId: 'descompresion',
    enabled: false,
    notes: 'Pausa sin pantallas intensas.',
  },
];

export const DEFAULT_PLACES: SensoryPlace[] = [
  {
    id: 'p-lib',
    name: 'Biblioteca Municipal (Ala Norte)',
    category: 'Estudio / Lectura',
    noiseLoad: 'bajo',
    lightLoad: 'medio',
    crowdLoad: 'bajo',
    recommendedProfileId: 'enfoque',
    quietSpot: 'Mesas del fondo junto al patio interior',
    notes: 'Iluminación fluorescente moderada; útil llevar tinte al 35%.',
    coords: { x: 26, y: 30 },
  },
  {
    id: 'p-park',
    name: 'Sendero arbolado del parque',
    category: 'Exterior tranquilo',
    noiseLoad: 'bajo',
    lightLoad: 'medio',
    crowdLoad: 'bajo',
    recommendedProfileId: 'activacion',
    quietSpot: 'Bancos bajo los pinos (entrada oeste)',
    notes: 'Buen lugar para caminar despacio entre recados.',
    coords: { x: 72, y: 24 },
  },
  {
    id: 'p-market',
    name: 'Supermercado del barrio',
    category: 'Recados',
    noiseLoad: 'alto',
    lightLoad: 'alto',
    crowdLoad: 'alto',
    recommendedProfileId: 'transito',
    quietSpot: 'Salida lateral junto a cajas rápidas',
    notes: 'Mejor horario: entre 14:30 y 16:30. Activar filtro urbano.',
    coords: { x: 64, y: 74 },
  },
  {
    id: 'p-home',
    name: 'Rincón de calma en casa',
    category: 'Refugio',
    noiseLoad: 'bajo',
    lightLoad: 'bajo',
    crowdLoad: 'bajo',
    recommendedProfileId: 'descompresion',
    quietSpot: 'Sillón junto a lámpara cálida 2200K',
    notes: 'Espacio seguro de recuperación sin estímulos externos.',
    coords: { x: 30, y: 72 },
  },
];

export const DEFAULT_COMMUNICATION_CARDS: CommunicationCard[] = [
  {
    id: 'c-pause',
    category: 'pausa',
    title: 'Necesito una pausa breve',
    message: 'Ahora mismo necesito unos minutos de tranquilidad. Vuelvo enseguida.',
    color: '#4E7FA6',
  },
  {
    id: 'c-noise',
    category: 'entorno',
    title: 'Hay demasiado ruido aquí',
    message: 'El nivel de sonido me está saturando. ¿Podemos ir a un lugar más tranquilo?',
    color: '#D49A42',
  },
  {
    id: 'c-text',
    category: 'comunicacion',
    title: 'Prefiero leer o escribir',
    message: 'En este momento me resulta más cómodo comunicarme por texto que hablando.',
    color: '#5C8D76',
  },
  {
    id: 'c-ok',
    category: 'apoyo',
    title: 'Estoy bien, solo regulando',
    message: 'No pasa nada grave; solo necesito un poco de silencio para recomponerme.',
    color: '#5C8D76',
  },
  {
    id: 'c-light',
    category: 'entorno',
    title: '¿Podemos bajar la luz?',
    message: 'La iluminación está muy intensa para mí ahora. ¿Podemos suavizarla un poco?',
    color: '#D49A42',
  },
  {
    id: 'c-wait',
    category: 'pausa',
    title: 'Dame un minuto para responder',
    message: 'Te escucho, pero necesito un momento para procesar y responder con calma.',
    color: '#4E7FA6',
  },
];

export const BREATHING_PRESETS = [
  {
    id: 'calma-446',
    name: 'Calma prolongada (4 · 4 · 6)',
    inhale: 4,
    hold: 4,
    exhale: 6,
    holdAfter: 0,
    description: 'Exhalación más larga para bajar pulsaciones y tensión.',
  },
  {
    id: 'cuadrada-4444',
    name: 'Respiración cuadrada (4 · 4 · 4 · 4)',
    inhale: 4,
    hold: 4,
    exhale: 4,
    holdAfter: 4,
    description: 'Ritmo estable y predecible para enfocar la atención.',
  },
  {
    id: 'descanso-478',
    name: 'Pausa profunda (4 · 7 · 8)',
    inhale: 4,
    hold: 7,
    exhale: 8,
    holdAfter: 0,
    description: 'Ciclo pausado para momentos de sobrecarga alta.',
  },
];
