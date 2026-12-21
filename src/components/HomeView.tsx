import {ArrowLeft, Lock, PlusCircle, Repeat, Star, Theater, Trophy, Users} from 'lucide-react';
import {useMemo} from 'react';
import {CATEGORIES} from '../data/categories';
import {formatFaNumber, getAllWords, loadCustomWords, loadSeenWordIds} from '../data/wordBank';
import type {AdConfig, GameHistoryRecord, TabRoute} from '../types';
import {AdBannerSlot} from './AdBannerSlot';
import {PWAInstallButton} from './PWAInstallButton';

interface HomeViewProps {
  onNavigate: (tab: TabRoute) => void;
  history: GameHistoryRecord[];
  adConfig: AdConfig;
}

export function HomeView({onNavigate, history, adConfig}: HomeViewProps) {
  const stats = useMemo(() => {
    const total = getAllWords().length;
    const custom = loadCustomWords().length;
    const seen = loadSeenWordIds().size;
    return {total, custom, seen};
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-28 md:pb-12 space-y-7">
      {/* Playful Illustrated Game Hero */}
      <section className="relative overflow-hidden rounded-[32px] border-2 border-[#7EC3FF] dark:border-[#2C4B80] border-b-[8px] border-b-[#1982E6] dark:border-b-[#1D355E] bg-gradient-to-bl from-[#2295FF] via-[#34A8FF] to-[#56C2FF] dark:from-[#1A2B52] dark:via-[#22396B] dark:to-[#1E437A] text-white">
        <div className="grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 relative z-10">
            <div className="space-y-3">
              <p className="text-xs sm:text-sm font-bold text-[#FFF3B0] tracking-wide flex items-center gap-1.5">
                <Star className="w-4 h-4 fill-[#FFD447] text-[#FFD447]" />
                <span>رایگان · آفلاین · مخصوص دورهمی‌های شاد</span>
              </p>
              <h1
                className="font-display text-5xl sm:text-6xl leading-[1.06] text-white drop-shadow-[0_3px_0_rgba(14,72,145,0.45)]"
                style={{textWrap: 'balance'}}
              >
                پانتوم دور
              </h1>
              <p className="text-sm sm:text-base font-medium text-white/95 leading-relaxed max-w-lg">
                هم <strong>پانتومیم (ادابازی)</strong> بازی کن، هم <strong>دُور کلاسیک و دُور پلاس</strong> تا ۱۰ نفر! با صندوقچه قفل‌شده{' '}
                <span className="tabular-nums font-extrabold text-[#FFF3B0]">
                  {formatFaNumber(stats.total)}
                </span>{' '}
                کلمه و ضرب‌المثل فارسی.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('pantomime')}
                className="game-btn game-btn-yellow inline-flex items-center justify-center gap-2 min-h-[54px] px-7 rounded-2xl font-display text-xl cursor-pointer"
              >
                <Theater className="w-5 h-5 shrink-0" />
                <span>شروع پانتومیم</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dowr')}
                className="game-btn game-btn-orange inline-flex items-center justify-center gap-2 min-h-[54px] px-7 rounded-2xl font-display text-xl cursor-pointer"
              >
                <Repeat className="w-5 h-5 shrink-0" />
                <span>شروع دُور</span>
              </button>
              <div className="sm:hidden">
                <PWAInstallButton />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-white/90 pt-1">
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Lock className="w-3.5 h-3.5 text-[#FFF3B0]" />
                {formatFaNumber(stats.total)} کلمه مخفی
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatFaNumber(CATEGORIES.length)} موضوع</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">رده سنی ۸ سال به بالا</span>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[220px] lg:min-h-full">
            <img
              src="/src/assets/images/game_hero_joyful_1797896559179.jpg"
              alt="شخصیت‌های شاد بازی پانتوم دور"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Two Big Playful Game Mode Cards */}
      <section className="grid md:grid-cols-2 gap-6 items-stretch">
        {/* Pantomime Card */}
        <article className="game-card flex flex-col overflow-hidden bg-white dark:bg-[#19233D] border-[#C9D8FF] dark:border-[#2F4270] border-b-[#6D4EF2] dark:border-b-[#553AD6]">
          <div className="relative aspect-[4/3] bg-[#2D40A0] overflow-hidden">
            <img
              src="/src/assets/images/game_card_pantomime_joy_1797896559894.jpg"
              alt="حالت پانتومیم ادابازی"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1B2259]/80 via-transparent to-transparent" />
            <div className="absolute bottom-4 right-5 left-5 flex items-end justify-between gap-2 text-white">
              <h2 className="font-display text-3xl sm:text-4xl drop-shadow">پانتومیم (ادابازی)</h2>
              <span className="text-xs font-bold text-[#FFF3B0] whitespace-nowrap">۲ تا ۵ تیم</span>
            </div>
          </div>

          <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
            <p className="text-sm text-[#425573] dark:text-slate-300 leading-relaxed font-medium">
              بدون صحبت کردن و فقط با حرکت دست و صورت اجرا کن! انتخاب بین ۳ کارت (ساده، متوسط، سخت)، دور سرعت و جدول رده‌بندی پرهیجان.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('pantomime')}
              className="game-btn game-btn-violet w-full min-h-[54px] rounded-2xl font-display text-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>بازی پانتومیم</span>
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        </article>

        {/* Dowr Card */}
        <article className="game-card flex flex-col overflow-hidden bg-white dark:bg-[#19233D] border-[#FFD3B8] dark:border-[#5D3729] border-b-[#F25F16] dark:border-b-[#CC4918]">
          <div className="relative aspect-[4/3] bg-[#F47A38] overflow-hidden">
            <img
              src="/src/assets/images/game_card_dowr_joy_1797896567466.jpg"
              alt="حالت دُور و دُور پلاس"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#6E2606]/75 via-transparent to-transparent" />
            <div className="absolute bottom-4 right-5 left-5 flex items-end justify-between gap-2 text-white">
              <h2 className="font-display text-3xl sm:text-4xl drop-shadow">دُور و دُور پلاس</h2>
              <span className="text-xs font-bold text-[#FFF3B0] whitespace-nowrap">۴ تا ۱۰ نفر</span>
            </div>
          </div>

          <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
            <p className="text-sm text-[#425573] dark:text-slate-300 leading-relaxed font-medium">
              حرف زدن آزاده، فقط خود کلمه و ریشه‌اش رو نگو! <strong>دُور کلاسیک</strong> (کمترین زمان برنده است) یا <strong>دُور پلاس</strong> (۶۰ ثانیه بیشترین کلمه).
            </p>
            <button
              type="button"
              onClick={() => onNavigate('dowr')}
              className="game-btn game-btn-orange w-full min-h-[54px] rounded-2xl font-display text-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>بازی دُور</span>
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        </article>
      </section>

      {/* Locked Vault + Add Custom Word CTA & History */}
      <section className="grid lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 game-card bg-white dark:bg-[#19233D] border-[#BBEFD6] dark:border-[#1E4B39] border-b-[#12B066] p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start gap-4">
            <span className="w-14 h-14 rounded-2xl bg-[#E3FCF0] dark:bg-[#12B066]/20 text-[#0F8F54] dark:text-[#4AE39B] flex items-center justify-center shrink-0">
              <Lock className="w-7 h-7" />
            </span>
            <div className="space-y-1">
              <h3 className="font-display text-2xl text-[#162238] dark:text-white">
                صندوقچه مخفی کلمات
              </h3>
              <p className="text-xs sm:text-sm text-[#4E6180] dark:text-slate-300 leading-relaxed">
                برای حفظ هیجان بازی، کلمات اصلی قفل و مخفی هستند. اما می‌توانید هر کلمه دلخواهی به مجموعه خودتان اضافه کنید!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center bg-[#F2FBF7] dark:bg-[#112420] rounded-2xl p-3">
            <div>
              <p className="font-display text-2xl text-[#0F8F54] dark:text-[#4AE39B] tabular-nums">
                {formatFaNumber(stats.total)}
              </p>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">کل کلمات</p>
            </div>
            <div>
              <p className="font-display text-2xl text-[#1F7AE0] dark:text-[#6EB5FF] tabular-nums">
                {formatFaNumber(stats.custom)}
              </p>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">کلمات من</p>
            </div>
            <div>
              <p className="font-display text-2xl text-[#F25F16] dark:text-[#FF955E] tabular-nums">
                {formatFaNumber(stats.seen)}
              </p>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">بازی‌شده</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('words')}
            className="game-btn game-btn-green w-full min-h-[50px] rounded-2xl font-display text-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <PlusCircle className="w-5 h-5" />
            <span>افزودن کلمه دلخواه</span>
          </button>
        </div>

        <div className="lg:col-span-7 game-card bg-white dark:bg-[#19233D] border-[#FFE399] dark:border-[#52431F] border-b-[#F5B100] p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-2xl text-[#162238] dark:text-white inline-flex items-center gap-2">
              <Trophy className="w-6 h-6 text-[#F5B100]" />
              <span>تالار قهرمانان</span>
            </h3>
            <span className="text-xs font-bold text-[#7A6118] dark:text-[#FFE399] tabular-nums">
              {formatFaNumber(history.length)} مسابقه ثبت‌شده
            </span>
          </div>

          {history.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-6 text-center gap-2">
              <Users className="w-10 h-10 text-[#F5B100]/70" />
              <p className="text-sm font-bold text-[#253654] dark:text-slate-200">
                هنوز قهرمانی ثبت نشده!
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                اولین دور پانتومیم یا دُور را شروع کنید تا نام برنده و رکورد زمان در این تالار بدرخشد.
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
                    <p className="font-extrabold text-[#162238] dark:text-white truncate">
                      {rec.winnerName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {rec.mode === 'pantomime'
                        ? 'پانتومیم'
                        : rec.dowrSubMode === 'dowr_plus'
                        ? 'دُور پلاس'
                        : 'دُور کلاسیک'}
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">{formatFaNumber(rec.teams.length)} تیم</span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">{formatFaNumber(rec.totalWordsPlayed)} کلمه</span>
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {new Date(rec.dateIso).toLocaleDateString('fa-IR')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <AdBannerSlot
        config={adConfig}
        placement="home_bottom"
        onOpenAdSettings={() => onNavigate('settings')}
      />
    </div>
  );
}
