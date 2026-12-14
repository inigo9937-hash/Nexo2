import React, { useState } from 'react';
import { Maximize2, Plus, Trash2, Volume2, X } from 'lucide-react';
import { CommunicationCard } from '../types/nexo';
import { speakSpanish, stopSpeaking } from '../utils/speechEngine';

interface MessagesTabProps {
  cards: CommunicationCard[];
  onAddCard: (card: CommunicationCard) => void;
  onDeleteCard: (id: string) => void;
  onShowToast: (msg: string) => void;
}

export const MessagesTab: React.FC<MessagesTabProps> = ({
  cards,
  onAddCard,
  onDeleteCard,
  onShowToast,
}) => {
  const [filter, setFilter] = useState<'all' | CommunicationCard['category']>('all');
  const [fullscreenCard, setFullscreenCard] = useState<{ title: string; message: string; color: string } | null>(
    null
  );
  const [customText, setCustomText] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [newCategory, setNewCategory] = useState<CommunicationCard['category']>('pausa');

  const filtered = cards.filter((c) => filter === 'all' || c.category === filter);

  const handleSpeak = (text: string) => {
    const ok = speakSpanish(text);
    if (!ok) {
      onShowToast('Lectura por voz no disponible en este navegador');
    }
  };

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newMessage.trim()) return;
    onAddCard({
      id: `card-${Date.now()}`,
      category: newCategory,
      title: newTitle.trim(),
      message: newMessage.trim(),
      color: newCategory === 'entorno' ? '#D49A42' : newCategory === 'pausa' ? '#4E7FA6' : '#5C8D76',
    });
    setNewTitle('');
    setNewMessage('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2422] dark:text-[#EEF2F0] tracking-tight">
            Mensajes rápidos
          </h1>
          <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0] mt-0.5">
            Tarjetas visuales y lectura por voz cuando hablar cansa
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="min-h-[44px] px-3.5 rounded-xl bg-[#5C8D76] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{showAdd ? 'Cerrar' : 'Nueva tarjeta'}</span>
        </button>
      </div>

      {/* Mensaje rápido libre */}
      <section className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-2.5">
        <label htmlFor="quickSpeechInput" className="block text-xs font-semibold text-[#4B5853] dark:text-[#B4C0C9]">
          Escribir mensaje puntual
        </label>
        <textarea
          id="quickSpeechInput"
          rows={2}
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          placeholder="Escribe lo que quieres mostrar o leer en voz alta..."
          className="w-full p-3 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-sm text-[#1D2422] dark:text-[#EEF2F0]"
        />
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!customText.trim()}
            onClick={() =>
              setFullscreenCard({
                title: 'Mensaje',
                message: customText.trim(),
                color: '#5C8D76',
              })
            }
            className="min-h-[44px] rounded-xl bg-[#1D2422] dark:bg-[#EEF2F0] text-white dark:text-[#11161A] text-xs font-semibold disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Mostrar grande</span>
          </button>
          <button
            type="button"
            disabled={!customText.trim()}
            onClick={() => handleSpeak(customText.trim())}
            className="min-h-[44px] rounded-xl bg-[#F3F5F3] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-[#1D2422] dark:text-[#EEF2F0] text-xs font-semibold disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Leer en voz</span>
          </button>
        </div>
      </section>

      {showAdd && (
        <form
          onSubmit={handleSaveCard}
          className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-3"
        >
          <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0]">Crear tarjeta</h2>
          <input
            type="text"
            required
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Título corto (ej. Necesito agua)"
            className="w-full min-h-[44px] px-3 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-sm text-[#1D2422] dark:text-[#EEF2F0]"
          />
          <textarea
            required
            rows={2}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Texto completo que se mostrará o leerá"
            className="w-full p-3 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-sm text-[#1D2422] dark:text-[#EEF2F0]"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as CommunicationCard['category'])}
            className="w-full min-h-[44px] px-3 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs text-[#1D2422] dark:text-[#EEF2F0]"
          >
            <option value="pausa">Pausa</option>
            <option value="entorno">Entorno</option>
            <option value="comunicacion">Comunicación</option>
            <option value="apoyo">Apoyo</option>
          </select>
          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#5C8D76] text-white text-xs font-semibold"
          >
            Guardar tarjeta
          </button>
        </form>
      )}

      {/* Filtros */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {(
          [
            { id: 'all', label: 'Todas' },
            { id: 'pausa', label: 'Pausa' },
            { id: 'entorno', label: 'Entorno' },
            { id: 'comunicacion', label: 'Comunicación' },
            { id: 'apoyo', label: 'Apoyo' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
              filter === tab.id
                ? 'bg-[#1D2422] dark:bg-[#EEF2F0] text-white dark:text-[#11161A]'
                : 'bg-[#F3F5F3] dark:bg-[#202931] text-[#54615C] dark:text-[#A4B0BA]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Lista de tarjetas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filtered.map((card) => (
          <div
            key={card.id}
            className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#5E6B66] dark:text-[#98A6B0] capitalize">
                  {card.category}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteCard(card.id)}
                  aria-label={`Eliminar tarjeta ${card.title}`}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#7B8883] hover:text-red-600 dark:hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0] mt-1">
                {card.title}
              </h2>
              <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0] mt-1 leading-relaxed">
                {card.message}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  setFullscreenCard({
                    title: card.title,
                    message: card.message,
                    color: card.color,
                  })
                }
                className="min-h-[40px] rounded-xl bg-[#F3F5F3] dark:bg-[#202931] text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0] inline-flex items-center justify-center gap-1.5"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Ampliar</span>
              </button>
              <button
                type="button"
                onClick={() => handleSpeak(card.message)}
                className="min-h-[40px] rounded-xl bg-[#5C8D76]/15 text-xs font-semibold text-[#3B6652] dark:text-[#89BCA3] inline-flex items-center justify-center gap-1.5"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Leer</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modo Pantalla Completa */}
      {fullscreenCard && (
        <div
          className="fixed inset-0 z-50 bg-[#11161A] text-white flex flex-col justify-between p-6"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-white/70">{fullscreenCard.title}</span>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setFullscreenCard(null);
              }}
              aria-label="Cerrar pantalla completa"
              className="min-h-[48px] min-w-[48px] rounded-2xl bg-white/15 flex items-center justify-center"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <p className="text-2xl sm:text-4xl font-bold leading-snug text-center max-w-2xl mx-auto text-balance">
            {fullscreenCard.message}
          </p>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => handleSpeak(fullscreenCard.message)}
              className="min-h-[52px] px-6 rounded-2xl bg-[#5C8D76] text-white text-sm font-bold inline-flex items-center gap-2"
            >
              <Volume2 className="w-5 h-5" />
              <span>Leer en voz alta</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
