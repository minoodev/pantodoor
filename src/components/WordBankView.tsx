import {Plus, RotateCcw, Search, Trash2, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {CATEGORIES, CATEGORY_MAP, DIFFICULTY_LABELS} from '../data/categories';
import {
  deleteCustomWord,
  formatFaNumber,
  getAllWords,
  getCategoryCounts,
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
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState<CategoryId | 'all' | 'custom'>('all');
  const [diffFilter, setDiffFilter] = useState<Difficulty | 0>(0);
  const [showAddModal, setShowAddModal] = useState(false);

  const [newText, setNewText] = useState('');
  const [newCat, setNewCat] = useState<CategoryId>('general');
  const [newDiff, setNewDiff] = useState<Difficulty>(1);
  const [newForbidden, setNewForbidden] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(60);

  const allWords = useMemo(() => {
    void refreshKey;
    return getAllWords();
  }, [refreshKey]);

  const counts = useMemo(() => {
    void refreshKey;
    return getCategoryCounts();
  }, [refreshKey]);

  const seenCount = useMemo(() => {
    void refreshKey;
    return loadSeenWordIds().size;
  }, [refreshKey]);

  const filteredWords = useMemo(() => {
    const q = search.trim();
    return allWords.filter((w) => {
      if (activeCat === 'custom' && !w.isCustom) return false;
      if (activeCat !== 'all' && activeCat !== 'custom' && w.category !== activeCat) return false;
      if (diffFilter !== 0 && w.difficulty !== diffFilter) return false;
      if (q && !w.text.includes(q)) return false;
      return true;
    });
  }, [allWords, activeCat, diffFilter, search]);

  const handleAddWord = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newText.trim();
    if (!cleaned) return;
    const forbidden = newForbidden
      .split(/[،,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    saveCustomWord(cleaned, newCat, newDiff, forbidden);
    setNewText('');
    setNewForbidden('');
    setShowAddModal(false);
    setRefreshKey((k) => k + 1);
    onToast(`کلمه «${cleaned}» به بانک کلمات اضافه شد.`);
  };

  const handleDelete = (id: string) => {
    deleteCustomWord(id);
    setRefreshKey((k) => k + 1);
    onToast('کلمه دلخواه حذف شد.');
  };

  const handleResetSeen = () => {
    resetSeenWords();
    setRefreshKey((k) => k + 1);
    onToast('فهرست کلمات دیده‌شده بازنشانی شد.');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-28 md:pb-14 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <p className="text-xs font-medium text-[#1E3085] dark:text-[#748FFC] tabular-nums">
            {formatFaNumber(allWords.length)} کلمه و چالش فعال · {formatFaNumber(seenCount)} دیده‌شده
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-slate-900 dark:text-white mt-0.5">
            بانک کلمات آفلاین
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {seenCount > 0 && (
            <button
              type="button"
              onClick={handleResetSeen}
              className="min-h-[42px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-[#1E2538] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>بازنشانی دیده‌شده‌ها</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="min-h-[42px] px-4 rounded-xl bg-[#1E3085] dark:bg-[#3B5BDB] text-white text-xs sm:text-sm font-semibold hover:bg-[#18266B] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>افزودن کلمه</span>
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleLimit(60);
              }}
              placeholder="جستجو بین بیش از ۱۰٬۰۰۰ کلمه، فیلم و ضرب‌المثل..."
              className="w-full min-h-[46px] rounded-xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 pr-10 pl-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]"
            />
          </div>

          <select
            value={diffFilter}
            onChange={(e) => {
              setDiffFilter(Number(e.target.value) as Difficulty | 0);
              setVisibleLimit(60);
            }}
            className="min-h-[46px] rounded-xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 px-3.5 text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]"
          >
            <option value={0}>همه سطوح دشواری</option>
            <option value={1}>ساده</option>
            <option value={2}>متوسط</option>
            <option value={3}>سخت</option>
          </select>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setActiveCat('all');
              setVisibleLimit(60);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeCat === 'all'
                ? 'bg-[#1E3085] dark:bg-[#3B5BDB] text-white'
                : 'bg-white dark:bg-[#161B28] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
            }`}
          >
            همه ({formatFaNumber(allWords.length)})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveCat('custom');
              setVisibleLimit(60);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeCat === 'custom'
                ? 'bg-[#E8590C] text-white'
                : 'bg-white dark:bg-[#161B28] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
            }`}
          >
            کلمات من ({formatFaNumber(allWords.filter((w) => w.isCustom).length)})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setActiveCat(cat.id);
                setVisibleLimit(60);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                activeCat === cat.id
                  ? 'text-white'
                  : 'bg-white dark:bg-[#161B28] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
              }`}
              style={activeCat === cat.id ? {backgroundColor: cat.accent} : undefined}
            >
              {cat.shortTitle} ({formatFaNumber(counts[cat.id] || 0)})
            </button>
          ))}
        </div>
      </div>

      {/* Word List */}
      <section className="rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">
            {formatFaNumber(filteredWords.length)} نتیجه یافت شد
          </span>
          <span>مناسب پانتومیم و دُور</span>
        </div>

        {filteredWords.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              کلمه‌ای با این فیلتر پیدا نشد
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              می‌توانید عبارت جستجو را تغییر دهید یا کلمه دلخواه خودتان را اضافه کنید.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredWords.slice(0, visibleLimit).map((w) => {
              const cat = CATEGORY_MAP[w.category];
              return (
                <div
                  key={w.id}
                  className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-[#1C2334]/60 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                      style={{backgroundColor: cat.accent}}
                    >
                      <CategoryIcon id={w.category} className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {w.text}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {cat.shortTitle}
                        <span aria-hidden="true"> · </span>
                        {DIFFICULTY_LABELS[w.difficulty]}
                        {w.forbidden && w.forbidden.length > 0 && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="truncate">ممنوعه: {w.forbidden.join('، ')}</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  {w.isCustom && (
                    <button
                      type="button"
                      onClick={() => handleDelete(w.id)}
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-[#E03131] cursor-pointer shrink-0"
                      aria-label="حذف کلمه"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {filteredWords.length > visibleLimit && (
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 text-center">
            <button
              type="button"
              onClick={() => setVisibleLimit((v) => v + 60)}
              className="min-h-[42px] px-6 rounded-xl bg-slate-100 dark:bg-[#232B3E] text-slate-800 dark:text-white text-sm font-semibold hover:bg-slate-200 dark:hover:bg-[#2E3850] cursor-pointer"
            >
              نمایش ۶۰ کلمه بیشتر ({formatFaNumber(filteredWords.length - visibleLimit)} باقی‌مانده)
            </button>
          </div>
        )}
      </section>

      <AdBannerSlot
        config={adConfig}
        placement="words_bottom"
        onOpenAdSettings={onOpenAdSettings}
      />

      {/* Add Custom Word Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleAddWord}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xl animate-card-pop"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                افزودن کلمه جدید
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                متن کلمه یا عبارت
              </span>
              <input
                type="text"
                required
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder="مثلاً: قورمه‌سبزی با ته‌دیگ"
                maxLength={60}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  دسته‌بندی
                </span>
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value as CategoryId)}
                  className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#1F2638] px-3 text-sm text-slate-900 dark:text-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.shortTitle}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  سطح دشواری
                </span>
                <select
                  value={newDiff}
                  onChange={(e) => setNewDiff(Number(e.target.value) as Difficulty)}
                  className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#1F2638] px-3 text-sm text-slate-900 dark:text-white"
                >
                  <option value={1}>ساده</option>
                  <option value={2}>متوسط</option>
                  <option value={3}>سخت</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                کلمات ممنوعه برای دُور (اختیاری، با ویرگول جدا کنید)
              </span>
              <input
                type="text"
                value={newForbidden}
                onChange={(e) => setNewForbidden(e.target.value)}
                placeholder="مثلاً: برنج، سبزی، لوبیا"
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]"
              />
            </label>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#1E3085] dark:bg-[#3B5BDB] text-white text-sm font-bold cursor-pointer"
            >
              ذخیره در بانک کلمات
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
