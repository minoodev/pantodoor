import {Crown, Home, Play, Settings, Trophy, Users, Volume2, VolumeX, X} from 'lucide-react';
import type {TabRoute} from '../types';
import {soundEngine} from '../utils/sound';
import {useState} from 'react';
import {PWAInstallButton} from './PWAInstallButton';

interface NavigationProps {
  activeTab: TabRoute;
  onNavigate: (tab: TabRoute) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const ROUTE_TITLES: Record<TabRoute, string> = {
  home: 'دور و پانتومیم',
  mode: 'انتخاب حالت بازی',
  dowr: 'تنظیمات بازی دُور',
  pantomime: 'تنظیمات پانتومیم',
  scores: 'جدول امتیازات',
  words: 'کلمات من',
  settings: 'تنظیمات بازی',
};

export function Header({activeTab, onNavigate}: NavigationProps) {
  const [soundOn, setSoundOn] = useState(true);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    soundEngine.setEnabled(next);
  };

  return (
    <header className="sticky top-0 z-30 h-16 crystal-header-bar px-3 sm:px-5">
      <div className="max-w-5xl mx-auto h-full flex items-center justify-between gap-2">
        {/* Right side (RTL start): X close/back button or brand logo */}
        {activeTab !== 'home' ? (
          <button
            type="button"
            onClick={() => onNavigate(activeTab === 'dowr' || activeTab === 'pantomime' ? 'mode' : 'home')}
            className="game-btn game-btn-red w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="بستن و بازگشت"
          >
            <X className="w-5 h-5" strokeWidth={3} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <img
              src="/assets/game/app_launcher_logo.png"
              alt="پانتوم دور"
              className="w-10 h-10 rounded-xl object-cover border-2 border-[#FDE68A] shadow-md"
              draggable={false}
            />
            <span className="hidden sm:inline font-display text-2xl text-[#FFE866] drop-shadow-[0_2px_0_rgba(52,18,0,0.9)]">
              پانتوم دور
            </span>
          </button>
        )}

        {/* Center faceted gold-framed title plate with crown */}
        <div className="relative flex flex-col items-center min-w-0">
          <Crown className="w-4 h-4 text-[#FFE866] fill-[#F5B818] -mb-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]" />
          <div className="crystal-btn-clip px-6 sm:px-9 py-1 bg-gradient-to-b from-[#4C228F] to-[#261052] border-2 border-[#FACC15] shadow-[0_4px_12px_rgba(0,0,0,0.5)] max-w-[240px] sm:max-w-xs">
            <span className="block font-display text-lg sm:text-xl text-[#FFF3B0] leading-tight truncate whitespace-nowrap drop-shadow-[0_2px_0_rgba(0,0,0,0.7)]">
              {ROUTE_TITLES[activeTab]}
            </span>
          </div>
        </div>

        {/* Left side (RTL end): circular sound + settings crystal buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleSound}
            className={`game-btn w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
              soundOn ? 'game-btn-blue' : 'game-btn-slate opacity-80'
            }`}
            aria-label={soundOn ? 'قطع صدا' : 'وصل صدا'}
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="game-btn game-btn-blue w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
            aria-label="تنظیمات"
          >
            <Settings className="w-4 h-4" />
          </button>
          <div className="hidden md:block mr-1">
            <PWAInstallButton compact />
          </div>
        </div>
      </div>
    </header>
  );
}

/**
 * Faceted Winged Bottom Action Bar matching image_2ca7dfb0.png:
 * خانه | امتیازات | [Elevated Gold Hex: شروع بازی] | تیم‌ها | تنظیمات
 */
export function BottomNav({
  activeTab,
  onNavigate,
}: Pick<NavigationProps, 'activeTab' | 'onNavigate'>) {
  const navItems: Array<{id: TabRoute; label: string; icon: typeof Home; isCenter?: boolean}> = [
    {id: 'home', label: 'خانه', icon: Home},
    {id: 'scores', label: 'امتیازات', icon: Trophy},
    {id: 'mode', label: 'شروع بازی', icon: Play, isCenter: true},
    {id: 'dowr', label: 'تیم‌ها', icon: Users},
    {id: 'settings', label: 'تنظیمات', icon: Settings},
  ];

  return (
    <nav
      aria-label="اکشن بار پایین"
      className="fixed bottom-0 left-0 right-0 z-40 crystal-bottom-bar pb-safe"
    >
      <div className="max-w-lg mx-auto grid grid-cols-5 items-end h-[66px] px-2 relative">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;

          if (item.isCenter) {
            return (
              <div key={item.id} className="flex flex-col items-center justify-end -mt-6">
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="game-btn game-btn-gold w-14 h-14 crystal-hex flex items-center justify-center cursor-pointer shadow-[0_8px_20px_rgba(0,0,0,0.65)]"
                  aria-label="شروع بازی"
                >
                  <Icon className="w-7 h-7 fill-current translate-x-[-1px]" />
                </button>
                <span className="text-[10px] font-extrabold text-[#FFE866] mt-0.5 mb-1 whitespace-nowrap">
                  {item.label}
                </span>
              </div>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="flex flex-col items-center justify-center gap-0.5 h-[58px] cursor-pointer transition-transform active:scale-95"
            >
              <span
                className={`w-9 h-8 rounded-xl flex items-center justify-center transition-all ${
                  active
                    ? 'bg-gradient-to-b from-[#38BDF8] to-[#1D4ED8] text-white border border-[#FDE68A] shadow-[0_0_12px_rgba(56,189,248,0.5)]'
                    : 'text-[#C4B5FD]'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.6 : 2.1} />
              </span>
              <span
                className={`text-[10px] leading-none whitespace-nowrap ${
                  active ? 'font-extrabold text-[#FFE866]' : 'font-semibold text-[#E9D5FF]/85'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
