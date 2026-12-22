import {Play} from 'lucide-react';
import type {AdConfig, GameHistoryRecord, TabRoute} from '../types';
import {AdBannerSlot} from './AdBannerSlot';
import {PWAInstallButton} from './PWAInstallButton';

interface HomeViewProps {
  onNavigate: (tab: TabRoute) => void;
  history: GameHistoryRecord[];
  adConfig: AdConfig;
}

/**
 * Clean first page: ONLY the exact launcher emblem artwork, high-contrast
 * crystal "شروع بازی" button, and ONE compact ad slot underneath.
 * (No leaderboard clutter on home page!)
 */
export function HomeView({onNavigate, adConfig}: HomeViewProps) {
  return (
    <div className="max-w-md mx-auto px-4 pt-5 pb-28 min-h-[calc(100dvh-136px)] flex flex-col items-center justify-between gap-5">
      <div className="w-full gem-frame">
        <span className="gem-pin -top-1 -right-1" aria-hidden="true" />
        <span className="gem-pin -top-1 -left-1" aria-hidden="true" />
        <span className="gem-pin -bottom-1 -right-1" aria-hidden="true" />
        <span className="gem-pin -bottom-1 -left-1" aria-hidden="true" />

        <div className="gem-frame-inner p-6 flex flex-col items-center text-center gap-6">
          {/* Exact user-provided launcher artwork */}
          <div className="relative w-56 h-56 sm:w-64 sm:h-64 animate-float-slow">
            <img
              src="/assets/game/app_launcher_logo.png"
              alt="پانتوم دور"
              className="w-full h-full object-contain rounded-[36px] drop-shadow-[0_14px_30px_rgba(0,0,0,0.72)] select-none pointer-events-none"
              draggable={false}
            />
          </div>

          <div className="space-y-1">
            <h1 className="font-display text-4xl sm:text-5xl text-transparent bg-clip-text bg-gradient-to-b from-[#FFF9C4] via-[#FFE047] to-[#D97706] drop-shadow-[0_3px_0_rgba(52,18,0,0.95)]">
              دور و پانتومیم
            </h1>
            <p className="text-xs sm:text-sm font-bold text-[#E9D5FF]">
              بازی گروهی دورهمی · آفلاین
            </p>
          </div>

          {/* Primary faceted crystal Start Game CTA */}
          <button
            type="button"
            onClick={() => onNavigate('mode')}
            className="game-btn game-btn-gold w-full min-h-[62px] rounded-2xl px-5 flex items-center justify-center gap-3 cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-[#240C00]/15 border-2 border-[#240C00]/40 flex items-center justify-center shrink-0">
              <Play className="w-5 h-5 fill-current" />
            </span>
            <span className="font-display text-3xl tracking-wide">شروع بازی</span>
          </button>

          <div className="sm:hidden">
            <PWAInstallButton compact />
          </div>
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
