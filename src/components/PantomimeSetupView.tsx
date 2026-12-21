import {Check, Minus, Play, Plus, Trash2, Users} from 'lucide-react';
import {useMemo, useState} from 'react';
import {CATEGORIES, DEFAULT_TEAM_NAMES, DIFFICULTY_LABELS, TEAM_COLORS} from '../data/categories';
import {formatFaNumber, getCategoryCounts} from '../data/wordBank';
import type {CategoryId, Difficulty, GameConfig, Team} from '../types';
import {CategoryIcon} from './CategoryIcon';

interface PantomimeSetupViewProps {
  defaultSound: boolean;
  defaultVibrate: boolean;
  defaultAvoidRepeats: boolean;
  onStartGame: (config: GameConfig, teams: Team[]) => void;
}

export function PantomimeSetupView({
  defaultSound,
  defaultVibrate,
  defaultAvoidRepeats,
  onStartGame,
}: PantomimeSetupViewProps) {
  const counts = useMemo(() => getCategoryCounts(), []);

  const [teams, setTeams] = useState<Array<{id: string; name: string; color: string}>>([
    {id: 't1', name: DEFAULT_TEAM_NAMES[0], color: TEAM_COLORS[0]},
    {id: 't2', name: DEFAULT_TEAM_NAMES[1], color: TEAM_COLORS[1]},
  ]);
  const [rounds, setRounds] = useState(3);
  const [turnDurationSec, setTurnDurationSec] = useState(90);
  const [selectedCategories, setSelectedCategories] = useState<CategoryId[]>(
    CATEGORIES.map((c) => c.id)
  );
  const [difficulties, setDifficulties] = useState<Difficulty[]>([1, 2, 3]);
  const [speedRound, setSpeedRound] = useState(false);
  const [threeCardChoice, setThreeCardChoice] = useState(true);
  const [foulPenalty, setFoulPenalty] = useState(1);
  const [maxSkipsPerTurn, setMaxSkipsPerTurn] = useState(2);
  const [avoidRepeats, setAvoidRepeats] = useState(defaultAvoidRepeats);
  const [errorMsg, setErrorMsg] = useState('');

  const addTeam = () => {
    if (teams.length >= 5) return;
    const idx = teams.length;
    setTeams((prev) => [
      ...prev,
      {
        id: `t_${Date.now()}_${idx}`,
        name: DEFAULT_TEAM_NAMES[idx] ?? `تیم ${formatFaNumber(idx + 1)}`,
        color: TEAM_COLORS[idx % TEAM_COLORS.length],
      },
    ]);
  };

  const removeTeam = (id: string) => {
    if (teams.length <= 2) return;
    setTeams((prev) => prev.filter((t) => t.id !== id));
  };

  const updateTeamName = (id: string, name: string) => {
    setTeams((prev) => prev.map((t) => (t.id === id ? {...t, name} : t)));
  };

  const toggleCategory = (id: CategoryId) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    setErrorMsg('');
  };

  const toggleDifficulty = (d: Difficulty) => {
    setDifficulties((prev) => {
      if (prev.includes(d) && prev.length === 1) return prev;
      return prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort() as Difficulty[];
    });
  };

  const handleStart = () => {
    if (selectedCategories.length === 0) {
      setErrorMsg('حداقل یک دسته‌بندی موضوعی انتخاب کنید.');
      return;
    }
    const builtTeams: Team[] = teams.map((t, i) => ({
      id: t.id,
      name: t.name.trim() || `تیم ${formatFaNumber(i + 1)}`,
      color: t.color,
      members: [],
      score: 0,
      correctCount: 0,
      skipCount: 0,
      foulCount: 0,
      totalTimeUsedSec: 0,
      roundsPlayed: 0,
    }));

    const config: GameConfig = {
      mode: 'pantomime',
      dowrSubMode: 'classic_teams',
      rounds,
      turnDurationSec,
      selectedCategories,
      difficulties,
      speedRound,
      foulPenalty,
      maxSkipsPerTurn,
      threeCardChoice: speedRound ? false : threeCardChoice,
      showForbiddenWords: false,
      avoidRepeats,
      soundEnabled: defaultSound,
      vibrateEnabled: defaultVibrate,
    };

    onStartGame(config, builtTeams);
  };

  const selectedWordsTotal = selectedCategories.reduce((sum, id) => sum + (counts[id] || 0), 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-28 md:pb-14 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <p className="text-xs font-medium text-[#1E3085] dark:text-[#748FFC]">
            حالت بازی ادابازی · ۲ تا ۵ تیم
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-slate-900 dark:text-white mt-0.5">
            تنظیمات پانتومیم
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 tabular-nums">
          {formatFaNumber(selectedWordsTotal)} کلمه آماده بازی در {formatFaNumber(selectedCategories.length)} دسته
        </p>
      </div>

      {/* Teams Setup */}
      <section className="rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
            <Users className="w-5 h-5 text-[#1E3085] dark:text-[#748FFC]" />
            <span>تیم‌های مسابقه ({formatFaNumber(teams.length)} از ۵)</span>
          </h2>
          <button
            type="button"
            onClick={addTeam}
            disabled={teams.length >= 5}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#21283B] text-slate-800 dark:text-slate-100 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-[#2A334B] disabled:opacity-40 cursor-pointer whitespace-nowrap min-h-[40px]"
          >
            <Plus className="w-4 h-4" />
            <span>افزودن تیم</span>
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {teams.map((team, idx) => (
            <div
              key={team.id}
              className="flex items-center gap-2.5 rounded-xl bg-slate-50 dark:bg-[#1C2334] px-3 py-2"
            >
              <span
                className="w-4 h-4 rounded-full shrink-0"
                style={{backgroundColor: team.color}}
                aria-hidden="true"
              />
              <input
                type="text"
                value={team.name}
                onChange={(e) => updateTeamName(team.id, e.target.value)}
                placeholder={`نام تیم ${formatFaNumber(idx + 1)}`}
                maxLength={24}
                className="flex-1 min-w-0 bg-transparent text-sm font-semibold text-slate-900 dark:text-white focus:outline-none py-1.5"
              />
              {teams.length > 2 && (
                <button
                  type="button"
                  onClick={() => removeTeam(team.id)}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-[#E03131] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer shrink-0"
                  aria-label="حذف تیم"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Rounds, Timer & Game Rules */}
      <section className="rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          قوانین، زمان و سبک اجرا
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Rounds */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">تعداد دور (راند)</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">نوبت اجرای هر تیم</p>
            </div>
            <div className="inline-flex items-center gap-2 bg-slate-100 dark:bg-[#1F2638] p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setRounds((r) => Math.max(1, r - 1))}
                className="w-10 h-10 rounded-lg bg-white dark:bg-[#2A334B] flex items-center justify-center text-slate-800 dark:text-white cursor-pointer"
                aria-label="کم کردن راند"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-9 text-center font-bold text-base tabular-nums text-slate-900 dark:text-white">
                {formatFaNumber(rounds)}
              </span>
              <button
                type="button"
                onClick={() => setRounds((r) => Math.min(10, r + 1))}
                className="w-10 h-10 rounded-lg bg-white dark:bg-[#2A334B] flex items-center justify-center text-slate-800 dark:text-white cursor-pointer"
                aria-label="اضافه کردن راند"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Turn Duration */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-900 dark:text-white">زمان هر نوبت</span>
              <span className="font-bold tabular-nums text-[#1E3085] dark:text-[#748FFC]">
                {formatFaNumber(turnDurationSec)} ثانیه
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[45, 60, 90, 120, 180].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setTurnDurationSec(sec)}
                  className={`min-h-[42px] rounded-xl text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                    turnDurationSec === sec
                      ? 'bg-[#1E3085] dark:bg-[#3B5BDB] text-white'
                      : 'bg-slate-100 dark:bg-[#1F2638] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#2A334B]'
                  }`}
                >
                  {formatFaNumber(sec)}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty */}
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">سطح دشواری کلمات</p>
            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 3] as Difficulty[]).map((d) => {
                const active = difficulties.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDifficulty(d)}
                    className={`min-h-[44px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1E3085] dark:bg-[#3B5BDB] text-white'
                        : 'bg-slate-100 dark:bg-[#1F2638] text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {DIFFICULTY_LABELS[d]} ({formatFaNumber(d * 2)} امتیاز)
                  </button>
                );
              })}
            </div>
          </div>

          {/* Foul & Skip Limits */}
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                جریمه خطا
              </span>
              <select
                value={foulPenalty}
                onChange={(e) => setFoulPenalty(Number(e.target.value))}
                className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#1F2638] text-slate-900 dark:text-white text-sm font-medium px-3 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]"
              >
                <option value={0}>بدون کسر امتیاز</option>
                <option value={1}>۱ امتیاز منفی</option>
                <option value={2}>۲ امتیاز منفی</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                تعویض مجاز کلمه
              </span>
              <select
                value={maxSkipsPerTurn}
                onChange={(e) => setMaxSkipsPerTurn(Number(e.target.value))}
                className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#1F2638] text-slate-900 dark:text-white text-sm font-medium px-3 focus:outline-none focus:ring-2 focus:ring-[#3B5BDB]"
              >
                <option value={0}>بدون تعویض</option>
                <option value={1}>۱ بار</option>
                <option value={2}>۲ بار</option>
                <option value={3}>۳ بار</option>
                <option value={99}>نامحدود</option>
              </select>
            </label>
          </div>
        </div>

        {/* Toggle switches */}
        <div className="grid sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setSpeedRound((v) => !v)}
            className={`p-3.5 rounded-xl border text-right transition-colors cursor-pointer ${
              speedRound
                ? 'border-[#1E3085] dark:border-[#5C7CFA] bg-indigo-50/70 dark:bg-indigo-950/30'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-[#1C2334]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">دور سرعت</span>
              <span className={`text-xs font-bold ${speedRound ? 'text-[#1E3085] dark:text-[#748FFC]' : 'text-slate-400'}`}>
                {speedRound ? 'فعال' : 'خاموش'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              حدس پشت‌سرهم کلمات در زمان یک نوبت
            </p>
          </button>

          <button
            type="button"
            disabled={speedRound}
            onClick={() => setThreeCardChoice((v) => !v)}
            className={`p-3.5 rounded-xl border text-right transition-colors cursor-pointer disabled:opacity-45 ${
              threeCardChoice && !speedRound
                ? 'border-[#1E3085] dark:border-[#5C7CFA] bg-indigo-50/70 dark:bg-indigo-950/30'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-[#1C2334]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">انتخاب از ۳ کارت</span>
              <span className={`text-xs font-bold ${threeCardChoice && !speedRound ? 'text-[#1E3085] dark:text-[#748FFC]' : 'text-slate-400'}`}>
                {threeCardChoice && !speedRound ? 'فعال' : 'خاموش'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              قبل از تایمر بین ساده، متوسط و سخت انتخاب کن
            </p>
          </button>

          <button
            type="button"
            onClick={() => setAvoidRepeats((v) => !v)}
            className={`p-3.5 rounded-xl border text-right transition-colors cursor-pointer ${
              avoidRepeats
                ? 'border-[#1E3085] dark:border-[#5C7CFA] bg-indigo-50/70 dark:bg-indigo-950/30'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-[#1C2334]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">عدم تکرار کلمات</span>
              <span className={`text-xs font-bold ${avoidRepeats ? 'text-[#1E3085] dark:text-[#748FFC]' : 'text-slate-400'}`}>
                {avoidRepeats ? 'فعال' : 'خاموش'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              کلمات دیده‌شده دوباره تکرار نمی‌شوند
            </p>
          </button>
        </div>
      </section>

      {/* Categories Selector */}
      <section className="rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            موضوعات و دسته‌بندی‌ها
          </h2>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setSelectedCategories(CATEGORIES.map((c) => c.id))}
              className="text-[#1E3085] dark:text-[#748FFC] hover:underline px-2 py-1 cursor-pointer"
            >
              انتخاب همه
            </button>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <button
              type="button"
              onClick={() => setSelectedCategories([])}
              className="text-slate-500 dark:text-slate-400 hover:underline px-2 py-1 cursor-pointer"
            >
              پاک کردن
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategories.includes(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCategory(cat.id)}
                className={`flex items-center gap-2.5 p-3 rounded-xl border text-right transition-colors cursor-pointer min-h-[58px] ${
                  active
                    ? 'border-[#1E3085] dark:border-[#5C7CFA] bg-indigo-50/70 dark:bg-indigo-950/30'
                    : 'border-slate-200 dark:border-slate-800 bg-transparent hover:bg-slate-50 dark:hover:bg-[#1C2334]'
                }`}
              >
                <span
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-white"
                  style={{backgroundColor: active ? cat.accent : '#94A3B8'}}
                >
                  <CategoryIcon id={cat.id} className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {cat.shortTitle}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatFaNumber(counts[cat.id] || 0)} کلمه
                  </p>
                </div>
                {active && (
                  <Check className="w-4 h-4 text-[#1E3085] dark:text-[#748FFC] shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {errorMsg && (
          <p className="text-sm font-medium text-[#E03131] dark:text-[#FF6B6B]">{errorMsg}</p>
        )}
      </section>

      {/* Primary CTA */}
      <div className="sticky bottom-18 md:bottom-4 z-20">
        <button
          type="button"
          onClick={handleStart}
          className="w-full min-h-[54px] rounded-2xl bg-[#1E3085] dark:bg-[#3B5BDB] text-white font-bold text-base shadow-lg hover:bg-[#18266B] dark:hover:bg-[#4C6EF5] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>شروع مسابقه پانتومیم</span>
        </button>
      </div>
    </div>
  );
}
