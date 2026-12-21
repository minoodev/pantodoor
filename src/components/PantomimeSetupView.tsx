import {Check, Lock, Minus, Play, Plus, Theater, Trash2, Users} from 'lucide-react';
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
      return prev.includes(d)
        ? prev.filter((x) => x !== d)
        : ([...prev, d].sort() as Difficulty[]);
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-28 md:pb-14 space-y-6">
      {/* Playful Banner */}
      <div className="game-card bg-gradient-to-l from-[#9176FF] to-[#6D4EF2] border-[#C9BEFF] border-b-[#4B30BA] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-[#FFF3B0] inline-flex items-center gap-1.5">
            <Theater className="w-4 h-4" />
            <span>حالت ادابازی · ۲ تا ۵ تیم · بدون صحبت</span>
          </p>
          <h1 className="font-display text-3xl sm:text-4xl drop-shadow">تنظیمات پانتومیم</h1>
          <p className="text-xs sm:text-sm text-white/95 font-medium">
            فقط با حرکت دست و صورت اجرا کن و از صندوقچه مخفی کلمه بگیر!
          </p>
        </div>
        <div className="bg-white/20 rounded-2xl px-4 py-2.5 text-center shrink-0">
          <p className="font-display text-2xl tabular-nums">{formatFaNumber(selectedWordsTotal)}</p>
          <p className="text-[11px] font-bold text-[#FFF3B0] tabular-nums">
            کلمه قفل‌شده آماده
          </p>
        </div>
      </div>

      {/* Teams Setup */}
      <section className="game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#98B9E6] dark:border-b-[#1D2B48] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl text-[#162238] dark:text-white inline-flex items-center gap-2">
            <Users className="w-6 h-6 text-[#6D4EF2]" />
            <span>تیم‌ها ({formatFaNumber(teams.length)} از ۵)</span>
          </h2>
          <button
            type="button"
            onClick={addTeam}
            disabled={teams.length >= 5}
            className="game-btn game-btn-yellow inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold disabled:opacity-45 cursor-pointer whitespace-nowrap min-h-[42px]"
          >
            <Plus className="w-4 h-4" />
            <span>افزودن تیم</span>
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {teams.map((team, idx) => (
            <div
              key={team.id}
              className="flex items-center gap-2.5 rounded-2xl border-2 bg-[#F7FAFF] dark:bg-[#141D33] px-3 py-2"
              style={{borderColor: `${team.color}55`}}
            >
              <span
                className="w-5 h-5 rounded-full shrink-0 border-2 border-white dark:border-[#19233D] shadow-sm"
                style={{backgroundColor: team.color}}
                aria-hidden="true"
              />
              <input
                type="text"
                value={team.name}
                onChange={(e) => updateTeamName(team.id, e.target.value)}
                placeholder={`نام تیم ${formatFaNumber(idx + 1)}`}
                maxLength={24}
                className="flex-1 min-w-0 bg-transparent text-sm font-extrabold text-[#162238] dark:text-white focus:outline-none py-1.5"
              />
              {teams.length > 2 && (
                <button
                  type="button"
                  onClick={() => removeTeam(team.id)}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-[#E03A3A] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer shrink-0"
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
      <section className="game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#98B9E6] dark:border-b-[#1D2B48] p-5 sm:p-6 space-y-6">
        <h2 className="font-display text-2xl text-[#162238] dark:text-white">
          قوانین، زمان و سبک اجرا
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Rounds */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-extrabold text-[#162238] dark:text-white">
                تعداد دور (راند)
              </p>
              <p className="text-xs text-[#4E6180] dark:text-slate-400">نوبت اجرای هر تیم</p>
            </div>
            <div className="inline-flex items-center gap-2.5 bg-[#EDF5FF] dark:bg-[#121B30] p-1.5 rounded-2xl">
              <button
                type="button"
                onClick={() => setRounds((r) => Math.max(1, r - 1))}
                className="game-btn game-btn-slate w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer"
                aria-label="کم کردن راند"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-9 text-center font-display text-2xl tabular-nums text-[#162238] dark:text-white">
                {formatFaNumber(rounds)}
              </span>
              <button
                type="button"
                onClick={() => setRounds((r) => Math.min(10, r + 1))}
                className="game-btn game-btn-slate w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer"
                aria-label="اضافه کردن راند"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Turn Duration */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-extrabold text-[#162238] dark:text-white">زمان هر نوبت</span>
              <span className="font-extrabold tabular-nums text-[#6D4EF2] dark:text-[#A894FF]">
                {formatFaNumber(turnDurationSec)} ثانیه
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[45, 60, 90, 120, 180].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setTurnDurationSec(sec)}
                  className={`game-btn min-h-[44px] rounded-xl text-xs font-extrabold tabular-nums cursor-pointer ${
                    turnDurationSec === sec ? 'game-btn-violet' : 'game-btn-slate'
                  }`}
                >
                  {formatFaNumber(sec)}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty */}
          <div className="space-y-2">
            <p className="text-sm font-extrabold text-[#162238] dark:text-white">سطح دشواری کلمات</p>
            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 3] as Difficulty[]).map((d) => {
                const active = difficulties.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDifficulty(d)}
                    className={`game-btn min-h-[46px] rounded-xl text-xs font-extrabold cursor-pointer ${
                      active ? 'game-btn-blue' : 'game-btn-slate'
                    }`}
                  >
                    {DIFFICULTY_LABELS[d]} ({formatFaNumber(d * 2)})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Foul & Skip Limits */}
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1.5">
              <span className="text-xs font-extrabold text-[#4E6180] dark:text-slate-300 block">
                جریمه خطا
              </span>
              <select
                value={foulPenalty}
                onChange={(e) => setFoulPenalty(Number(e.target.value))}
                className="w-full min-h-[46px] rounded-xl border-2 border-[#D5E6FA] dark:border-[#2C3E66] bg-[#F7FAFF] dark:bg-[#141D33] text-[#162238] dark:text-white text-sm font-bold px-3 focus:outline-none focus:ring-2 focus:ring-[#6D4EF2]"
              >
                <option value={0}>بدون کسر امتیاز</option>
                <option value={1}>۱ امتیاز منفی</option>
                <option value={2}>۲ امتیاز منفی</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-extrabold text-[#4E6180] dark:text-slate-300 block">
                تعویض مجاز کلمه
              </span>
              <select
                value={maxSkipsPerTurn}
                onChange={(e) => setMaxSkipsPerTurn(Number(e.target.value))}
                className="w-full min-h-[46px] rounded-xl border-2 border-[#D5E6FA] dark:border-[#2C3E66] bg-[#F7FAFF] dark:bg-[#141D33] text-[#162238] dark:text-white text-sm font-bold px-3 focus:outline-none focus:ring-2 focus:ring-[#6D4EF2]"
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

        {/* Toggle cards */}
        <div className="grid sm:grid-cols-3 gap-3 pt-4 border-t-2 border-[#EDF5FF] dark:border-[#243252]">
          <button
            type="button"
            onClick={() => setSpeedRound((v) => !v)}
            className={`game-btn p-4 rounded-2xl border-2 text-right cursor-pointer ${
              speedRound
                ? 'border-[#6D4EF2] bg-[#F3EEFF] dark:bg-[#271F4B]'
                : 'border-[#D5E6FA] dark:border-[#2C3E66] bg-[#F7FAFF] dark:bg-[#141D33]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-[#162238] dark:text-white">دور سرعت</span>
              <span
                className={`text-xs font-extrabold ${
                  speedRound ? 'text-[#6D4EF2] dark:text-[#A894FF]' : 'text-slate-400'
                }`}
              >
                {speedRound ? 'فعال' : 'خاموش'}
              </span>
            </div>
            <p className="text-xs text-[#4E6180] dark:text-slate-400 mt-1">
              حدس پشت‌سرهم کلمات در یک نوبت
            </p>
          </button>

          <button
            type="button"
            disabled={speedRound}
            onClick={() => setThreeCardChoice((v) => !v)}
            className={`game-btn p-4 rounded-2xl border-2 text-right cursor-pointer disabled:opacity-45 ${
              threeCardChoice && !speedRound
                ? 'border-[#6D4EF2] bg-[#F3EEFF] dark:bg-[#271F4B]'
                : 'border-[#D5E6FA] dark:border-[#2C3E66] bg-[#F7FAFF] dark:bg-[#141D33]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-[#162238] dark:text-white">
                انتخاب از ۳ کارت
              </span>
              <span
                className={`text-xs font-extrabold ${
                  threeCardChoice && !speedRound
                    ? 'text-[#6D4EF2] dark:text-[#A894FF]'
                    : 'text-slate-400'
                }`}
              >
                {threeCardChoice && !speedRound ? 'فعال' : 'خاموش'}
              </span>
            </div>
            <p className="text-xs text-[#4E6180] dark:text-slate-400 mt-1">
              قبل از تایمر بین ساده، متوسط و سخت انتخاب کن
            </p>
          </button>

          <button
            type="button"
            onClick={() => setAvoidRepeats((v) => !v)}
            className={`game-btn p-4 rounded-2xl border-2 text-right cursor-pointer ${
              avoidRepeats
                ? 'border-[#12B066] bg-[#E8FCF2] dark:bg-[#143326]'
                : 'border-[#D5E6FA] dark:border-[#2C3E66] bg-[#F7FAFF] dark:bg-[#141D33]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-[#162238] dark:text-white">
                عدم تکرار کلمات
              </span>
              <span
                className={`text-xs font-extrabold ${
                  avoidRepeats ? 'text-[#12B066]' : 'text-slate-400'
                }`}
              >
                {avoidRepeats ? 'فعال' : 'خاموش'}
              </span>
            </div>
            <p className="text-xs text-[#4E6180] dark:text-slate-400 mt-1">
              کلمات دیده‌شده دوباره تکرار نمی‌شوند
            </p>
          </button>
        </div>
      </section>

      {/* Categories Selector (Locked) */}
      <section className="game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#98B9E6] dark:border-b-[#1D2B48] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-[#162238] dark:text-white">
              موضوعات و دسته‌بندی‌ها
            </h2>
            <p className="text-[11px] font-semibold text-[#5C7194] dark:text-slate-400 inline-flex items-center gap-1">
              <Lock className="w-3.5 h-3.5" />
              محتوای کلمات مخفی است و فقط حین بازی نمایش داده می‌شود
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => setSelectedCategories(CATEGORIES.map((c) => c.id))}
              className="text-[#6D4EF2] dark:text-[#A894FF] hover:underline px-2 py-1 cursor-pointer"
            >
              انتخاب همه
            </button>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <button
              type="button"
              onClick={() => setSelectedCategories([])}
              className="text-[#5C7194] dark:text-slate-400 hover:underline px-2 py-1 cursor-pointer"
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
                className={`flex items-center gap-2.5 p-3 rounded-2xl border-2 text-right transition-all cursor-pointer min-h-[58px] active:scale-[0.98] ${
                  active
                    ? 'border-[#6D4EF2] bg-[#F3EEFF] dark:bg-[#271F4B]'
                    : 'border-[#D5E6FA] dark:border-[#2C3E66] bg-[#F7FAFF] dark:bg-[#141D33]'
                }`}
              >
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white shadow-sm"
                  style={{backgroundColor: active ? cat.accent : '#94A3B8'}}
                >
                  <CategoryIcon id={cat.id} className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-extrabold text-[#162238] dark:text-white truncate">
                    {cat.shortTitle}
                  </p>
                  <p className="text-[11px] font-semibold text-[#5C7194] dark:text-slate-400 tabular-nums">
                    {formatFaNumber(counts[cat.id] || 0)} کلمه
                  </p>
                </div>
                {active && (
                  <Check
                    className="w-4 h-4 text-[#6D4EF2] dark:text-[#A894FF] shrink-0"
                    strokeWidth={3}
                  />
                )}
              </button>
            );
          })}
        </div>

        {errorMsg && (
          <p className="text-sm font-bold text-[#E03A3A] dark:text-[#FF7A7A]">{errorMsg}</p>
        )}
      </section>

      <div className="sticky bottom-20 md:bottom-4 z-20">
        <button
          type="button"
          onClick={handleStart}
          className="game-btn game-btn-violet w-full min-h-[58px] rounded-2xl font-display text-2xl flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <Play className="w-6 h-6 fill-current" />
          <span>شروع مسابقه پانتومیم</span>
        </button>
      </div>
    </div>
  );
}
