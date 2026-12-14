import React, { useState } from 'react';
import {
  BookOpen,
  Clock,
  LayoutGrid,
  Map,
  MessageSquare,
  Shield,
  Sliders,
  Smartphone,
  Volume2,
  Wind,
  X,
} from 'lucide-react';
import { speakSpanish, stopSpeaking } from '../utils/speechEngine';

interface UserManualModalProps {
  open: boolean;
  onClose: () => void;
}

interface ManualSection {
  id: string;
  number: string;
  title: string;
  summary: string;
  steps: string[];
  icon: React.FC<{ className?: string }>;
  color: string;
}

const MANUAL_SECTIONS: ManualSection[] = [
  {
    id: 'intro',
    number: '1',
    title: '¿Para qué sirve esta app?',
    summary:
      'NEXO Sensorial te ayuda a adaptar el sonido, la luz y la calma a cómo te sientes hoy. No mide tu cuerpo ni cambia nada sin tu permiso.',
    steps: [
      'Todo se guarda solo en tu teléfono o navegador.',
      'Puedes probar las opciones con calma y cambiarlas cuando quieras.',
      'Si no quieres cambiar nada, puedes dejarlo como está.',
    ],
    icon: BookOpen,
    color: '#5C8D76',
  },
  {
    id: 'control',
    number: '2',
    title: 'Control: elegir un ajuste rápido',
    summary:
      'En la primera pantalla eliges cómo quieres estar ahora usando tarjetas sencillas o la lista de ayuda.',
    steps: [
      'Arriba verás «¿Qué te vendría bien ahora?». Elige una frase y pulsa «Ver opciones» si necesitas ideas.',
      'Toca una de las 4 tarjetas principales: Concentración, Entorno intenso, Más estímulo o Menos estímulo.',
      'Si quieres guardar tu propia mezcla, pulsa el botón verde «Crear ajuste».',
    ],
    icon: LayoutGrid,
    color: '#5C8D76',
  },
  {
    id: 'pausa',
    number: '3',
    title: 'Botón de pausa rápida y respiración',
    summary:
      'Cuando hay demasiado ruido, prisa o luz, tienes dos ayudas tranquilas en la pantalla Control.',
    steps: [
      'Respiración guiada: toca «Abrir ejercicio». El círculo crece para tomar aire y se encoge para soltarlo. Solo empieza cuando tú pulsas «Iniciar».',
      'Botón de pausa: mantén pulsado 1 segundo el botón «Mantén 1s para activar mi pausa». Así cambias de golpe a tu perfil más tranquilo.',
    ],
    icon: Shield,
    color: '#4E7FA6',
  },
  {
    id: 'canales',
    number: '4',
    title: 'Canales: sonido suave, luz y vibración',
    summary:
      'En la pestaña Canales puedes ajustar cada sentido por separado con barras fáciles de mover.',
    steps: [
      'Sonido: elige «Ruido rosa», «Ruido marrón», «Lluvia suave» o «Tono cálido» y pulsa «Reproducir aquí» para escucharlo de fondo.',
      'Luz y pantalla: toca «Probar tinte aquí» si la pantalla brilla mucho. Aplicará un filtro suave encima.',
      'Tacto: en un móvil Android, toca «Probar pulso» para sentir una vibración suave.',
    ],
    icon: Sliders,
    color: '#D49A42',
  },
  {
    id: 'rutinas',
    number: '5',
    title: 'Rutinas y movimiento sin presión',
    summary:
      'En Rutinas organizas bloques tranquilos del día y puedes contar pasos o estiramientos sin metas obligatorias.',
    steps: [
      'Pulsa «Iniciar» en una rutina para abrir un reloj tranquilo con el tiempo de ese bloque.',
      'Pulsa «+ Nueva rutina» para añadir un horario propio.',
      'Abajo puedes anotar caminatas suaves, estiramientos o pausas corporales con un toque.',
    ],
    icon: Clock,
    color: '#5C8D76',
  },
  {
    id: 'mapas',
    number: '6',
    title: 'Mapas de lugares tranquilos',
    summary:
      'Guarda los sitios a los que sueles ir para recordar cuánto ruido o luz tienen y dónde descansar.',
    steps: [
      'Toca un punto del mapa o una tarjeta para ver su zona de calma.',
      'Usa los botones «Carga baja», «Carga media» o «Carga alta» para filtrar.',
      'Pulsa «Aplicar ajuste sugerido» para preparar el perfil ideal antes de entrar a ese sitio.',
    ],
    icon: Map,
    color: '#D49A42',
  },
  {
    id: 'mensajes',
    number: '7',
    title: 'Mensajes rápidos (si hablar cansa)',
    summary:
      'En Mensajes tienes tarjetas listas para enseñar a otra persona o para que el teléfono las lea en voz alta.',
    steps: [
      'Toca «Ampliar» en cualquier tarjeta para ver la frase muy grande en pantalla completa.',
      'Toca «Leer» para que el dispositivo la diga en voz alta en español.',
      'También puedes escribir cualquier frase arriba y guardarla en tus tarjetas.',
    ],
    icon: MessageSquare,
    color: '#4E7FA6',
  },
  {
    id: 'ajustes',
    number: '8',
    title: 'Ajustes e instalar en el móvil',
    summary:
      'Cambia los colores de la app a tu gusto y guárdala en tu móvil para usarla incluso sin internet.',
    steps: [
      'Elige tema Claro, Oscuro o Sistema, y activa «Reducir animaciones» si prefieres pantallas quietas.',
      'Pulsa «Instalar en Android» (o «Instalar App») para añadir un icono en tu pantalla de inicio.',
      'Si necesitas compilar el archivo .APK, ahí mismo puedes descargar el proyecto completo en .zip.',
    ],
    icon: Smartphone,
    color: '#C86D51',
  },
];

