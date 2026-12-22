import {Crown, Play, Settings, Volume2, VolumeX} from 'lucide-react';
import {useState} from 'react';
import type {TabRoute} from '../types';
import {soundEngine} from '../utils/sound';
import {PWAInstallButton} from './PWAInstallButton';

interface NavigationProps {
  activeTab: TabRoute;
  onNavigate: (tab: TabRoute) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const ROUTE_TITLES: Record<TabRoute, string> = {
  home: 'پانتوم دور',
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
        {/* Right side (RTL start): Exact octagonal red X close sprite or brand logo */}
        {activeTab !== 'home' ? (
          <button
            type="button"
            onClick={() => onNavigate(activeTab === 'dowr' || activeTab === 'pantomime' ? 'mode' : 'home')}
            className="sprite-btn w-11 h-11 shrink-0"
            aria-label="بستن و بازگشت"
          >
            <img
              src="/assets/ui/buttons/ico_close.png"
              alt="بستن"
              className="w-full h-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.55)] pointer-events-none"
              draggable={false}
            />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="sprite-btn flex items-center gap-2 shrink-0 whitespace-nowrap"
          >
            <img
              src="/assets/game/app_launcher_logo.png"
              alt="پانتوم دور"
              className="w-11 h-11 object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)] pointer-events-none"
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

        {/* Left side (RTL end): Exact octagonal jewel sound + settings buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleSound}
            className={`sprite-btn w-10 h-10 relative ${soundOn ? '' : 'opacity-60 grayscale'}`}
            aria-label={soundOn ? 'قطع صدا' : 'وصل صدا'}
          >
            {soundOn ? (
              <span className="w-full h-full rounded-full bg-gradient-to-b from-[#38BDF8] to-[#133EA3] border-2 border-[#FDE68A] flex items-center justify-center text-white shadow-md">
                <Volume2 className="w-4 h-4" />
              </span>
            ) : (
              <img
                src="/assets/ui/buttons/ico_sound.png"
                alt="صدا خاموش"
                className="w-full h-full object-contain pointer-events-none"
                draggable={false}
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="sprite-btn w-10 h-10 rounded-full bg-gradient-to-b from-[#38BDF8] to-[#133EA3] border-2 border-[#FDE68A] flex items-center justify-center text-white shadow-md"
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
 * Winged Crystal Bottom Action Bar using exact user octagonal jewel sprites:
 * خانه (ico_home) | امتیازات (ico_trophy) | [Gold Play] | تیم‌ها (ico_teams) | تنظیمات
 */
export function BottomNav({
  activeTab,
  onNavigate,
}: Pick<NavigationProps, 'activeTab' | 'onNavigate'>) {
  const navItems: Array<{
    id: TabRoute;
    label: string;
    sprite?: string;
    isCenter?: boolean;
  }> = [
    {id: 'home', label: 'خانه', sprite: '/assets/ui/buttons/ico_home.png'},
    {id: 'scores', label: 'امتیازات', sprite: '/assets/ui/buttons/ico_trophy.png'},
    {id: 'mode', label: 'شروع بازی', isCenter: true},
    {id: 'dowr', label: 'تیم‌ها', sprite: '/assets/ui/buttons/ico_teams.png'},
    {id: 'settings', label: 'تنظیمات'},
  ];

  return (
    <nav
      aria-label="اکشن بار پایین"
      className="fixed bottom-0 left-0 right-0 z-40 crystal-bottom-bar pb-safe"
    >
      <div className="max-w-lg mx-auto grid grid-cols-5 items-end h-[68px] px-2 relative">
        {navItems.map((item) => {
          const active = activeTab === item.id;

          if (item.isCenter) {
            return (
              <div key={item.id} className="flex flex-col items-center justify-end -mt-6">
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="sprite-btn w-14 h-14 crystal-hex bg-gradient-to-b from-[#FFE866] via-[#F5B818] to-[#C97704] border-[3px] border-[#FFF7B2] flex items-center justify-center shadow-[0_8px_20px_rgba(0,0,0,0.65)] text-[#240C00]"
                  aria-label="شروع بازی"
                >
                  <Play className="w-7 h-7 fill-current translate-x-[-1px]" />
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
              className={`sprite-btn flex flex-col items-center justify-center gap-0.5 h-[62px] ${
                active ? 'scale-105' : 'opacity-85'
              }`}
            >
              {item.sprite ? (
                <img
                  src={item.sprite}
                  alt={item.label}
                  className={`w-9 h-9 object-contain pointer-events-none ${
                    active ? 'drop-shadow-[0_0_10px_rgba(253,224,71,0.75)]' : ''
                  }`}
                  draggable={false}
                />
              ) : (
                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center border-2 ${
                    active
                      ? 'bg-gradient-to-b from-[#38BDF8] to-[#133EA3] border-[#FDE68A] text-white shadow-[0_0_10px_rgba(56,189,248,0.6)]'
                      : 'bg-gradient-to-b from-[#4C228F] to-[#261052] border-[#A78BFA]/70 text-[#E9D5FF]'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                </span>
              )}
              <span
                className={`text-[10px] leading-none whitespace-nowrap ${
                  active ? 'font-extrabold text-[#FFE866]' : 'font-semibold text-[#E9D5FF]/90'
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
