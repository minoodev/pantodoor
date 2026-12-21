import {
  Eye,
  EyeOff,
  Lock,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {CATEGORIES, CATEGORY_MAP, DIFFICULTY_LABELS} from '../data/categories';
import {
  deleteCustomWord,
  formatFaNumber,
  getAllWords,
  getCategoryCounts,
  loadCustomWords,
  loadSeenWordIds,
  resetSeenWords,
  saveCustomWord,
} from '../data/wordBank';
import type {AdConfig, CategoryId, Difficulty} from '../types';
import {AdBannerSlot} from './AdBannerSlot';
import {CategoryIcon} from './CategoryIcon';

interface WordBankViewProps {
  adConfig: AdConfig;
  onOpenAdSettings: () => void;
  onToast: (message: string) => void;
}

export function WordBankView({adConfig, onOpenAdSettings, onToast}: WordBankViewProps) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [newText, setNewText] = useState('');
  const [newCat, setNewCat] = useState<CategoryId>('general');
  const [newDiff, setNewDiff] = useState<Difficulty>(1);
  const [newForbidden, setNewForbidden] = useState('');
  // Hidden by default when passing the phone around so players don't spoil custom words
  const [showCustomList, setShowCustomList] = useState(false);

  const totalCount = useMemo(() => {
    void refreshKey;
    return getAllWords().length;
  }, [refreshKey]);

  const counts = useMemo(() => {
    void refreshKey;
    return getCategoryCounts();
  }, [refreshKey]);

  const customWords = useMemo(() => {
    void refreshKey;
    return loadCustomWords();
  }, [refreshKey]);

  const seenCount = useMemo(() => {
    void refreshKey;
    return loadSeenWordIds().size;
  }, [refreshKey]);

  const selectedCatMeta = CATEGORY_MAP[newCat];
  const parsedForbidden = newForbidden
    .split(/[،,]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const handleAddWord = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newText.trim();
    if (!cleaned) return;
    saveCustomWord(cleaned, newCat, newDiff, parsedForbidden);
    setNewText('');
    setNewForbidden('');
    setRefreshKey((k) => k + 1);
    onToast(`کلمه «${cleaned}» با موفقیت داخل صندوقچه اضافه شد!`);
  };

  const handleDelete = (id: string) => {
    deleteCustomWord(id);
    setRefreshKey((k) => k + 1);
    onToast('کلمه دلخواه شما حذف شد.');
  };

  const handleResetSeen = () => {
    resetSeenWords();
    setRefreshKey((k) => k + 1);
    onToast('صندوقچه کلمات بازنشانی شد؛ همه کلمات دوباره در بازی می‌آیند!');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-28 md:pb-14 space-y-6">
      {/* Locked Vault Hero Banner */}
      <section className="game-card bg-gradient-to-l from-[#2AD883] via-[#12B066] to-[#0D9458] border-[#99F0C6] border-b-[#086E40] text-white p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <span className="w-16 h-16 rounded-3xl bg-white/20 flex items-center justify-center shrink-0 animate-float-slow">
              <Lock className="w-8 h-8 text-[#FFF3B0]" />
            </span>
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-[#FFF3B0] inline-flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                <span>محافظت‌شده برای حفظ هیجان بازی</span>
              </p>
              <h1 className="font-display text-3xl sm:text-4xl drop-shadow">
                استودیوی افزودن کلمه
              </h1>
              <p className="text-xs sm:text-sm text-white/95 leading-relaxed font-medium">
                کلمات اصلی بازی کاملاً <strong>قفل و مخفی</strong> هستند تا هیچ بازیکنی آن‌ها را نبیند و بازی لو نرود. اینجا می‌توانید کلمات اختصاصی خودتان را بسازید و به قرعه‌کشی بازی اضافه کنید!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 bg-white/15 rounded-2xl p-3 text-center shrink-0 min-w-[240px]">
            <div>
              <p className="font-display text-2xl sm:text-3xl tabular-nums text-[#FFF3B0]">
                {formatFaNumber(totalCount)}
              </p>
              <p className="text-[11px] font-bold text-white/90">کل مخفی</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl tabular-nums">
                {formatFaNumber(customWords.length)}
              </p>
              <p className="text-[11px] font-bold text-white/90">کلمات من</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl tabular-nums">
                {formatFaNumber(seenCount)}
              </p>
              <p className="text-[11px] font-bold text-white/90">بازی‌شده</p>
            </div>
          </div>
        </div>
      </section>

      {/* Creator Studio: Form + Live Game Card Preview */}
      <section className="grid lg:grid-cols-12 gap-5 items-stretch">
        <form
          onSubmit={handleAddWord}
          className="lg:col-span-7 game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#1F7AE0] p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-2xl text-[#162238] dark:text-white inline-flex items-center gap-2">
              <PlusCircle className="w-6 h-6 text-[#12B066]" />
              <span>ساخت کارت کلمه جدید</span>
            </h2>
            <span className="text-[11px] font-bold text-[#12B066] inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              ذخیره آفلاین
            </span>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-extrabold text-[#4E6180] dark:text-slate-300">
              متن کلمه یا عبارت چالشی
            </span>
            <input
              type="text"
              required
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="مثلاً: قورمه‌سبزی با ته‌دیگ برشته"
              maxLength={60}
              className="w-full min-h-[50px] rounded-2xl border-2 border-[#D5E6FA] dark:border-[#2C3E66] bg-[#F7FAFF] dark:bg-[#141D33] px-4 text-base font-bold text-[#162238] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#12B066]"
            />
          </label>

          {/* Category Quick Grid */}
          <div className="space-y-2">
            <span className="text-xs font-extrabold text-[#4E6180] dark:text-slate-300 block">
              انتخاب دسته‌بندی کارت
            </span>
            <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-1">
              {CATEGORIES.map((cat) => {
                const active = newCat === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setNewCat(cat.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer ${
                      active
                        ? 'text-white border-transparent shadow-sm scale-[1.03]'
                        : 'bg-[#F7FAFF] dark:bg-[#141D33] text-[#4E6180] dark:text-slate-300 border-[#D5E6FA] dark:border-[#2C3E66]'
                    }`}
                    style={active ? {backgroundColor: cat.accent} : undefined}
                  >
                    <CategoryIcon id={cat.id} className="w-3.5 h-3.5" />
                    <span>{cat.shortTitle}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty Stars */}
          <div className="space-y-2">
            <span className="text-xs font-extrabold text-[#4E6180] dark:text-slate-300 block">
              سطح دشواری (تعداد ستاره)
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {([1, 2, 3] as Difficulty[]).map((d) => {
                const active = newDiff === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setNewDiff(d)}
                    className={`game-btn min-h-[48px] rounded-2xl flex flex-col items-center justify-center gap-0.5 text-xs font-extrabold cursor-pointer ${
                      active
                        ? d === 1
                          ? 'game-btn-green'
                          : d === 2
                          ? 'game-btn-yellow'
                          : 'game-btn-red'
                        : 'game-btn-slate'
                    }`}
                  >
                    <span className="inline-flex items-center gap-0.5">
                      {Array.from({length: d}).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </span>
                    <span>{DIFFICULTY_LABELS[d]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-extrabold text-[#4E6180] dark:text-slate-300">
              کلمات ممنوعه برای دُور (اختیاری، با ویرگول جدا کنید)
            </span>
            <input
              type="text"
              value={newForbidden}
              onChange={(e) => setNewForbidden(e.target.value)}
              placeholder="مثلاً: برنج، سبزی، لوبیا، دیگ"
              className="w-full min-h-[46px] rounded-2xl border-2 border-[#D5E6FA] dark:border-[#2C3E66] bg-[#F7FAFF] dark:bg-[#141D33] px-4 text-sm font-semibold text-[#162238] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F25F16]"
            />
          </label>

          <button
            type="submit"
            className="game-btn game-btn-green w-full min-h-[54px] rounded-2xl font-display text-2xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <PlusCircle className="w-6 h-6" />
            <span>اضافه کردن به صندوقچه بازی</span>
          </button>
        </form>

        {/* Live Game Card Preview */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="game-card flex-1 bg-gradient-to-br from-[#FFF9E8] to-[#FFFFFF] dark:from-[#1D2845] dark:to-[#19233D] border-[#FFE082] dark:border-[#4B4425] border-b-[#F5B100] p-6 flex flex-col items-center justify-center text-center gap-4">
            <p className="text-[11px] font-extrabold text-[#A07200] dark:text-[#FFD447]">
              پیش‌نمایش زنده کارت در بازی
            </p>

            <span
              className="w-16 h-16 rounded-3xl flex items-center justify-center text-white shadow-md"
              style={{backgroundColor: selectedCatMeta.accent}}
            >
              <CategoryIcon id={newCat} className="w-8 h-8" />
            </span>

            <div className="space-y-1">
              <p className="text-xs font-bold" style={{color: selectedCatMeta.accent}}>
                {selectedCatMeta.title}
              </p>
              <p
                className="font-display text-3xl sm:text-4xl text-[#162238] dark:text-white break-words max-w-xs"
                style={{textWrap: 'balance'}}
              >
                {newText.trim() || 'کلمه شما اینجا می‌درخشد'}
              </p>
            </div>

            <div className="inline-flex items-center gap-1 text-[#F5B100]">
              {Array.from({length: newDiff}).map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-[#FFD447] text-[#F5B100]" />
              ))}
              <span className="text-xs font-extrabold text-[#4E6180] dark:text-slate-300 mr-1">
                {DIFFICULTY_LABELS[newDiff]}
              </span>
            </div>

            {parsedForbidden.length > 0 && (
              <div className="w-full rounded-2xl bg-[#FFF0EE] dark:bg-[#3A1E1E] border-2 border-[#FFBEB8] dark:border-[#6B3030] px-4 py-2.5">
                <p className="text-[11px] font-extrabold text-[#D63636] dark:text-[#FF9191]">
                  ممنوعه در دُور: {parsedForbidden.join(' · ')}
                </p>
              </div>
            )}
          </div>

          {seenCount > 0 && (
            <button
              type="button"
              onClick={handleResetSeen}
              className="game-btn game-btn-blue w-full min-h-[50px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>بازنشانی {formatFaNumber(seenCount)} کلمه بازی‌شده</span>
            </button>
          )}
        </div>
      </section>

      {/* User's Own Custom Words (Hidden by default for privacy) */}
      <section className="game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#98B9E6] dark:border-b-[#1D2B48] overflow-hidden">
        <div className="px-5 py-4 border-b-2 border-[#EDF5FF] dark:border-[#243252] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-[#162238] dark:text-white">
              کلمات دلخواه من ({formatFaNumber(customWords.length)})
            </h2>
            <p className="text-xs text-[#5C7194] dark:text-slate-400">
              فقط کلماتی که خودتان اضافه کرده‌اید اینجا مدیریت می‌شوند
            </p>
          </div>
          {customWords.length > 0 && (
            <button
              type="button"
              onClick={() => setShowCustomList((v) => !v)}
              className="game-btn game-btn-slate px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer min-h-[40px]"
            >
              {showCustomList ? (
                <>
                  <EyeOff className="w-4 h-4" />
                  <span>مخفی کردن قبل از پاس گوشی</span>
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  <span>نمایش کلمات من</span>
                </>
              )}
            </button>
          )}
        </div>

        {customWords.length === 0 ? (
          <div className="p-8 text-center space-y-1.5">
            <p className="text-sm font-extrabold text-[#253654] dark:text-slate-200">
              هنوز کلمه دلخواهی اضافه نکرده‌اید
            </p>
            <p className="text-xs text-[#5C7194] dark:text-slate-400">
              از فرم بالا کلمات طنز فامیلی یا خاطرات گروهتان را وارد کنید تا وسط بازی سورپرایز شوند!
            </p>
          </div>
        ) : !showCustomList ? (
          <div className="p-8 text-center space-y-2 bg-[#F7FAFF] dark:bg-[#141D33]">
            <Lock className="w-9 h-9 text-[#12B066] mx-auto" />
            <p className="text-sm font-extrabold text-[#162238] dark:text-white tabular-nums">
              {formatFaNumber(customWords.length)} کلمه اختصاصی شما محفوظ و مخفی است
            </p>
            <p className="text-xs text-[#5C7194] dark:text-slate-400">
              برای مشاهده یا حذف آن‌ها، روی دکمه «نمایش کلمات من» بزنید.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#EDF5FF] dark:divide-[#243252]">
            {customWords.map((w) => {
              const cat = CATEGORY_MAP[w.category];
              return (
                <div
                  key={w.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                      style={{backgroundColor: cat.accent}}
                    >
                      <CategoryIcon id={w.category} className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#162238] dark:text-white truncate">
                        {w.text}
                      </p>
                      <p className="text-[11px] font-semibold text-[#5C7194] dark:text-slate-400">
                        {cat.shortTitle} · {DIFFICULTY_LABELS[w.difficulty]}
                        {w.forbidden && w.forbidden.length > 0 && ` · ممنوعه: ${w.forbidden.join('، ')}`}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(w.id)}
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-[#E03A3A] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer shrink-0"
                    aria-label="حذف کلمه"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Locked Category Vault Grid (Counts ONLY — zero built-in words exposed) */}
      <section className="game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#98B9E6] dark:border-b-[#1D2B48] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl text-[#162238] dark:text-white inline-flex items-center gap-2">
            <Lock className="w-5 h-5 text-[#1F7AE0]" />
            <span>موجودی قفل‌شده دسته‌بندی‌ها</span>
          </h2>
          <span className="text-xs font-extrabold text-[#5C7194] dark:text-slate-400 tabular-nums">
            {formatFaNumber(CATEGORIES.length)} موضوع
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center gap-2.5 p-3 rounded-2xl border-2 border-[#E3EEFA] dark:border-[#243252] bg-[#F7FAFF] dark:bg-[#141D33]"
            >
              <span
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white"
                style={{backgroundColor: cat.accent}}
              >
                <CategoryIcon id={cat.id} className="w-4 h-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-extrabold text-[#162238] dark:text-white truncate">
                  {cat.shortTitle}
                </p>
                <p className="text-[11px] font-semibold text-[#5C7194] dark:text-slate-400 tabular-nums inline-flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  {formatFaNumber(counts[cat.id] || 0)} کلمه
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <AdBannerSlot
        config={adConfig}
        placement="words_bottom"
        onOpenAdSettings={onOpenAdSettings}
      />
    </div>
  );
}