export const UserManualModal: React.FC<UserManualModalProps> = ({ open, onClose }) => {
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  if (!open) return null;

  const handleReadSection = (section: ManualSection) => {
    if (speakingId === section.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    const text = `${section.title}. ${section.summary} ${section.steps.join(' ')}`;
    setSpeakingId(section.id);
    speakSpanish(text);
  };

  const handleClose = () => {
    stopSpeaking();
    setSpeakingId(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manual-modal-title"
    >
      <div className="w-full max-w-2xl rounded-t-3xl sm:rounded-3xl bg-[#F6F7F5] dark:bg-[#11161A] border border-[#E2E6E2] dark:border-[#2A343D] shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Cabecera del manual */}
        <div className="px-5 py-4 bg-white dark:bg-[#182026] border-b border-[#E2E6E2] dark:border-[#263038] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#5C8D76]/15 text-[#5C8D76] flex items-center justify-center shrink-0">
              <Wind className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="manual-modal-title"
                className="text-base sm:text-lg font-bold text-[#1D2422] dark:text-[#EEF2F0] truncate"
              >
                Manual sencillo (Lectura fácil)
              </h2>
              <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0]">
                Guía paso a paso con frases claras · puedes escucharla en voz alta
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar manual"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#F3F5F3] dark:bg-[#202931] flex items-center justify-center text-[#1D2422] dark:text-[#EEF2F0] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido en lectura fácil */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {MANUAL_SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const isReading = speakingId === sec.id;
            return (
              <article
                key={sec.id}
                className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 font-bold text-sm"
                      style={{ backgroundColor: sec.color }}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div>
                      <span className="text-[11px] font-semibold text-[#5E6B66] dark:text-[#98A6B0]">
                        Paso {sec.number} de {MANUAL_SECTIONS.length}
                      </span>
                      <h3 className="text-base font-bold text-[#1D2422] dark:text-[#EEF2F0] leading-snug">
                        {sec.title}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleReadSection(sec)}
                    className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition ${
                      isReading
                        ? 'bg-[#5C8D76] text-white'
                        : 'bg-[#F3F5F3] dark:bg-[#202931] text-[#1D2422] dark:text-[#EEF2F0] border border-[#E2E6E2] dark:border-[#2D3740]'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{isReading ? 'Detener voz' : 'Escuchar'}</span>
                  </button>
                </div>

                <p className="text-sm text-[#1D2422] dark:text-[#EEF2F0] leading-relaxed font-medium">
                  {sec.summary}
                </p>

                <ul className="space-y-2 text-sm text-[#4B5853] dark:text-[#B4C0C9] leading-relaxed">
                  {sec.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span
                        className="w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 bg-[#EEF2EE] dark:bg-[#222B33] text-[#1D2422] dark:text-[#EEF2F0]"
                        aria-hidden="true"
                      >
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        {/* Pie */}
        <div className="px-5 py-3 bg-white dark:bg-[#182026] border-t border-[#E2E6E2] dark:border-[#263038] flex justify-end shrink-0">
          <button
            type="button"
            onClick={handleClose}
            className="min-h-[44px] px-6 rounded-xl bg-[#5C8D76] text-white text-sm font-semibold"
          >
            Cerrar manual
          </button>
        </div>
      </div>
    </div>
  );
};
