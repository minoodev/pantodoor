import {Crown, Settings, Volume2} from 'lucide-react';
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
            className="sprite-btn w-11 h-11 shrink-0 bg-transparent border-0 p-0"
            aria-label="بستن و بازگشت"
          >
            <img
              src="/assets/ui/buttons/ico_close.png"
              alt="بستن"
              className="w-full h-full object-contain pointer-events-none"
              draggable={false}
            />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="sprite-btn flex items-center gap-2 shrink-0 whitespace-nowrap bg-transparent border-0 p-0"
          >
            <img
              src="/assets/game/app_launcher_logo.png"
              alt="پانتوم دور"
              className="w-11 h-11 object-contain pointer-events-none"
              draggable={false}
            />
            <span className="hidden sm:inline font-display text-2xl text-[#FFE866] drop-shadow-[0_2px_0_rgba(52,18,0,0.9)]">
              پانتوم دور
            </span>
          </button>
        )}

        {/* Center faceted gold-framed title plate with crown */}
        <div className="relative flex flex-col items-center min-w-0">
          <Crown className="w-4 h-4 text-[#FFE866] fill-[#F5B818] -mb-1" />
          <div className="crystal-btn-clip px-6 sm:px-9 py-1 bg-gradient-to-b from-[#4C228F] to-[#261052] border-2 border-[#FACC15] max-w-[240px] sm:max-w-xs">
            <span className="block font-display text-lg sm:text-xl text-[#FFF3B0] leading-tight truncate whitespace-nowrap drop-shadow-[0_2px_0_rgba(0,0,0,0.7)]">
              {ROUTE_TITLES[activeTab]}
            </span>
          </div>
        </div>

        {/* Left side (RTL end): Crystal round sound + settings buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleSound}
            className={`w-10 h-10 rounded-full relative flex items-center justify-center cursor-pointer ${
              soundOn ? 'crystal-round-btn' : 'sprite-btn bg-transparent border-0 p-0 opacity-70 grayscale'
            }`}
            aria-label={soundOn ? 'قطع صدا' : 'وصل صدا'}
          >
            {soundOn ? (
              <Volume2 className="w-4 h-4" />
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
            className="crystal-round-btn w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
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
 * Exact Winged Crystal Bottom Action Bar directly using user's bar_bottom_nav.png sprite
 * (matching image_58c8859d.png 1:1).
 * LTR visual order in artwork: خانه | امتیازات | [شروع بازی / بعدی] | تیم‌ها | تنظیمات
 */
export function BottomNav({
  activeTab,
  onNavigate,
}: Pick<NavigationProps, 'activeTab' | 'onNavigate'>) {
  const zones: Array<{
    id: TabRoute;
    label: string;
    leftPct: string;
    widthPct: string;
    isCenter?: boolean;
  }> = [
    {id: 'home', label: 'خانه', leftPct: '5.5%', widthPct: '17.0%'},
    {id: 'scores', label: 'امتیازات', leftPct: '22.5%', widthPct: '16.5%'},
    {id: 'mode', label: 'شروع بازی', leftPct: '39.0%', widthPct: '22.0%', isCenter: true},
    {id: 'dowr', label: 'تیم‌ها', leftPct: '61.0%', widthPct: '16.5%'},
    {id: 'settings', label: 'تنظیمات', leftPct: '77.5%', widthPct: '17.0%'},
  ];

  const activeZone =
    zones.find(
      (z) =>
        activeTab === z.id ||
        (z.id === 'dowr' && activeTab === 'pantomime') ||
        (z.id === 'mode' && activeTab === 'mode')
    ) ?? zones[0];

  const indicatorLeftPct = parseFloat(activeZone.leftPct) + parseFloat(activeZone.widthPct) * 0.22;
  const indicatorWidthPct = parseFloat(activeZone.widthPct) * 0.56;

  return (
    <nav
      aria-label="اکشن بار پایین"
      dir="ltr"
      className="fixed bottom-0 left-0 right-0 z-40 pb-safe pointer-events-none flex justify-center px-1"
    >
      <div className="relative w-full max-w-[440px] aspect-[960/248] pointer-events-auto select-none bg-transparent">
        <img
          src="/assets/ui/buttons/bar_bottom_nav.png"
          alt="منوی پایین"
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          draggable={false}
        />

        {zones.map((z) => {
          const active = z.id === activeZone.id;
          return (
            <button
              key={z.id}
              type="button"
              onClick={() => onNavigate(z.id)}
              aria-label={z.label}
              aria-current={active ? 'page' : undefined}
              style={{left: z.leftPct, width: z.widthPct}}
              className={`absolute ${
                z.isCenter ? 'top-[2%] h-[88%]' : 'top-[20%] h-[69%]'
              } bg-transparent border-0 cursor-pointer transition-transform active:scale-95 focus:outline-none`}
            />
          );
        })}

        {/* Single smooth sliding neon-yellow underline indicator */}
        <span
          aria-hidden="true"
          style={{left: `${indicatorLeftPct}%`, width: `${indicatorWidthPct}%`}}
          className="pointer-events-none absolute bottom-[12%] h-[4px] rounded-full bg-[#FFE600] shadow-[0_0_12px_#FFE600,0_0_5px_#FFF] transition-[left,width] duration-300 ease-out"
        />
      </div>
    </nav>
  );
}

