import {Bell, X} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {ActiveGameView} from './components/ActiveGameView';
import {DowrSetupView} from './components/DowrSetupView';
import {BottomNav, Header} from './components/Header';
import {HomeView} from './components/HomeView';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PantomimeSetupView} from './components/PantomimeSetupView';
import {SettingsView} from './components/SettingsView';
import {WordBankView} from './components/WordBankView';
import type {
  AppSettings,
  GameConfig,
  GameHistoryRecord,
  NotificationLogItem,
  TabRoute,
  Team,
} from './types';
import {soundEngine} from './utils/sound';
import {
  addGameHistory,
  loadGameHistory,
  loadSettings,
  saveSettings,
} from './utils/storage';

interface ActiveMatch {
  config: GameConfig;
  teams: Team[];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabRoute>('home');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [history, setHistory] = useState<GameHistoryRecord[]>(() => loadGameHistory());
  const [activeMatch, setActiveMatch] = useState<ActiveMatch | null>(null);

  const [toast, setToast] = useState<string | null>(null);
  const [inAppNotif, setInAppNotif] = useState<NotificationLogItem | null>(null);

  // Sync Tailwind v4 dark class & sound engine
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    soundEngine.setEnabled(settings.soundEnabled);
    saveSettings(settings);
  }, [settings]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3000);
  }, []);

  const handleToggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleStartGame = (config: GameConfig, teams: Team[]) => {
    soundEngine.playClick();
    setActiveMatch({config, teams});
    window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
  };

  const handleFinishSave = useCallback((record: GameHistoryRecord) => {
    setHistory(addGameHistory(record));
  }, []);

  const handleNavigate = (tab: TabRoute) => {
    soundEngine.playClick();
    setActiveTab(tab);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  // Full-screen active game arena
  if (activeMatch) {
    return (
      <>
        <ActiveGameView
          config={activeMatch.config}
          initialTeams={activeMatch.teams}
          adConfig={settings.ads}
          onExit={() => setActiveMatch(null)}
          onFinishSave={handleFinishSave}
          onOpenAdSettings={() => {
            setActiveMatch(null);
            setActiveTab('settings');
          }}
        />
        <OfflineIndicator />
      </>
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F6F7FB] dark:bg-[#0D111A] text-[#141824] dark:text-[#F1F5F9]">
      <Header
        activeTab={activeTab}
        onNavigate={handleNavigate}
        theme={settings.theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="flex-1">
        {activeTab === 'home' && (
          <HomeView onNavigate={handleNavigate} history={history} adConfig={settings.ads} />
        )}
        {activeTab === 'pantomime' && (
          <PantomimeSetupView
            defaultSound={settings.soundEnabled}
            defaultVibrate={settings.vibrateEnabled}
            defaultAvoidRepeats={settings.avoidRepeats}
            onStartGame={handleStartGame}
          />
        )}
        {activeTab === 'dowr' && (
          <DowrSetupView
            defaultSound={settings.soundEnabled}
            defaultVibrate={settings.vibrateEnabled}
            defaultAvoidRepeats={settings.avoidRepeats}
            onStartGame={handleStartGame}
          />
        )}
        {activeTab === 'words' && (
          <WordBankView
            adConfig={settings.ads}
            onOpenAdSettings={() => handleNavigate('settings')}
            onToast={showToast}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={setSettings}
            onHistoryCleared={() => setHistory([])}
            onToast={showToast}
            onInAppNotif={(item) => setInAppNotif(item)}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-slate-200 dark:border-slate-800 py-5 px-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <span>پانتوم دور</span>
        <span aria-hidden="true"> · </span>
        <span className="font-mono">ir.blpsoft.pantomdoor</span>
        <span aria-hidden="true"> · </span>
        <span>بازی گروهی پانتومیم و دُور کلامی (رایگان با تبلیغات)</span>
      </footer>

      <BottomNav activeTab={activeTab} onNavigate={handleNavigate} />
      <OfflineIndicator />

      {/* Toast message */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-50 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-4 py-3 text-sm font-medium shadow-lg animate-card-pop text-center sm:text-right"
        >
          {toast}
        </div>
      )}

      {/* In-App Notification Fallback Preview */}
      {inAppNotif && (
        <div
          role="alert"
          className="fixed top-16 right-4 left-4 sm:left-auto sm:w-96 z-50 rounded-2xl bg-white dark:bg-[#1B2233] border border-orange-300 dark:border-orange-800 shadow-xl p-4 flex items-start gap-3 animate-card-pop"
        >
          <span className="w-10 h-10 rounded-xl bg-[#E8590C] text-white flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-900 dark:text-white">{inAppNotif.title}</p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
              {inAppNotif.body}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setInAppNotif(null)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            aria-label="بستن اعلان"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
