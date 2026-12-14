import React, { useState } from 'react';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import { SensoryLoadLevel, SensoryPlace, SensoryProfile } from '../types/nexo';

interface MapsTabProps {
  places: SensoryPlace[];
  profiles: SensoryProfile[];
  onAddPlace: (place: SensoryPlace) => void;
  onDeletePlace: (id: string) => void;
  onSelectProfile: (id: string, reason?: string) => void;
}

const LOAD_COLOR: Record<SensoryLoadLevel, string> = {
  bajo: '#5C8D76',
  medio: '#D49A42',
  alto: '#C86D51',
};

const LOAD_TEXT: Record<SensoryLoadLevel, string> = {
  bajo: 'Carga baja',
  medio: 'Carga media',
  alto: 'Carga alta',
};

export const MapsTab: React.FC<MapsTabProps> = ({
  places,
  profiles,
  onAddPlace,
  onDeletePlace,
  onSelectProfile,
}) => {
  const [filter, setFilter] = useState<'all' | SensoryLoadLevel>('all');
  const [selectedId, setSelectedId] = useState<string>(places[0]?.id || '');
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Espacio cotidiano');
  const [noiseLoad, setNoiseLoad] = useState<SensoryLoadLevel>('medio');
  const [lightLoad, setLightLoad] = useState<SensoryLoadLevel>('medio');
  const [crowdLoad, setCrowdLoad] = useState<SensoryLoadLevel>('bajo');
  const [quietSpot, setQuietSpot] = useState('');
  const [recommendedProfileId, setRecommendedProfileId] = useState(profiles[0]?.id || 'enfoque');

  const filteredPlaces = places.filter((p) => {
    if (filter === 'all') return true;
    return p.noiseLoad === filter || p.crowdLoad === filter;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const newPlace: SensoryPlace = {
      id: `p-${Date.now()}`,
      name: name.trim(),
      category: category.trim() || 'Lugar personal',
      noiseLoad,
      lightLoad,
      crowdLoad,
      recommendedProfileId,
      quietSpot: quietSpot.trim() || 'Zona apartada o salida rápida cercana',
      notes: 'Registrado manualmente en tu mapa sensorial local.',
      coords: {
        x: Math.round(18 + Math.random() * 64),
        y: Math.round(18 + Math.random() * 64),
      },
    };
    onAddPlace(newPlace);
    setSelectedId(newPlace.id);
    setName('');
    setQuietSpot('');
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#1D2422] dark:text-[#EEF2F0] tracking-tight">
            Mapas sensoriales
          </h1>
          <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0] mt-0.5">
            Lugares frecuentes según ruido, luz, afluencia y refugio cercano
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="min-h-[44px] px-3.5 rounded-xl bg-[#5C8D76] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? 'Cerrar' : 'Añadir lugar'}</span>
        </button>
      </div>

      {/* Mapa espacial visual local */}
      <section
        aria-label="Mapa visual de zonas sensoriales"
        className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-3"
      >
        <div className="relative w-full h-48 rounded-xl bg-[#F1F4F1] dark:bg-[#13191E] border border-[#E2E6E2] dark:border-[#263038] overflow-hidden">
          <svg className="absolute inset-0 w-full h-full opacity-35" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 25h100M0 50h100M0 75h100M25 0v100M50 0v100M75 0v100" stroke="currentColor" strokeWidth="0.4" className="text-[#8E9B95]" />
            <circle cx="50" cy="50" r="34" fill="none" stroke="currentColor" strokeWidth="0.4" strokeDasharray="2 2" className="text-[#5C8D76]" />
          </svg>
          {filteredPlaces.map((place) => {
            const color = LOAD_COLOR[place.noiseLoad];
            const isSelected = selectedId === place.id;
            return (
              <button
                key={place.id}
                type="button"
                onClick={() => setSelectedId(place.id)}
                style={{ left: `${place.coords.x}%`, top: `${place.coords.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group focus:outline-none`}
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-white shadow-md transition-transform ${
                    isSelected ? 'scale-125 ring-2 ring-[#1D2422] dark:ring-white' : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: color }}
                >
                  <MapPin className="w-3.5 h-3.5" />
                </span>
                <span className="mt-1 px-1.5 py-0.5 rounded bg-white/90 dark:bg-[#182026]/90 text-[10px] font-semibold text-[#1D2422] dark:text-[#EEF2F0] max-w-[100px] truncate shadow-xs">
                  {place.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filtros de carga sensorial */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'bajo', label: 'Carga baja' },
              { id: 'medio', label: 'Carga media' },
              { id: 'alto', label: 'Carga alta' },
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
      </section>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-3"
        >
          <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0]">Registrar lugar</h2>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre del lugar (ej. Estación Central, Café Norte)"
            className="w-full min-h-[44px] px-3 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-sm text-[#1D2422] dark:text-[#EEF2F0]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Categoría"
              className="min-h-[44px] px-3 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs text-[#1D2422] dark:text-[#EEF2F0]"
            />
            <select
              value={recommendedProfileId}
              onChange={(e) => setRecommendedProfileId(e.target.value)}
              className="min-h-[44px] px-2.5 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs text-[#1D2422] dark:text-[#EEF2F0]"
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  Ajuste: {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <select
              value={noiseLoad}
              onChange={(e) => setNoiseLoad(e.target.value as SensoryLoadLevel)}
              aria-label="Nivel de ruido"
              className="min-h-[44px] px-2 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs text-[#1D2422] dark:text-[#EEF2F0]"
            >
              <option value="bajo">Ruido bajo</option>
              <option value="medio">Ruido medio</option>
              <option value="alto">Ruido alto</option>
            </select>
            <select
              value={lightLoad}
              onChange={(e) => setLightLoad(e.target.value as SensoryLoadLevel)}
              aria-label="Nivel de luz"
              className="min-h-[44px] px-2 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs text-[#1D2422] dark:text-[#EEF2F0]"
            >
              <option value="bajo">Luz baja</option>
              <option value="medio">Luz media</option>
              <option value="alto">Luz alta</option>
            </select>
            <select
              value={crowdLoad}
              onChange={(e) => setCrowdLoad(e.target.value as SensoryLoadLevel)}
              aria-label="Afluencia"
              className="min-h-[44px] px-2 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs text-[#1D2422] dark:text-[#EEF2F0]"
            >
              <option value="bajo">Poca gente</option>
              <option value="medio">Media gente</option>
              <option value="alto">Mucha gente</option>
            </select>
          </div>
          <input
            type="text"
            value={quietSpot}
            onChange={(e) => setQuietSpot(e.target.value)}
            placeholder="Punto tranquilo cercano (opcional)"
            className="w-full min-h-[44px] px-3 rounded-xl bg-[#F4F6F4] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs text-[#1D2422] dark:text-[#EEF2F0]"
          />
          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#5C8D76] text-white text-xs font-semibold"
          >
            Guardar en mapa
          </button>
        </form>
      )}

      {/* Tarjetas de lugares */}
      <div className="space-y-2.5">
        {filteredPlaces.map((place) => {
          const recProfile = profiles.find((p) => p.id === place.recommendedProfileId);
          const isSelected = selectedId === place.id;
          return (
            <div
              key={place.id}
              className={`rounded-2xl bg-white dark:bg-[#182026] border p-4 space-y-2.5 transition ${
                isSelected
                  ? 'border-[#1D2422] dark:border-[#EEF2F0]'
                  : 'border-[#E2E6E2] dark:border-[#263038]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] text-[#5E6B66] dark:text-[#98A6B0]">
                    {place.category} · Ruido: {LOAD_TEXT[place.noiseLoad]} · Luz:{' '}
                    {LOAD_TEXT[place.lightLoad]}
                  </p>
                  <h2 className="text-sm font-bold text-[#1D2422] dark:text-[#EEF2F0] mt-0.5">
                    {place.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onDeletePlace(place.id)}
                  aria-label={`Eliminar lugar ${place.name}`}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#7B8883] hover:text-red-600 dark:hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-[#4B5853] dark:text-[#B4C0C9]">
                <strong>Zona calma:</strong> {place.quietSpot}
              </p>
              <p className="text-xs text-[#5E6B66] dark:text-[#98A6B0]">{place.notes}</p>

              {recProfile && (
                <button
                  type="button"
                  onClick={() =>
                    onSelectProfile(recProfile.id, `Ajuste para ${place.name}: ${recProfile.name}`)
                  }
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#F3F5F3] dark:bg-[#202931] border border-[#E2E6E2] dark:border-[#2D3740] text-xs font-semibold text-[#1D2422] dark:text-[#EEF2F0]"
                >
                  Aplicar ajuste sugerido ({recProfile.name})
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
