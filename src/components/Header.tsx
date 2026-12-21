import {BookOpen, Home, Moon, Repeat, Settings, Sun, Theater} from 'lucide-react';
import type {TabRoute} from '../types';
import {PWAInstallButton} from './PWAInstallButton';

interface NavigationProps {
  activeTab: TabRoute;
  onNavigate: (tab: TabRoute) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const NAV_ITEMS: Array<{id: TabRoute; label: string; icon: typeof Home}> = [
  {id: 'home', label: 'خانه', icon: Home},
  {id: 'pantomime', label: 'پانتومیم', icon: Theater},
  {id: 'dowr', label: 'دُور', icon: Repeat},
  {id: 'words', label: 'کلمات', icon: BookOpen},
  {id: 'settings', label: 'تنظیمات', icon: Settings},
];

export function Header({activeTab, onNavigate, theme, onToggleTheme}: NavigationProps) {
  return (
    <header className="sticky top-0 z-30 h-14 bg-white/90 dark:bg-[#0D111A]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark only */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B5BDB] rounded-lg"
        >
          <img
            src="/pwa-192x192.png"
            alt="پانتوم دور"
            className="w-8 h-8 rounded-lg object-cover shrink-0"
          />
          <span className="font-display text-2xl tracking-tight text-[#1E3085] dark:text-[#91A7FF]">
            پانتوم دور
          </span>
        </button>

        {/* Zone 2: Clean single-line text nav links (desktop) */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
                  active
                    ? 'border-[#1E3085] dark:border-[#748FFC] text-slate-900 dark:text-white font-semibold'
                    : 'border-transparent hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single compact action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label={theme === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
            title={theme === 'dark' ? 'حالت روشن' : 'حالت تاریک'}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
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
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#111622]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
    >
      <div className="grid grid-cols-5 h-15">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] transition-colors cursor-pointer ${
                active
                  ? item.id === 'dowr'
                    ? 'text-[#E8590C] dark:text-[#FF8C42]'
                    : 'text-[#1E3085] dark:text-[#748FFC]'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
              <span className={`text-[10.5px] leading-tight whitespace-nowrap ${active ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
