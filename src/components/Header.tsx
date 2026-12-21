import {Home, Moon, PlusCircle, Repeat, Settings, Sun, Theater} from 'lucide-react';
import type {TabRoute} from '../types';
import {PWAInstallButton} from './PWAInstallButton';

interface NavigationProps {
  activeTab: TabRoute;
  onNavigate: (tab: TabRoute) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const NAV_ITEMS: Array<{id: TabRoute; label: string; icon: typeof Home; color: string}> = [
  {id: 'home', label: 'خانه', icon: Home, color: '#1F7AE0'},
  {id: 'pantomime', label: 'پانتومیم', icon: Theater, color: '#6D4EF2'},
  {id: 'dowr', label: 'دُور', icon: Repeat, color: '#F25F16'},
  {id: 'words', label: 'افزودن کلمه', icon: PlusCircle, color: '#12B066'},
  {id: 'settings', label: 'تنظیمات', icon: Settings, color: '#475569'},
];

export function Header({activeTab, onNavigate, theme, onToggleTheme}: NavigationProps) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#151E34]/95 backdrop-blur-md border-b-2 border-[#D5E6FA] dark:border-[#243252]">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
        {/* Zone 1: Brand wordmark only */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img
            src="/pwa-192x192.png"
            alt="پانتوم دور"
            className="w-10 h-10 rounded-2xl object-cover border-2 border-[#1F7AE0]/20 shrink-0 shadow-sm"
          />
          <span className="font-display text-2xl sm:text-[27px] tracking-tight text-[#1A5FB4] dark:text-[#7EC1FF]">
            پانتوم دور
          </span>
        </button>

        {/* Zone 2: Playful desktop nav links */}
        <nav className="hidden md:flex items-center gap-2">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`px-4 py-2 rounded-2xl text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                  active
                    ? 'text-white shadow-sm'
                    : 'text-[#3D5070] dark:text-slate-300 hover:bg-[#EDF5FF] dark:hover:bg-[#1F2C4A]'
                }`}
                style={active ? {backgroundColor: item.color} : undefined}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme + install */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-10 h-10 rounded-2xl game-btn game-btn-slate flex items-center justify-center cursor-pointer"
            aria-label={theme === 'dark' ? 'حالت روشن' : 'حالت تاریک'}
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-amber-400" />
            ) : (
              <Moon className="w-5 h-5 text-[#1F7AE0]" />
            )}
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
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#151E34]/95 backdrop-blur-md border-t-2 border-[#D5E6FA] dark:border-[#243252] pb-safe"
    >
      <div className="grid grid-cols-5 h-[66px] px-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="flex flex-col items-center justify-center gap-1 min-h-[52px] cursor-pointer transition-transform active:scale-95"
            >
              <span
                className={`w-10 h-8 rounded-2xl flex items-center justify-center transition-all ${
                  active ? 'text-white shadow-sm -translate-y-0.5' : 'text-slate-400 dark:text-slate-500'
                }`}
                style={active ? {backgroundColor: item.color} : undefined}
              >
                <Icon className="w-[19px] h-[19px]" strokeWidth={active ? 2.5 : 2} />
              </span>
              <span
                className={`text-[10.5px] leading-none whitespace-nowrap ${
                  active ? 'font-extrabold text-slate-900 dark:text-white' : 'font-medium text-slate-500 dark:text-slate-400'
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
