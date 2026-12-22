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
      <section className="stage-panel-gold p-6 sm:p-8 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <span className="w-16 h-16 rounded-3xl bg-gradient-to-br from-[#FFE047] to-[#EA6800] border-2 border-[#FFF2A6] shadow-[0_0_24px_rgba(251,191,36,0.45)] flex items-center justify-center shrink-0 animate-float-slow">
              <Lock className="w-8 h-8 text-[#361800]" />
            </span>
            <div className="space-y-1.5">
              <p className="text-xs font-extrabold text-[#FFE047] inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>صندوقچه قفل‌شده برای حفظ هیجان بازی</span>
              </p>
              <h1 className="font-display text-3xl sm:text-4xl text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.45)]">
                استودیوی افزودن کلمه
              </h1>
              <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed font-medium">
                کلمات اصلی بازی کاملاً <strong className="text-[#FFE047]">قفل و مخفی</strong> هستند تا هیچ بازیکنی آن‌ها را نبیند و بازی لو نرود. اینجا می‌توانید کلمات اختصاصی خودتان را بسازید و به قرعه‌کشی اضافه کنید!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 bg-[#12072D]/75 border border-amber-400/35 rounded-2xl p-3.5 text-center shrink-0 min-w-[250px]">
            <div>
              <p className="font-display text-2xl sm:text-3xl tabular-nums text-[#FFE047]">
                {formatFaNumber(totalCount)}
              </p>
              <p className="text-[11px] font-bold text-purple-200/80">کل مخفی</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl tabular-nums text-[#4CF59F]">
                {formatFaNumber(customWords.length)}
              </p>
              <p className="text-[11px] font-bold text-purple-200/80">کلمات من</p>
            </div>
            <div>
              <p className="font-display text-2xl sm:text-3xl tabular-nums text-[#7DD3FC]">
                {formatFaNumber(seenCount)}
              </p>
              <p className="text-[11px] font-bold text-purple-200/80">بازی‌شده</p>
            </div>
          </div>
        </div>
      </section>

      {/* Creator Studio: Form + Live Game Card Preview */}
      <section className="grid lg:grid-cols-12 gap-5 items-stretch">
        <form
          onSubmit={handleAddWord}
          className="lg:col-span-7 stage-panel p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-2xl text-white inline-flex items-center gap-2">
              <PlusCircle className="w-6 h-6 text-[#4CF59F]" />
              <span>ساخت کارت کلمه جدید</span>
            </h2>
            <span className="text-[11px] font-extrabold text-[#4CF59F] inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              ذخیره آفلاین
            </span>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-extrabold text-purple-200">
              متن کلمه یا عبارت چالشی
            </span>
            <input
              type="text"
              required
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="مثلاً: قورمه‌سبزی با ته‌دیگ برشته"
              maxLength={60}
              className="w-full min-h-[52px] rounded-2xl border-2 border-purple-400/45 bg-[#12072D]/90 px-4 text-base font-bold text-white placeholder:text-purple-300/45 focus:outline-none focus:border-[#FFE047] focus:ring-2 focus:ring-[#FFE047]/30"
            />
          </label>

          {/* Category Quick Grid */}
          <div className="space-y-2">
            <span className="text-xs font-extrabold text-purple-200 block">
              انتخاب دسته‌بندی کارت
            </span>
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-1">
              {CATEGORIES.map((cat) => {
                const active = newCat === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setNewCat(cat.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer ${
                      active
                        ? 'text-white border-[#FFF2A6] shadow-[0_0_12px_rgba(255,224,71,0.45)] scale-[1.04]'
                        : 'bg-[#12072D]/80 text-purple-200 border-purple-400/30 hover:border-purple-300/60'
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
            <span className="text-xs font-extrabold text-purple-200 block">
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
                    className={`game-btn min-h-[52px] rounded-2xl flex flex-col items-center justify-center gap-0.5 text-xs font-extrabold cursor-pointer ${
                      active
                        ? d === 1
                          ? 'game-btn-green'
                          : d === 2
                          ? 'game-btn-gold'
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
            <span className="text-xs font-extrabold text-purple-200">
              کلمات ممنوعه برای دُور (اختیاری، با ویرگول جدا کنید)
            </span>
            <input
              type="text"
              value={newForbidden}
              onChange={(e) => setNewForbidden(e.target.value)}
              placeholder="مثلاً: برنج، سبزی، لوبیا، دیگ"
              className="w-full min-h-[48px] rounded-2xl border-2 border-purple-400/45 bg-[#12072D]/90 px-4 text-sm font-semibold text-white placeholder:text-purple-300/45 focus:outline-none focus:border-[#F472B6] focus:ring-2 focus:ring-[#F472B6]/30"
            />
          </label>

          <button
            type="submit"
            className="game-btn game-btn-green w-full min-h-[56px] rounded-2xl font-display text-2xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <PlusCircle className="w-6 h-6" />
            <span>اضافه کردن به صندوقچه بازی</span>
          </button>
        </form>

        {/* Live Game Card Preview */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="stage-panel-gold flex-1 p-6 flex flex-col items-center justify-center text-center gap-4">
            <p className="text-xs font-extrabold text-[#FFE047]">
              پیش‌نمایش زنده کارت در بازی
            </p>

            <span
              className="w-20 h-20 rounded-3xl flex items-center justify-center text-white border-2 border-white/60 shadow-[0_0_24px_rgba(255,255,255,0.28)] animate-float-slow"
              style={{backgroundColor: selectedCatMeta.accent}}
            >
              <CategoryIcon id={newCat} className="w-10 h-10" />
            </span>

            <div className="space-y-1.5">
              <p className="text-xs font-extrabold text-[#7DD3FC]">
                {selectedCatMeta.title}
              </p>
              <p
                className="font-display text-3xl sm:text-4xl text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.5)] break-words max-w-xs"
                style={{textWrap: 'balance'}}
              >
                {newText.trim() || 'کلمه شما اینجا می‌درخشد'}
              </p>
            </div>

            <div className="inline-flex items-center gap-1 text-[#FFE047]">
              {Array.from({length: newDiff}).map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-[#FFE047] text-[#F59E0B]" />
              ))}
              <span className="text-xs font-extrabold text-purple-100 mr-1">
                {DIFFICULTY_LABELS[newDiff]}
              </span>
            </div>

            {parsedForbidden.length > 0 && (
              <div className="w-full rounded-2xl bg-[#4C0519]/85 border-2 border-[#FB7185]/70 px-4 py-2.5">
                <p className="text-xs font-extrabold text-[#FECDD3]">
                  ممنوعه در دُور: {parsedForbidden.join(' · ')}
                </p>
              </div>
            )}
          </div>

          {seenCount > 0 && (
            <button
              type="button"
              onClick={handleResetSeen}
              className="game-btn game-btn-blue w-full min-h-[52px] rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>بازنشانی {formatFaNumber(seenCount)} کلمه بازی‌شده</span>
            </button>
          )}
        </div>
      </section>

      {/* User's Own Custom Words (Hidden by default for privacy) */}
      <section className="stage-panel overflow-hidden">
        <div className="px-5 py-4 border-b-2 border-purple-500/25 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-white">
              کلمات دلخواه من ({formatFaNumber(customWords.length)})
            </h2>
            <p className="text-xs text-purple-200/75">
              فقط کلماتی که خودتان اضافه کرده‌اید اینجا مدیریت می‌شوند
            </p>
          </div>
          {customWords.length > 0 && (
            <button
              type="button"
              onClick={() => setShowCustomList((v) => !v)}
              className="game-btn game-btn-violet px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer min-h-[42px]"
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
            <p className="text-sm font-extrabold text-white">
              هنوز کلمه دلخواهی اضافه نکرده‌اید
            </p>
            <p className="text-xs text-purple-200/75">
              از فرم بالا کلمات طنز فامیلی یا خاطرات گروهتان را وارد کنید تا وسط بازی سورپرایز شوند!
            </p>
          </div>
        ) : !showCustomList ? (
          <div className="p-8 text-center space-y-2 bg-[#12072D]/60">
            <Lock className="w-10 h-10 text-[#4CF59F] mx-auto drop-shadow-[0_0_12px_rgba(76,245,159,0.5)]" />
            <p className="text-sm font-extrabold text-white tabular-nums">
              {formatFaNumber(customWords.length)} کلمه اختصاصی شما محفوظ و مخفی است
            </p>
            <p className="text-xs text-purple-200/75">
              برای مشاهده یا حذف آن‌ها، روی دکمه «نمایش کلمات من» بزنید.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-purple-500/20">
            {customWords.map((w) => {
              const cat = CATEGORY_MAP[w.category];
              return (
                <div
                  key={w.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-purple-500/10"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 border border-white/30"
                      style={{backgroundColor: cat.accent}}
                    >
                      <CategoryIcon id={w.category} className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-white truncate">
                        {w.text}
                      </p>
                      <p className="text-[11px] font-semibold text-purple-200/75">
                        {cat.shortTitle} · {DIFFICULTY_LABELS[w.difficulty]}
                        {w.forbidden && w.forbidden.length > 0 && ` · ممنوعه: ${w.forbidden.join('، ')}`}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(w.id)}
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-purple-300/70 hover:text-[#FF6B7B] hover:bg-rose-500/15 cursor-pointer shrink-0"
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
      <section className="stage-panel-blue p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl text-white inline-flex items-center gap-2">
            <Lock className="w-5 h-5 text-[#FFE047]" />
            <span>موجودی قفل‌شده دسته‌بندی‌ها</span>
          </h2>
          <span className="text-xs font-extrabold text-[#FFE047] tabular-nums">
            {formatFaNumber(CATEGORIES.length)} موضوع
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center gap-2.5 p-3 rounded-2xl border border-sky-300/30 bg-[#0D1A4F]/75"
            >
              <span
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white border border-white/30"
                style={{backgroundColor: cat.accent}}
              >
                <CategoryIcon id={cat.id} className="w-4 h-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-extrabold text-white truncate">
                  {cat.shortTitle}
                </p>
                <p className="text-[11px] font-semibold text-sky-200/85 tabular-nums inline-flex items-center gap-1">
                  <Lock className="w-3 h-3 text-[#FFE047]" />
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
