import {ArrowLeft, Clock, Eye, EyeOff, Repeat, Theater, Trophy, Users} from 'lucide-react';
import {useMemo, useState} from 'react';
import {CATEGORIES, CATEGORY_MAP, DIFFICULTY_LABELS} from '../data/categories';
import {formatFaNumber, getAllWords, getDailyWord, loadSeenWordIds} from '../data/wordBank';
import type {AdConfig, GameHistoryRecord, TabRoute} from '../types';
import {AdBannerSlot} from './AdBannerSlot';
import {PWAInstallButton} from './PWAInstallButton';

interface HomeViewProps {
  onNavigate: (tab: TabRoute) => void;
  history: GameHistoryRecord[];
  adConfig: AdConfig;
}

export function HomeView({onNavigate, history, adConfig}: HomeViewProps) {
  const [revealDaily, setRevealDaily] = useState(false);

  const stats = useMemo(() => {
    const total = getAllWords().length;
    const seen = loadSeenWordIds().size;
    const daily = getDailyWord();
    return {total, seen, daily};
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12 space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#111936] text-white">
        <div className="grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-9 lg:p-10 flex flex-col justify-between gap-6 relative z-10">
            <div className="space-y-3">
              <p className="text-xs font-medium text-indigo-200 tracking-wide">
                کاملاً رایگان · بدون نیاز به اینترنت · مخصوص دورهمی‌ها
              </p>
              <h1
                className="font-display text-4xl sm:text-5xl lg:text-[54px] leading-[1.12] text-white"
                style={{textWrap: 'balance'}}
              >
                پانتوم دور، شب‌های جمع‌تان را گرم‌تر می‌کند
              </h1>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
                ترکیب کامل و دقیق دو بازی محبوب <strong className="text-white">پانتومیم (ادابازی)</strong> و{' '}
                <strong className="text-white">دُور کلامی تا ۱۰ نفر</strong> با بیش از{' '}
                <span className="tabular-nums font-semibold text-white">
                  {formatFaNumber(stats.total)}
                </span>{' '}
                کلمه، ضرب‌المثل و موقعیت خنده‌دار فارسی.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('pantomime')}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-white text-[#1E3085] font-bold text-sm hover:bg-indigo-50 transition-colors cursor-pointer"
              >
                <Theater className="w-4 h-4 shrink-0" />
                <span>شروع پانتومیم</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dowr')}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#E8590C] text-white font-bold text-sm hover:bg-[#D9480F] transition-colors cursor-pointer"
              >
                <Repeat className="w-4 h-4 shrink-0" />
                <span>شروع دُور (تا ۱۰ نفر)</span>
              </button>
              <div className="sm:hidden">
                <PWAInstallButton />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300 pt-1 border-t border-white/15">
              <span className="tabular-nums">{formatFaNumber(stats.total)} کلمه یکتا</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatFaNumber(CATEGORIES.length)} دسته‌بندی</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {formatFaNumber(stats.seen)} کلمه دیده‌شده
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[210px] lg:min-h-full">
            <img
              src="/src/assets/images/pantom_hero_banner_1797892675091.jpg"
              alt="شب بازی پانتوم دور در کنار دوستان"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#111936] via-[#111936]/30 to-transparent lg:bg-gradient-to-l lg:from-[#111936]/10 lg:via-[#111936]/25 lg:to-[#111936]" />
          </div>
        </div>
      </section>

      {/* Two Dedicated Game Modes */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            انتخاب حالت بازی
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('words')}
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#1E3085] dark:text-[#748FFC] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>مرور بانک کلمات</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-5 items-stretch">
          {/* Mode 1: Pantomime / Adabazi */}
          <article className="flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 transition-transform duration-150">
            <div className="relative aspect-[16/9] bg-[#1E3085] overflow-hidden">
              <img
                src="/src/assets/images/mode_pantomime_1797892673057.jpg"
                alt="بازی پانتومیم ادابازی"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute bottom-3 right-4 left-4 flex items-end justify-between gap-3 text-white">
                <h3 className="font-display text-3xl leading-none">پانتومیم (ادابازی)</h3>
                <span className="text-xs text-white/90 font-medium whitespace-nowrap">۲ تا ۵ تیم</span>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  کلمه را فقط با حرکات بدن و بدون صحبت اجرا کن! دارای کارت سه‌تایی (ساده، متوسط، سخت)،
                  دور سرعت، ثبت خطا، تعویض کلمه، امتیاز زمان و جدول رده‌بندی حرفه‌ای.
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    ۲ تا ۵ تیم
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    ۴۵ تا ۱۸۰ ثانیه
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>ضرب‌المثل و دور سرعت</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('pantomime')}
                className="w-full min-h-[48px] rounded-xl bg-[#1E3085] dark:bg-[#3B5BDB] text-white font-semibold text-sm hover:bg-[#18266B] dark:hover:bg-[#4C6EF5] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>ورود به تنظیمات پانتومیم</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* Mode 2: Dowr Verbal Circle Game */}
          <article className="flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 transition-transform duration-150">
            <div className="relative aspect-[16/9] bg-[#C2410C] overflow-hidden">
              <img
                src="/src/assets/images/mode_dowr_1797892675101.jpg"
                alt="بازی کلامی دُور تا ۱۰ نفر"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute bottom-3 right-4 left-4 flex items-end justify-between gap-3 text-white">
                <h3 className="font-display text-3xl leading-none">دُور کلامی</h3>
                <span className="text-xs text-white/90 font-medium whitespace-nowrap">۲ تا ۱۰ نفر</span>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  بدون پانتومیم! فقط با صحبت کردن و مترادف‌گویی کلمه را به هم‌تیمی برسان. همراه با
                  قرعه‌کشی تیم‌های دونفره، چرخش دایره‌ای صندلی‌ها، حالت بمب زمانی و ثبت زمان مصرف‌شده.
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    ۲ تا ۱۰ بازیکن
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>کلمات ممنوعه</span>
                  <span aria-hidden="true">·</span>
                  <span>رتبه‌بندی بر اساس سرعت</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('dowr')}
                className="w-full min-h-[48px] rounded-xl bg-[#E8590C] text-white font-semibold text-sm hover:bg-[#D9480F] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>ورود به تنظیمات دُور</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* Daily Word Challenge & Quick Recent History */}
      <section className="grid lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>چالش روزانه پانتوم دور</span>
              <span>
                {CATEGORY_MAP[stats.daily.category].title} · {DIFFICULTY_LABELS[stats.daily.difficulty]}
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">کلمه امروز</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              برای دیدن کلمه امروز و امتحان کردنش با دوستان یا خانواده روی دکمه نمایش بزنید.
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#1E2538] px-4 py-6 text-center">
            {revealDaily ? (
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {stats.daily.text}
              </p>
            ) : (
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                کلمه پنهان است — کسی نزدیک صفحه نگاه نکند!
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setRevealDaily((v) => !v)}
            className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-[#1E2538] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {revealDaily ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{revealDaily ? 'پنهان کردن کلمه' : 'نمایش کلمه امروز'}</span>
          </button>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>تاریخچه آخرین بازی‌ها</span>
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {formatFaNumber(history.length)} بازی ثبت‌شده
            </span>
          </div>

          {history.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center gap-2">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                هنوز هیچ مسابقه‌ای ثبت نشده است
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                پس از پایان هر دور پانتومیم یا دُور، نتایج تیم‌ها، امتیازات و زمان مصرف‌شده به‌صورت خودکار اینجا ذخیره می‌شود.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {history.slice(0, 4).map((rec) => (
                <div
                  key={rec.id}
                  className="py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">
                      برنده: {rec.winnerName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {rec.mode === 'pantomime' ? 'پانتومیم' : 'دُور کلامی'}
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">
                        {formatFaNumber(rec.teams.length)} تیم
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">
                        {formatFaNumber(rec.totalWordsPlayed)} کلمه
                      </span>
                    </p>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {new Date(rec.dateIso).toLocaleDateString('fa-IR')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Banner Ad Slot */}
      <AdBannerSlot
        config={adConfig}
        placement="home_bottom"
        onOpenAdSettings={() => onNavigate('settings')}
      />
    </div>
  );
}
