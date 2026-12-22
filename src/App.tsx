import {Bell, X} from 'lucide-react';
import {useCallback, useEffect, useState} from 'react';
import {ActiveGameView} from './components/ActiveGameView';
import {DowrSetupView} from './components/DowrSetupView';
import {GuideView} from './components/GuideView';
import {BottomNav, Header} from './components/Header';
import {HomeView} from './components/HomeView';
import {ModeSelectView} from './components/ModeSelectView';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PantomimeSetupView} from './components/PantomimeSetupView';
import {ScoresView} from './components/ScoresView';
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
  clearGameHistory,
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

  useEffect(() => {
    document.documentElement.classList.add('dark');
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
          onExit={() => {
            soundEngine.stopTensionMusic();
            setActiveMatch(null);
          }}
          onFinishSave={handleFinishSave}
          onOpenAdSettings={() => {
            soundEngine.stopTensionMusic();
            setActiveMatch(null);
            setActiveTab('settings');
          }}
        />
        <OfflineIndicator />
      </>
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col text-[#F8F6FF]">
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
        {activeTab === 'mode' && (
          <ModeSelectView
            onSelectMode={(route) => handleNavigate(route)}
            onBack={() => handleNavigate('home')}
            onOpenSettings={() => handleNavigate('settings')}
          />
        )}
        {activeTab === 'scores' && (
          <ScoresView
            history={history}
            onNavigate={handleNavigate}
            onClearHistory={() => {
              clearGameHistory();
              setHistory([]);
              showToast('تاریخچه امتیازات پاک شد');
            }}
          />
        )}
        {activeTab === 'pantomime' && (
          <PantomimeSetupView
            defaultSound={settings.soundEnabled}
            defaultVibrate={settings.vibrateEnabled}
            defaultAvoidRepeats={settings.avoidRepeats}
            onStartGame={handleStartGame}
            onBack={() => handleNavigate('mode')}
          />
        )}
        {activeTab === 'dowr' && (
          <DowrSetupView
            defaultSound={settings.soundEnabled}
            defaultVibrate={settings.vibrateEnabled}
            defaultAvoidRepeats={settings.avoidRepeats}
            onStartGame={handleStartGame}
            onBack={() => handleNavigate('mode')}
          />
        )}
        {activeTab === 'words' && (
          <WordBankView
            adConfig={settings.ads}
            onOpenAdSettings={() => handleNavigate('settings')}
            onToast={showToast}
          />
        )}
        {activeTab === 'guide' && <GuideView onNavigate={handleNavigate} />}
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

      <footer className="hidden md:block border-t-2 border-purple-500/35 bg-[#150835]/80 py-5 px-6 text-center text-xs font-semibold text-purple-200/80">
        <span>پانتوم دور</span>
        <span aria-hidden="true"> · </span>
        <span className="font-mono text-[#FFE899]">ir.blpsoft.pantomdoor</span>
        <span aria-hidden="true"> · </span>
        <span>بازی گروهی دُور (میز گرد زنده) و پانتومیم</span>
      </footer>

      <BottomNav activeTab={activeTab} onNavigate={handleNavigate} />
      <OfflineIndicator />

      {/* Playful Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-50 rounded-2xl border-2 border-[#A7F9CE] bg-gradient-to-b from-[#25D37B] to-[#0A944F] text-white px-4 py-3.5 text-sm font-extrabold shadow-xl animate-card-pop text-center sm:text-right"
        >
          {toast}
        </div>
      )}

      {/* In-App Notification Fallback Preview */}
      {inAppNotif && (
        <div
          role="alert"
          className="fixed top-18 right-4 left-4 sm:left-auto sm:w-96 z-50 stage-panel-gold p-4 flex items-start gap-3 animate-card-pop"
        >
          <span className="w-11 h-11 rounded-2xl bg-gradient-to-b from-[#FFE047] to-[#EA6800] text-[#361800] flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-extrabold text-white">{inAppNotif.title}</p>
            <p className="text-xs text-purple-100 mt-0.5 leading-relaxed">{inAppNotif.body}</p>
          </div>
          <button
            type="button"
            onClick={() => setInAppNotif(null)}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-purple-200 hover:bg-purple-800/60 cursor-pointer shrink-0"
            aria-label="بستن اعلان"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
