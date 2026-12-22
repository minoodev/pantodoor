import {Crown} from 'lucide-react';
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
  guide: 'آموزش و قوانین بازی',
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

        {/* Left side (RTL end): Matching gold-beveled octagonal crystal sound & settings sprites */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleSound}
            className={`sprite-btn w-11 h-11 shrink-0 bg-transparent border-0 p-0 ${soundOn ? '' : 'opacity-85'}`}
            aria-label={soundOn ? 'قطع صدا' : 'وصل صدا'}
          >
            <img
              src={soundOn ? '/assets/ui/buttons/ico_sound_on.png' : '/assets/ui/buttons/ico_sound.png'}
              alt={soundOn ? 'صدا روشن' : 'صدا خاموش'}
              className="w-full h-full object-contain pointer-events-none"
              draggable={false}
            />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="sprite-btn w-11 h-11 shrink-0 bg-transparent border-0 p-0"
            aria-label="تنظیمات"
          >
            <img
              src="/assets/ui/buttons/ico_settings.png"
              alt="تنظیمات"
              className="w-full h-full object-contain pointer-events-none"
              draggable={false}
            />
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
 * Exact Winged Crystal Bottom Action Bar directly using bar_bottom_nav.png
 * RTL order (Right -> Left): خانه | پانتومیم | [شروع بازی / بعدی] | دُور | آموزش
 * (Visual LTR placement in container: آموزش | دُور | [شروع بازی / بعدی] | پانتومیم | خانه)
 */
export function BottomNav({
  activeTab,
  onNavigate,
}: Pick<NavigationProps, 'activeTab' | 'onNavigate'>) {
  const zones: Array<{
    id: TabRoute;
    label: string;
    iconSrc?: string;
    leftPct: string;
    widthPct: string;
    isCenter?: boolean;
  }> = [
    {id: 'guide', label: 'آموزش', iconSrc: '/assets/ui/buttons/nav_ico_guide_gold.png', leftPct: '8.3%', widthPct: '14.1%'},
    {id: 'dowr', label: 'دُور', iconSrc: '/assets/ui/buttons/nav_ico_dowr_gold.png', leftPct: '22.9%', widthPct: '15.1%'},
    {id: 'mode', label: 'شروع بازی', leftPct: '38.5%', widthPct: '22.9%', isCenter: true},
    {id: 'pantomime', label: 'پانتومیم', iconSrc: '/assets/ui/buttons/nav_ico_pantomime_gold.png', leftPct: '62.0%', widthPct: '15.3%'},
    {id: 'home', label: 'خانه', iconSrc: '/assets/ui/buttons/nav_ico_home_gold.png', leftPct: '77.7%', widthPct: '14.0%'},
  ];

  const activeZone =
    zones.find((z) => activeTab === z.id) ??
    (activeTab === 'scores' || activeTab === 'words' || activeTab === 'settings' ? null : zones[4]);

  const indicatorLeftPct = activeZone
    ? parseFloat(activeZone.leftPct) + parseFloat(activeZone.widthPct) * 0.2
    : 0;
  const indicatorWidthPct = activeZone ? parseFloat(activeZone.widthPct) * 0.6 : 0;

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
          const active = activeZone?.id === z.id;
          return (
            <button
              key={z.id}
              type="button"
              onClick={() => onNavigate(z.id)}
              aria-label={z.label}
              aria-current={active ? 'page' : undefined}
              style={{left: z.leftPct, width: z.widthPct}}
              className={`absolute ${
                z.isCenter
                  ? 'top-[2%] h-[88%]'
                  : 'top-[33%] h-[52%] flex flex-col items-center justify-center gap-0.5 pt-0.5 pb-1'
              } bg-transparent border-0 p-0 cursor-pointer transition-transform active:scale-95 focus:outline-none group`}
            >
              {z.iconSrc && (
                <>
                  <img
                    src={z.iconSrc}
                    alt=""
                    draggable={false}
                    className={`w-[52%] max-w-[36px] aspect-square object-contain pointer-events-none transition-all duration-200 ${
                      active
                        ? 'scale-105 brightness-115 drop-shadow-[0_2px_6px_rgba(255,224,71,0.65)]'
                        : 'opacity-95 group-hover:brightness-110'
                    }`}
                  />
                  <span
                    dir="rtl"
                    className={`font-extrabold leading-none text-[11px] sm:text-[12px] tracking-tight whitespace-nowrap drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.95)] ${
                      active ? 'text-[#FFE866]' : 'text-white'
                    }`}
                  >
                    {z.label}
                  </span>
                </>
              )}
            </button>
          );
        })}

        {/* Single smooth sliding neon-yellow underline indicator */}
        {activeZone && (
          <span
            aria-hidden="true"
            style={{left: `${indicatorLeftPct}%`, width: `${indicatorWidthPct}%`}}
            className="pointer-events-none absolute bottom-[12%] h-[4px] rounded-full bg-[#FFE600] shadow-[0_0_12px_#FFE600,0_0_5px_#FFF] transition-[left,width] duration-300 ease-out"
          />
        )}
      </div>
    </nav>
  );
}

