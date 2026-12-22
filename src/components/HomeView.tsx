import {Crown, HelpCircle, Lightbulb, Lock, Play, PlusCircle, Settings, Theater, Trophy, Users} from 'lucide-react';
import {useMemo, useState} from 'react';
import {CATEGORIES} from '../data/categories';
import {formatFaNumber, getAllWords, loadCustomWords} from '../data/wordBank';
import type {AdConfig, GameHistoryRecord, TabRoute} from '../types';
import {AdBannerSlot} from './AdBannerSlot';
import {PWAInstallButton} from './PWAInstallButton';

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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-28 md:pb-12 space-y-6">
      {/* Theatrical Purple Game-Show Hero Stage matching screenshots */}
      <section className="relative overflow-hidden stage-panel-gold p-6 sm:p-8 text-center">
        {/* Stage spotlights */}
        <div
          className="pointer-events-none absolute -top-16 left-1/4 w-64 h-64 rounded-full bg-fuchsia-500/30 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-16 right-1/4 w-64 h-64 rounded-full bg-sky-500/30 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col items-center gap-4">
          {/* Crown + Masks Emblem */}
          <div className="relative flex flex-col items-center animate-float-slow">
            <Crown className="w-10 h-10 text-[#FFE047] fill-[#FFB703] drop-shadow-[0_4px_10px_rgba(255,183,3,0.65)] -mb-2 z-10" />
            <div className="flex items-center -space-x-4 space-x-reverse">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-br from-[#38BDF8] to-[#1D4ED8] border-3 border-[#BAE6FD] shadow-[0_8px_22px_rgba(56,189,248,0.55)] flex items-center justify-center rotate-[10deg]">
                <Theater className="w-9 h-9 sm:w-11 sm:h-11 text-white" />
              </div>
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-br from-[#F472B6] to-[#7E22CE] border-3 border-[#FBCFE8] shadow-[0_8px_22px_rgba(244,114,182,0.55)] flex items-center justify-center -rotate-[10deg]">
                <Lightbulb className="w-9 h-9 sm:w-11 sm:h-11 text-[#FFF3B0]" />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-5xl sm:text-6xl leading-[1.06] text-transparent bg-clip-text bg-gradient-to-b from-[#FFF7B2] via-[#FFD447] to-[#FF7B00] drop-shadow-[0_4px_0_rgba(70,18,0,0.9)]">
              پانتوم دور
            </h1>
            <p className="text-sm sm:text-base font-bold text-purple-100/95">
              دُور و پانتومیم هیجان‌انگیز · ویژه دورهمی‌های شاد
            </p>
            <p className="text-xs font-bold text-[#FFE899] tabular-nums inline-flex items-center gap-2 justify-center flex-wrap pt-1">
              <span className="inline-flex items-center gap-1">
                <Lock className="w-3.5 h-3.5" />
                {formatFaNumber(stats.total)} کلمه مخفی
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatFaNumber(CATEGORIES.length)} موضوع</span>
              <span aria-hidden="true">·</span>
              <span>کاملاً آفلاین</span>
            </p>
          </div>

          {/* Primary Glossy Action Buttons */}
          <div className="w-full max-w-md space-y-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('dowr')}
              className="game-btn game-btn-gold w-full min-h-[60px] rounded-2xl font-display text-3xl flex items-center justify-center gap-3 cursor-pointer"
            >
              <Play className="w-7 h-7 fill-current" />
              <span>شروع بازی</span>
            </button>

            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setShowGuide((v) => !v)}
                className="game-btn game-btn-blue min-h-[46px] rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
                <span>راهنما</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="game-btn game-btn-blue min-h-[46px] rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Settings className="w-4 h-4" />
                <span>تنظیمات</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('words')}
                className="game-btn game-btn-green min-h-[46px] rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>کلمه من</span>
              </button>
            </div>
            <div className="sm:hidden flex justify-center pt-1">
              <PWAInstallButton />
            </div>
          </div>
        </div>
      </section>

      {/* Expandable Game Guide */}
      {showGuide && (
        <section className="stage-panel p-5 sm:p-6 space-y-3 animate-card-pop">
          <h2 className="font-display text-2xl text-[#FFE047]">راهنمای سریع بازی</h2>
          <div className="grid sm:grid-cols-2 gap-3 text-sm text-purple-100 leading-relaxed">
            <div className="rounded-2xl bg-[#160B3A] border border-sky-400/40 p-4 space-y-1">
              <p className="font-extrabold text-[#7DD3FC]">🔵 بازی دُور (تیم‌های دونفره):</p>
              <p className="text-xs sm:text-sm">
                ۴، ۶، ۸ یا ۱۰ نفر به شکل دونفره و روبه‌روی هم دور میز چوبی می‌نشینند. تایمر ۲ دقیقه‌ای با آهنگ هیجانی کم می‌شود؛ هر که درست حدس زد سریع دکمه «صحیح» را می‌زند و نوبت خودکار به نفر بعدی می‌رود. هر اشتباه امتیاز منفی دارد و هر تیمی که در پایان ۰۲:۰۰ گوشی دستش باشد جریمه می‌شود!
              </p>
            </div>
            <div className="rounded-2xl bg-[#160B3A] border border-purple-400/40 p-4 space-y-1">
              <p className="font-extrabold text-[#E9D5FF]">🟣 پانتومیم (۲ تا ۵ تیم دلخواه):</p>
              <p className="text-xs sm:text-sm">
                می‌توانید تیم‌های ۲ تا ۵ نفره یا بیشتر بسازید (مثلاً ۲ به ۲، ۵ به ۵، سه‌تیمه یا چهارتیمه). فقط با حرکت دست و صورت اجرا کنید؛ حرف زدن خطاست!
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Three Neon Mode Cards (Dowr, Pantomime, Combined) matching screenshot #3 */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl sm:text-3xl text-center text-[#FFE899]">
          انتخاب حالت بازی
        </h2>
        <div className="grid md:grid-cols-3 gap-4 items-stretch">
          {/* Dowr */}
          <button
            type="button"
            onClick={() => onNavigate('dowr')}
            className="stage-panel-blue p-5 text-right flex flex-col justify-between gap-4 cursor-pointer transition-transform hover:-translate-y-1 active:scale-[0.98]"
          >
            <div className="flex items-start gap-3">
              <span className="w-14 h-14 rounded-2xl bg-white/15 border border-sky-200/50 flex items-center justify-center shrink-0">
                <Lightbulb className="w-8 h-8 text-[#FFE047]" />
              </span>
              <div className="space-y-1">
                <h3 className="font-display text-3xl text-white">دُور</h3>
                <p className="text-xs font-bold text-sky-100 leading-relaxed">
                  میز گرد زنده · تیم‌های دونفره (۴ تا ۱۰ نفر) · تایمر ۲ دقیقه‌ای با آهنگ خطری!
                </p>
              </div>
            </div>
            <div className="w-full py-2.5 rounded-xl bg-sky-300/20 border border-sky-200/50 text-center font-extrabold text-sm text-white">
              شروع میز دُور
            </div>
          </button>

          {/* Pantomime */}
          <button
            type="button"
            onClick={() => onNavigate('pantomime')}
            className="stage-panel-violet p-5 text-right flex flex-col justify-between gap-4 cursor-pointer transition-transform hover:-translate-y-1 active:scale-[0.98]"
          >
            <div className="flex items-start gap-3">
              <span className="w-14 h-14 rounded-2xl bg-white/15 border border-purple-200/50 flex items-center justify-center shrink-0">
                <Theater className="w-8 h-8 text-[#FBCFE8]" />
              </span>
              <div className="space-y-1">
                <h3 className="font-display text-3xl text-white">پانتومیم</h3>
                <p className="text-xs font-bold text-purple-100 leading-relaxed">
                  فقط با اجرا، حرف نزن! تیم‌های دلخواه (۲ به ۲، ۵ به ۵، سه‌تیمه و بیشتر)
                </p>
              </div>
            </div>
            <div className="w-full py-2.5 rounded-xl bg-purple-300/20 border border-purple-200/50 text-center font-extrabold text-sm text-white">
              شروع پانتومیم
            </div>
          </button>

          {/* Combined / Custom Word Studio */}
          <button
            type="button"
            onClick={() => onNavigate('words')}
            className="stage-panel-amber p-5 text-right flex flex-col justify-between gap-4 cursor-pointer transition-transform hover:-translate-y-1 active:scale-[0.98]"
          >
            <div className="flex items-start gap-3">
              <span className="w-14 h-14 rounded-2xl bg-white/20 border border-yellow-200/70 flex items-center justify-center shrink-0">
                <Lock className="w-8 h-8 text-[#FFF7B2]" />
              </span>
              <div className="space-y-1">
                <h3 className="font-display text-2xl sm:text-3xl text-white">افزودن کلمه</h3>
                <p className="text-xs font-bold text-amber-50 leading-relaxed">
                  {formatFaNumber(stats.total)} کلمه قفل و مخفی است؛ {formatFaNumber(stats.custom)} کلمه دلخواه خودتان ثبت شده!
                </p>
              </div>
            </div>
            <div className="w-full py-2.5 rounded-xl bg-yellow-200/25 border border-yellow-200/70 text-center font-extrabold text-sm text-white">
              ورود به صندوقچه
            </div>
          </button>
        </div>
      </section>

      {/* Scoreboard / Hall of Champions matching screenshot #11 */}
      <section className="stage-panel p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-2xl text-[#FFE047] inline-flex items-center gap-2">
            <Trophy className="w-6 h-6 text-[#FBBF24]" />
            <span>جدول امتیازات و تالار قهرمانان</span>
          </h3>
          <span className="text-xs font-extrabold text-purple-200 tabular-nums">
            {formatFaNumber(history.length)} مسابقه ثبت‌شده
          </span>
        </div>

        {history.length === 0 ? (
          <div className="py-8 text-center flex flex-col items-center gap-2">
            <Users className="w-10 h-10 text-purple-300/60" />
            <p className="text-sm font-extrabold text-white">هنوز قهرمانی ثبت نشده!</p>
            <p className="text-xs text-purple-200/80 max-w-sm">
              اولین میز دُور یا مسابقه پانتومیم را شروع کنید تا رتبه اول تا آخر هر تیم اینجا ثبت شود.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {history.slice(0, 5).map((rec, i) => (
              <div
                key={rec.id}
                className="rounded-2xl bg-[#160B3A]/90 border border-purple-400/35 px-4 py-3 flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-xl font-extrabold text-xs tabular-nums flex items-center justify-center shrink-0 ${
                      i === 0
                        ? 'bg-[#FFE047] text-[#361800]'
                        : 'bg-purple-800/80 text-purple-100'
                    }`}
                  >
                    {formatFaNumber(i + 1)}
                  </span>
                  <div className="min-w-0">
                    <p className="font-extrabold text-white truncate">{rec.winnerName}</p>
                    <p className="text-xs text-purple-200/80">
                      {rec.mode === 'pantomime'
                        ? 'پانتومیم'
                        : rec.dowrSubMode === 'dowr_plus'
                        ? 'دُور پلاس'
                        : 'میز دُور'}
                      {' · '}
                      {formatFaNumber(rec.teams.length)} تیم · {formatFaNumber(rec.totalWordsPlayed)} کلمه
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#FFE899] tabular-nums shrink-0">
                  {new Date(rec.dateIso).toLocaleDateString('fa-IR')}
                </span>
              </div>
            ))}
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
