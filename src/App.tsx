import { useEffect, useState } from 'react';
import {
  BookOpen,
  Clock,
  LayoutGrid,
  Map,
  MessageSquare,
  Settings,
  Sliders,
} from 'lucide-react';
import { BreathingModal } from './components/BreathingModal';
import { ChannelsTab } from './components/ChannelsTab';
import { ControlTab } from './components/ControlTab';
import { CreateProfileModal } from './components/CreateProfileModal';
import { HardwareSimulator } from './components/HardwareSimulator';
import { MapsTab } from './components/MapsTab';
import { MessagesTab } from './components/MessagesTab';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallBanner';
import { RoutinesTab } from './components/RoutinesTab';
import { SettingsTab } from './components/SettingsTab';
import { UserManualModal } from './components/UserManualModal';
import { useNexoState } from './hooks/useNexoState';
import { TabId } from './types/nexo';

const NAV_ITEMS: { id: TabId; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'control', label: 'Control', icon: LayoutGrid },
  { id: 'umbrales', label: 'Canales', icon: Sliders },
  { id: 'rutinas', label: 'Rutinas', icon: Clock },
  { id: 'mapas', label: 'Mapas', icon: Map },
  { id: 'comunicacion', label: 'Mensajes', icon: MessageSquare },
  { id: 'ajustes', label: 'Ajustes', icon: Settings },
];

