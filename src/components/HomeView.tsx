import {
  BookOpen,
  Crown,
  Lightbulb,
  Lock,
  Play,
  PlusCircle,
  Settings,
  Theater,
  Trophy,
  Users,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {CATEGORIES} from '../data/categories';
import {formatFaNumber, getAllWords, loadCustomWords} from '../data/wordBank';
import type {AdConfig, GameHistoryRecord, TabRoute} from '../types';
import {AdBannerSlot} from './AdBannerSlot';
import {PWAInstallButton} from './PWAInstallButton';
import {PlayerAvatar} from './PlayerAvatar';

interface HomeViewProps {
  onNavigate: (tab: TabRoute) => void;
  history: GameHistoryRecord[];
  adConfig: AdConfig;
}

export function HomeView({onNavigate, history, adConfig}: HomeViewProps) {
  const [showGuide, setShowGuide] = useState(false);

  const stats = useMemo(() => {
    const total = getAllWords().length;
    const custom = loadCustomWords().length;
    return {total, custom};
  }, []);

  // Build ranked summary for the clean Reference Leaderboard (امتیاز | تیم | رتبه)
  const latestTeams = history[0]?.teams ?? [];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 pb-28 md:pb-12 space-y-5">
      {/* Compact 3D Theatrical Entry Card matching image_cc881429.png */}
      <section className="relative overflow-hidden rounded-[30px] border-[3px] border-[#FFD447]/85 shadow-[0_14px_40px_rgba(0,0,0,0.65)] bg-[#14082E]">
        <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[290px] overflow-hidden">
          <img
            src="/assets/game/hero_logo_stage.jpg"
            alt="پانتوم دور"
            className="w-full h-full object-cover object-center select-none pointer-events-none"
            draggable={false}
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#12062B] via-[#12062B]/25 to-transparent"
            aria-hidden="true"
          />

          {/* Bold Golden 3D Emblem Title & Purple Ribbon Overlay */}
          <div className="absolute inset-x-0 bottom-3 sm:bottom-5 flex flex-col items-center text-center px-3">
            <h1 className="font-display text-6xl sm:text-7xl leading-none text-transparent bg-clip-text bg-gradient-to-b from-[#FFF9C4] via-[#FFD447] to-[#FF7B00] drop-shadow-[0_5px_0_rgba(74,20,0,0.95)]">
              دور
            </h1>
            <div className="mt-1 px-6 py-1 rounded-xl bg-gradient-to-r from-[#5B21B6] via-[#8B35FF] to-[#5B21B6] border-2 border-[#E9D5FF]/80 shadow-[0_4px_14px_rgba(139,53,255,0.65)]">
              <span className="font-display text-lg sm:text-xl text-white tracking-wide">
                دور و پانتومیم
              </span>
            </div>
            <p className="mt-1.5 text-[11px] font-bold text-[#FFE899] tabular-nums inline-flex items-center gap-1.5">
              <Lock className="w-3 h-3" />
              <span>{formatFaNumber(stats.total)} کلمه مخفی</span>
              <span aria-hidden="true">·</span>
              <span>{formatFaNumber(CATEGORIES.length)} موضوع</span>
              <span aria-hidden="true">·</span>
              <span>آفلاین</span>
            </p>
          </div>
        </div>

        {/* Glossy 3D Left-Icon Button Stack matching reference UI kit */}
        <div className="p-4 sm:p-5 bg-gradient-to-b from-[#1A0B3B] to-[#0F0524] space-y-2.5">
          <button
            type="button"
            onClick={() => onNavigate('mode')}
            className="game-btn game-btn-gold w-full min-h-[60px] rounded-2xl px-3 flex items-center gap-3 cursor-pointer"
          >
            <span className="w-11 h-11 rounded-full bg-white/30 border-2 border-white/70 flex items-center justify-center shrink-0 shadow-inner">
              <Play className="w-6 h-6 fill-current" />
            </span>
            <span className="font-display text-2xl sm:text-3xl flex-1 text-center pl-11">
              شروع بازی
            </span>
          </button>

          <div className="grid sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('dowr')}
              className="game-btn game-btn-violet w-full min-h-[54px] rounded-2xl px-3 flex items-center gap-2.5 cursor-pointer"
            >
              <span className="w-9 h-9 rounded-full bg-white/25 border border-white/55 flex items-center justify-center shrink-0">
                <Lightbulb className="w-5 h-5 text-[#FFE047]" />
              </span>
              <span className="flex-1 text-right">
                <span className="block font-display text-xl leading-none">دُور میز زنده</span>
                <span className="block text-[10px] font-bold text-purple-100/90 mt-0.5">
                  ۴ تا ۱۰ نفر · ۴ میز سه‌بعدی
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('pantomime')}
              className="game-btn game-btn-blue w-full min-h-[54px] rounded-2xl px-3 flex items-center gap-2.5 cursor-pointer"
            >
              <span className="w-9 h-9 rounded-full bg-white/25 border border-white/55 flex items-center justify-center shrink-0">
                <Theater className="w-5 h-5 text-white" />
              </span>
              <span className="flex-1 text-right">
                <span className="block font-display text-xl leading-none">پانتومیم</span>
                <span className="block text-[10px] font-bold text-sky-100/90 mt-0.5">
                  ۲ تا ۵ تیم دلخواه (۲-۲، ۵-۵)
                </span>
              </span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="game-btn game-btn-blue min-h-[48px] rounded-2xl px-2 flex items-center justify-center gap-1.5 font-extrabold text-xs sm:text-sm cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-white/22 border border-white/50 flex items-center justify-center shrink-0">
                <Settings className="w-3.5 h-3.5" />
              </span>
              <span>تنظیمات</span>
            </button>
            <button
              type="button"
              onClick={() => setShowGuide((v) => !v)}
              className="game-btn game-btn-green min-h-[48px] rounded-2xl px-2 flex items-center justify-center gap-1.5 font-extrabold text-xs sm:text-sm cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-white/22 border border-white/50 flex items-center justify-center shrink-0">
                <BookOpen className="w-3.5 h-3.5" />
              </span>
              <span>راهنما</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('words')}
              className="game-btn game-btn-red min-h-[48px] rounded-2xl px-2 flex items-center justify-center gap-1.5 font-extrabold text-xs sm:text-sm cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-white/22 border border-white/50 flex items-center justify-center shrink-0">
                <PlusCircle className="w-3.5 h-3.5" />
              </span>
              <span>کلمه من</span>
            </button>
          </div>

          <div className="sm:hidden flex justify-center pt-1">
            <PWAInstallButton />
          </div>
        </div>
      </section>

      {/* Expandable Quick Rules */}
      {showGuide && (
        <section className="stage-panel p-4 sm:p-5 space-y-3 animate-card-pop">
          <h2 className="font-display text-2xl text-[#FFE047]">راهنمای سریع بازی</h2>
          <div className="grid sm:grid-cols-2 gap-3 text-xs sm:text-sm text-purple-100 leading-relaxed">
            <div className="rounded-2xl bg-[#160B3A] border border-sky-400/40 p-3.5 space-y-1">
              <p className="font-extrabold text-[#7DD3FC]">🔵 بازی دُور (تیم‌های دونفره):</p>
              <p>
                ۴، ۶، ۸ یا ۱۰ نفر به صورت دونفره روبه‌روی هم دور میز سه‌بعدی می‌نشینند. فقط دو دکمه دارید:
                <strong> «صحیح»</strong> (امتیاز سرعتی تا +۱۰ و پاس خودکار) و
                <strong> «کلمه بعدی»</strong> (کلمه سخت با ۱- امتیاز). در پایان زمان هر تیم گوشی دستش باشد جریمه ۲-، ۵- یا ۱۰- می‌گیرد!
              </p>
            </div>
            <div className="rounded-2xl bg-[#160B3A] border border-purple-400/40 p-3.5 space-y-1">
              <p className="font-extrabold text-[#E9D5FF]">🟣 پانتومیم (۲ تا ۵ تیم دلخواه):</p>
              <p>
                تیم‌های ۲ به ۲، ۵ به ۵، سه‌تیمه یا چهارتیمه بسازید. فقط با حرکت اجرا کنید؛ خطا تنها امتیاز کم می‌کند و بازی متوقف نمی‌شود!
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Clean Reference Leaderboard Table (امتیاز | تیم | رتبه) */}
      <section className="stage-panel overflow-hidden">
        <div className="px-4 py-3 border-b border-purple-500/35 flex items-center justify-between gap-3 bg-[#24104F]/80">
          <h2 className="font-display text-xl sm:text-2xl text-[#FFE047] inline-flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#FBBF24]" />
            <span>جدول امتیازات</span>
          </h2>
          <span className="text-[11px] font-extrabold text-purple-200 tabular-nums">
            {formatFaNumber(history.length)} مسابقه · {formatFaNumber(stats.custom)} کلمه من
          </span>
        </div>

        {latestTeams.length > 0 ? (
          <div className="divide-y divide-purple-500/25">
            <div className="grid grid-cols-12 px-4 py-2 text-[11px] font-extrabold text-[#FFE899] bg-[#160A36]/75">
              <span className="col-span-2 text-center">رتبه</span>
              <span className="col-span-7 text-right">تیم</span>
              <span className="col-span-3 text-left">امتیاز</span>
            </div>
            {latestTeams.map((t, idx) => (
              <div
                key={`${t.name}_${idx}`}
                className={`grid grid-cols-12 items-center px-4 py-2.5 text-sm ${
                  idx === 0 ? 'bg-[#FFE047]/10' : ''
                }`}
              >
                <div className="col-span-2 flex justify-center">
                  {idx === 0 ? (
                    <Crown className="w-5 h-5 text-[#FFE047] fill-[#FFB703]" />
                  ) : (
                    <span className="font-extrabold text-purple-200 tabular-nums">
                      {formatFaNumber(idx + 1)}
                    </span>
                  )}
                </div>
                <div className="col-span-7 flex items-center gap-2 min-w-0">
                  <PlayerAvatar index={idx} ringColor={t.color} size={32} />
                  <span className="font-extrabold text-white truncate">{t.name}</span>
                </div>
                <span
                  className={`col-span-3 text-left font-display text-xl tabular-nums ${
                    idx === 0 ? 'text-[#FFE047]' : t.score < 0 ? 'text-rose-300' : 'text-white'
                  }`}
                >
                  {formatFaNumber(t.score)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-7 px-4 text-center flex flex-col items-center gap-1.5">
            <Users className="w-9 h-9 text-purple-300/60" />
            <p className="text-sm font-extrabold text-white">هنوز مسابقه‌ای ثبت نشده!</p>
            <p className="text-xs text-purple-200/80">
              اولین میز دُور را شروع کنید تا رتبه تیم‌ها اینجا نمایش داده شود.
            </p>
          </div>
        )}
      </section>

      <AdBannerSlot
        config={adConfig}
        placement="home_bottom"
        onOpenAdSettings={() => onNavigate('settings')}
      />
    </div>
  );
}
