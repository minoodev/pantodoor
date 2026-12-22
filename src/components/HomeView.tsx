import type {AdConfig, GameHistoryRecord, TabRoute} from '../types';
import {AdBannerSlot} from './AdBannerSlot';
import {PWAInstallButton} from './PWAInstallButton';

interface HomeViewProps {
  onNavigate: (tab: TabRoute) => void;
  history: GameHistoryRecord[];
  adConfig: AdConfig;
}

/**
 * Clean first page: ONLY the exact high-res launcher emblem artwork,
 * exact high-res winged gold "شروع بازی" button sprite, and ONE compact ad slot below.
 */
export function HomeView({onNavigate, adConfig}: HomeViewProps) {
  return (
    <div className="max-w-md mx-auto px-4 pt-6 pb-28 min-h-[calc(100dvh-136px)] flex flex-col items-center justify-between gap-6">
      <div className="w-full flex flex-col items-center justify-center flex-1 gap-6">
        {/* Exact high-resolution launcher emblem from ic_lunc_1a69870d.png */}
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 animate-float-slow">
          <img
            src="/assets/game/app_launcher_logo.png"
            alt="پانتوم دور"
            className="w-full h-full object-contain drop-shadow-[0_18px_36px_rgba(0,0,0,0.75)] select-none pointer-events-none"
            draggable={false}
          />
        </div>

        {/* Exact high-resolution winged gold Start Game button sprite */}
        <button
          type="button"
          onClick={() => onNavigate('mode')}
          className="sprite-btn w-full max-w-[300px] sm:max-w-[330px] focus:outline-none"
          aria-label="شروع بازی"
        >
          <img
            src="/assets/ui/buttons/btn_start.png"
            alt="شروع بازی"
            className="w-full h-auto object-contain drop-shadow-[0_12px_26px_rgba(0,0,0,0.7)] pointer-events-none"
            draggable={false}
          />
        </button>

        <div className="sm:hidden">
          <PWAInstallButton compact />
        </div>
      </div>

      {/* Single compact ad slot below */}
      <div className="w-full">
        <AdBannerSlot
          config={adConfig}
          placement="home_bottom"
          onOpenAdSettings={() => onNavigate('settings')}
        />
      </div>
    </div>
  );
}