export default function App() {
  const nexo = useNexoState();
  const [activeTab, setActiveTab] = useState<TabId>('control');
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [createProfileOpen, setCreateProfileOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab') as TabId | null;
    const profileParam = params.get('profile');
    const actionParam = params.get('action');

    if (tabParam && NAV_ITEMS.some((item) => item.id === tabParam)) {
      setActiveTab(tabParam);
    }
    if (profileParam) {
      nexo.selectProfile(profileParam);
    }
    if (actionParam === 'breathing') {
      setBreathingOpen(true);
    }
    // Run only once on initial launch
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setClockText(
        new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      );
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const lensOpacity = nexo.preferences.applyScreenLensTint
    ? Math.min(0.28, (nexo.activeProfile.lens.tintPct / 100) * 0.34)
    : 0;

  return (
    <div className="min-h-screen bg-[#F6F7F5] dark:bg-[#11161A] text-[#1D2422] dark:text-[#EEF2F0] flex flex-col">
      {/* Filtro óptico Lens opcional sobre la pantalla */}
      {lensOpacity > 0 && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-30 pointer-events-none transition-colors duration-500"
          style={{
            backgroundColor: nexo.activeProfile.color,
            opacity: lensOpacity,
          }}
        />
      )}

      {/* Barra superior compacta (3 zonas limpias, sin cápsulas decorativas) */}
      <header className="sticky top-0 z-20 h-13 bg-[#F6F7F5]/92 dark:bg-[#11161A]/92 backdrop-blur-md border-b border-[#E2E6E2] dark:border-[#232C34]">
        <div className="max-w-7xl mx-auto h-full px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display text-base font-bold tracking-tight whitespace-nowrap shrink-0">
              NEXO Sensorial
            </span>
            <span className="hidden sm:inline text-xs text-[#5E6B66] dark:text-[#98A6B0] font-mono-tabular whitespace-nowrap">
              {clockText} · Modo local
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-[#5E6B66] dark:text-[#98A6B0] hidden md:inline truncate max-w-[160px]">
              Perfil: <strong className="text-[#1D2422] dark:text-[#EEF2F0]">{nexo.activeProfile.name}</strong>
            </span>
            <button
              type="button"
              onClick={() => setManualOpen(true)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-xl border border-[#D4DBD6] dark:border-[#2C363F] bg-white dark:bg-[#1E262E] text-[#1D2422] dark:text-[#EEF2F0] text-xs font-semibold hover:bg-[#EEF2EE] dark:hover:bg-[#252E37] transition whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#5C8D76] shrink-0" />
              <span>Manual</span>
            </button>
            <PWAInstallButton compact />
          </div>
        </div>
      </header>

      {/* Banner de notificación accesible */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed top-15 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-xl bg-[#1D2422] dark:bg-[#EEF2F0] text-white dark:text-[#11161A] text-xs font-semibold shadow-lg transition-all duration-200 pointer-events-none ${
          nexo.toast ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
        }`}
      >
        {nexo.toast || ''}
      </div>

      {/* Layout responsivo: móvil columna única + escritorio multi-columna */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 lg:px-8 pt-4 pb-24 md:pb-8 grid grid-cols-1 md:grid-cols-[210px_1fr] lg:grid-cols-[220px_1fr_320px] gap-6 items-start">
        {/* Navegación lateral en tablet/escritorio */}
        <aside className="hidden md:block sticky top-20 space-y-1.5" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(item.id)}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-[#182026] text-[#1D2422] dark:text-[#EEF2F0] border border-[#E2E6E2] dark:border-[#263038] shadow-xs'
                    : 'text-[#5E6B66] dark:text-[#98A6B0] hover:bg-white/60 dark:hover:bg-[#182026]/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Área de contenido principal */}
        <main className="min-w-0 space-y-4">
          {/* Simulador inline en móvil/tablet; en escritorio pasa a la columna derecha */}
          <div className="lg:hidden">
            <HardwareSimulator
              profile={nexo.activeProfile}
              expanded={nexo.preferences.showHardwareSimulator}
              onToggleExpanded={() =>
                nexo.setPreferences({
                  showHardwareSimulator: !nexo.preferences.showHardwareSimulator,
                })
              }
              isAudioPlaying={nexo.isAudioPlaying}
              onToggleAudio={nexo.toggleSoundscape}
            />
          </div>

          {activeTab === 'control' && (
            <ControlTab
              profiles={nexo.profiles}
              activeProfile={nexo.activeProfile}
              pauseProfileId={nexo.pauseProfileId}
              onSelectProfile={nexo.selectProfile}
              onDeleteProfile={nexo.deleteCustomProfile}
              onSetPauseProfileId={nexo.setPauseProfileId}
              onOpenCreateProfile={() => setCreateProfileOpen(true)}
              onOpenBreathing={() => setBreathingOpen(true)}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'umbrales' && (
            <ChannelsTab
              profile={nexo.activeProfile}
              isAudioPlaying={nexo.isAudioPlaying}
              applyScreenLensTint={nexo.preferences.applyScreenLensTint}
              hapticsEnabled={nexo.preferences.hapticsEnabled}
              onUpdateProfile={nexo.updateActiveProfile}
              onToggleAudio={nexo.toggleSoundscape}
              onStopAudio={nexo.stopSoundscape}
              onToggleScreenTint={(val) =>
                nexo.setPreferences({ applyScreenLensTint: val })
              }
              onShowToast={nexo.showToast}
            />
          )}

          {activeTab === 'rutinas' && (
            <RoutinesTab
              routines={nexo.routines}
              profiles={nexo.profiles}
              movements={nexo.movements}
              soundChimesEnabled={nexo.preferences.soundChimesEnabled}
              onToggleRoutine={nexo.toggleRoutine}
              onAddRoutine={nexo.addRoutine}
              onDeleteRoutine={nexo.deleteRoutine}
              onSelectProfile={nexo.selectProfile}
              onLogMovement={nexo.logMovement}
            />
          )}

          {activeTab === 'mapas' && (
            <MapsTab
              places={nexo.places}
              profiles={nexo.profiles}
              onAddPlace={nexo.addPlace}
              onDeletePlace={nexo.deletePlace}
              onSelectProfile={nexo.selectProfile}
            />
          )}

          {activeTab === 'comunicacion' && (
            <MessagesTab
              cards={nexo.cards}
              onAddCard={nexo.addCard}
              onDeleteCard={nexo.deleteCard}
              onShowToast={nexo.showToast}
            />
          )}

          {activeTab === 'ajustes' && (
            <SettingsTab
              preferences={nexo.preferences}
              onSetPreferences={nexo.setPreferences}
              onResetAll={nexo.resetAllData}
              onExportBackup={nexo.exportBackup}
              onImportBackup={nexo.importBackup}
              onOpenManual={() => setManualOpen(true)}
              onShowToast={nexo.showToast}
            />
          )}
        </main>

        {/* Columna derecha persistente en escritorio */}
        <aside className="hidden lg:block sticky top-20 space-y-4">
          <HardwareSimulator
            profile={nexo.activeProfile}
            expanded={nexo.preferences.showHardwareSimulator}
            onToggleExpanded={() =>
              nexo.setPreferences({
                showHardwareSimulator: !nexo.preferences.showHardwareSimulator,
              })
            }
            isAudioPlaying={nexo.isAudioPlaying}
            onToggleAudio={nexo.toggleSoundscape}
          />

          <div className="rounded-2xl bg-white dark:bg-[#182026] border border-[#E2E6E2] dark:border-[#263038] p-4 space-y-2">
            <p className="text-xs font-bold text-[#1D2422] dark:text-[#EEF2F0]">
              Resumen del ajuste activo
            </p>
            <div className="text-xs text-[#5E6B66] dark:text-[#98A6B0] space-y-1.5 font-mono-tabular">
              <div className="flex justify-between">
                <span className="font-sans">Perfil</span>
                <span className="font-sans font-semibold text-[#1D2422] dark:text-[#EEF2F0]">
                  {nexo.activeProfile.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans">Luz Beacon</span>
                <span>
                  {nexo.activeProfile.beacon.kelvin}K · {nexo.activeProfile.beacon.brightness}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans">Filtro Lens</span>
                <span>{nexo.activeProfile.lens.tintPct}%</span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans">Audio</span>
                <span>{nexo.activeProfile.audio.attenuationDb} dB</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Barra de navegación inferior móvil (64px, dentro del límite <=15% junto al header) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-20 h-16 bg-white/94 dark:bg-[#182026]/94 backdrop-blur-md border-t border-[#E2E6E2] dark:border-[#263038] px-1 grid grid-cols-6 items-center"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => setActiveTab(item.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center rounded-xl transition ${
                active
                  ? 'text-[#1D2422] dark:text-[#EEF2F0]'
                  : 'text-[#6A7671] dark:text-[#8E9BA5]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold mt-0.5 truncate max-w-full px-0.5">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Modales y estado offline */}
      <BreathingModal
        open={breathingOpen}
        onClose={() => setBreathingOpen(false)}
        soundChimesEnabled={nexo.preferences.soundChimesEnabled}
        hapticsEnabled={nexo.preferences.hapticsEnabled}
      />

      <CreateProfileModal
        open={createProfileOpen}
        onClose={() => setCreateProfileOpen(false)}
        onSave={nexo.addCustomProfile}
      />

      <UserManualModal
        open={manualOpen}
        onClose={() => setManualOpen(false)}
      />

      <OfflineIndicator />
    </div>
  );
}
