import {Coins, Home, PlusCircle, Repeat, Settings, Theater} from 'lucide-react';
import type {TabRoute} from '../types';
import {formatFaNumber, getAllWords} from '../data/wordBank';
import {useMemo} from 'react';
import {PWAInstallButton} from './PWAInstallButton';

interface NavigationProps {
  activeTab: TabRoute;
  onNavigate: (tab: TabRoute) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const NAV_ITEMS: Array<{id: TabRoute; label: string; icon: typeof Home; grad: string}> = [
  {id: 'home', label: 'خانه', icon: Home, grad: 'linear-gradient(180deg, #FFE047, #EA6800)'},
  {id: 'pantomime', label: 'پانتومیم', icon: Theater, grad: 'linear-gradient(180deg, #B56BFF, #6D28D9)'},
  {id: 'dowr', label: 'دُور', icon: Repeat, grad: 'linear-gradient(180deg, #4CC3FF, #1D4ED8)'},
  {id: 'words', label: 'افزودن کلمه', icon: PlusCircle, grad: 'linear-gradient(180deg, #4CF59F, #059669)'},
  {id: 'settings', label: 'تنظیمات', icon: Settings, grad: 'linear-gradient(180deg, #F472B6, #BE185D)'},
];

export function Header({activeTab, onNavigate}: NavigationProps) {
  const totalWords = useMemo(() => getAllWords().length, []);

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#170A3D]/90 backdrop-blur-md border-b-2 border-purple-500/40 shadow-[0_6px_24px_rgba(7,3,24,0.55)]">
      <div className="max-w-6xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-4">
        {/* Brand emblem matching theatrical purple game-show UI */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="relative w-10 h-10 rounded-2xl bg-gradient-to-br from-[#38BDF8] via-[#7C3AED] to-[#EC4899] p-[2px] shadow-[0_0_14px_rgba(168,85,247,0.55)]">
            <img
              src="/pwa-192x192.png"
              alt="پانتوم دور"
              className="w-full h-full rounded-[14px] object-cover"
            />
          </span>
          <span className="font-display text-2xl sm:text-[28px] tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-[#FFF3A8] via-[#FFD447] to-[#FF8A00] drop-shadow-[0_2px_0_rgba(68,20,0,0.85)]">
            پانتوم دور
          </span>
        </button>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-2">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`px-4 py-2 rounded-2xl text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  active
                    ? 'text-white shadow-[0_3px_0_rgba(0,0,0,0.45)] border border-white/50'
                    : 'text-purple-100/85 hover:bg-purple-800/50 border border-transparent'
                }`}
                style={active ? {background: item.grad} : undefined}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Locked Vault Badge + PWA install */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('words')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#241059] border-2 border-[#FBBF24]/80 text-[#FFE899] text-xs font-extrabold tabular-nums shadow-[0_0_12px_rgba(251,191,36,0.28)] cursor-pointer hover:brightness-110"
            title="موجودی صندوقچه مخفی کلمات"
          >
            <Coins className="w-4 h-4 text-[#FBBF24]" />
            <span>{formatFaNumber(totalWords)}</span>
          </button>
          <div className="hidden sm:block">
            <PWAInstallButton compact />
          </div>
        </div>
      </div>
    </header>
  );
}

export function BottomNav({
  activeTab,
  onNavigate,
}: Pick<NavigationProps, 'activeTab' | 'onNavigate'>) {
  return (
    <nav
      aria-label="منوی پایین"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#170A3D]/95 backdrop-blur-md border-t-2 border-purple-500/45 shadow-[0_-6px_24px_rgba(7,3,24,0.65)] pb-safe"
    >
      <div className="grid grid-cols-5 h-[68px] px-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="flex flex-col items-center justify-center gap-1 min-h-[54px] cursor-pointer transition-transform active:scale-95"
            >
              <span
                className={`w-10 h-8 rounded-2xl flex items-center justify-center transition-all ${
                  active
                    ? 'text-white -translate-y-1 shadow-[0_0_14px_rgba(192,132,252,0.6)] border border-white/50'
                    : 'text-purple-300/70'
                }`}
                style={active ? {background: item.grad} : undefined}
              >
                <Icon className="w-[19px] h-[19px]" strokeWidth={active ? 2.6 : 2} />
              </span>
              <span
                className={`text-[10.5px] leading-none whitespace-nowrap ${
                  active ? 'font-extrabold text-[#FFE899]' : 'font-semibold text-purple-200/70'
                }`}
              >
                {item.id === 'words' ? 'کلمه من' : item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
