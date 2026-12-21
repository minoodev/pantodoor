import {Check, Minus, Play, Plus, Shuffle, Trash2, Users} from 'lucide-react';
import {useMemo, useState} from 'react';
import {CATEGORIES, DEFAULT_PLAYER_NAMES, TEAM_COLORS} from '../data/categories';
import {formatFaNumber, getCategoryCounts} from '../data/wordBank';
import type {CategoryId, DowrSubMode, GameConfig, Team} from '../types';
import {CategoryIcon} from './CategoryIcon';

interface DowrSetupViewProps {
  defaultSound: boolean;
  defaultVibrate: boolean;
  defaultAvoidRepeats: boolean;
  onStartGame: (config: GameConfig, teams: Team[]) => void;
}

const SUB_MODES: Array<{id: DowrSubMode; title: string; subtitle: string}> = [
  {
    id: 'classic_teams',
    title: 'تیم‌های ۲ نفره (کلاسیک)',
    subtitle: 'تا ۵ تیم دونفره؛ برنده بیشترین حدس در کمترین زمان',
  },
  {
    id: 'circle_pass',
    title: 'حلقه دورهمی (نفر به نفر)',
    subtitle: 'چرخش گوشی بین ۲ تا ۱۰ نفر روی صندلی‌های میز',
  },
  {
    id: 'bomb_rush',
    title: 'رقابت سریع (بمب زمانی)',
    subtitle: 'کلمه را سریع توضیح بده و قبل از پایان زمان رد کن',
  },
];

export function DowrSetupView({
  defaultSound,
  defaultVibrate,
  defaultAvoidRepeats,
  onStartGame,
}: DowrSetupViewProps) {
  const counts = useMemo(() => getCategoryCounts(), []);

  const [subMode, setSubMode] = useState<DowrSubMode>('classic_teams');
  const [players, setPlayers] = useState<string[]>(DEFAULT_PLAYER_NAMES.slice(0, 6));
  const [newPlayerName, setNewPlayerName] = useState('');
  const [rounds, setRounds] = useState(3);
  const [turnDurationSec, setTurnDurationSec] = useState(90);
  const [showForbiddenWords, setShowForbiddenWords] = useState(true);
  const [avoidRepeats, setAvoidRepeats] = useState(defaultAvoidRepeats);
  const [selectedCategories, setSelectedCategories] = useState<CategoryId[]>(
    CATEGORIES.filter((c) => c.id !== 'verbs').map((c) => c.id)
  );
  const [errorMsg, setErrorMsg] = useState('');

  const addPlayer = () => {
    const trimmed = newPlayerName.trim();
    if (!trimmed || players.length >= 10) return;
    setPlayers((prev) => [...prev, trimmed]);
    setNewPlayerName('');
  };

  const removePlayer = (index: number) => {
    if (players.length <= 2) return;
    setPlayers((prev) => prev.filter((_, i) => i !== index));
  };

  const shufflePlayers = () => {
    setPlayers((prev) => {
      const arr = [...prev];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    });
  };

  const updatePlayer = (index: number, value: string) => {
    setPlayers((prev) => prev.map((p, i) => (i === index ? value : p)));
  };

  const toggleCategory = (id: CategoryId) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    setErrorMsg('');
  };

  // Build preview pairs for classic_teams or seats for circle_pass
  const teamPairs = useMemo(() => {
    const clean = players.map((p, i) => p.trim() || `بازیکن ${formatFaNumber(i + 1)}`);
    if (subMode === 'classic_teams') {
      const pairs: string[][] = [];
      for (let i = 0; i < clean.length; i += 2) {
        if (i + 1 < clean.length) {
          pairs.push([clean[i], clean[i + 1]]);
        } else {
          // Odd player joins last team as 3-person group
          if (pairs.length > 0) pairs[pairs.length - 1].push(clean[i]);
          else pairs.push([clean[i]]);
        }
      }
      return pairs;
    }
    return clean.map((p) => [p]);
  }, [players, subMode]);

  const handleStart = () => {
    if (selectedCategories.length === 0) {
      setErrorMsg('حداقل یک دسته‌بندی برای شروع دُور انتخاب کنید.');
      return;
    }
    if (players.length < 2) {
      setErrorMsg('حداقل ۲ بازیکن برای بازی دُور لازم است.');
      return;
    }

    const builtTeams: Team[] = teamPairs.map((members, idx) => ({
      id: `d_team_${idx}_${Date.now()}`,
      name:
        subMode === 'classic_teams'
          ? members.join(' و ')
          : members[0],
      color: TEAM_COLORS[idx % TEAM_COLORS.length],
      members,
      score: 0,
      correctCount: 0,
      skipCount: 0,
      foulCount: 0,
      totalTimeUsedSec: 0,
      roundsPlayed: 0,
    }));

    const config: GameConfig = {
      mode: 'dowr',
      dowrSubMode: subMode,
      rounds,
      turnDurationSec: subMode === 'bomb_rush' ? 60 : turnDurationSec,
      selectedCategories,
      difficulties: [1, 2, 3],
      speedRound: true,
      foulPenalty: 1,
      maxSkipsPerTurn: 3,
      threeCardChoice: false,
      showForbiddenWords,
      avoidRepeats,
      soundEnabled: defaultSound,
      vibrateEnabled: defaultVibrate,
    };

    onStartGame(config, builtTeams);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-28 md:pb-14 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <p className="text-xs font-medium text-[#E8590C] dark:text-[#FF8C42]">
            بازی کلامی بدون پانتومیم · ویژه ۲ تا ۱۰ نفر
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-slate-900 dark:text-white mt-0.5">
            تنظیمات دُور
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          توضیح با صحبت کردن · بدون حرکت دست · رقابت سرعت
        </p>
      </div>

      {/* Sub-mode selector */}
      <section className="grid md:grid-cols-3 gap-3">
        {SUB_MODES.map((m) => {
          const active = subMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSubMode(m.id)}
              className={`p-4 rounded-2xl border text-right transition-colors cursor-pointer ${
                active
                  ? 'border-[#E8590C] bg-orange-50/70 dark:bg-orange-950/25'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B28] hover:bg-slate-50 dark:hover:bg-[#1C2334]'
              }`}
            >
              <p className="text-sm font-bold text-slate-900 dark:text-white">{m.title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                {m.subtitle}
              </p>
            </button>
          );
        })}
      </section>

      {/* Players (2 to 10) + Interactive Table Ring */}
      <section className="grid lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
              <Users className="w-5 h-5 text-[#E8590C]" />
              <span>بازیکنان ({formatFaNumber(players.length)} از ۱۰)</span>
            </h2>
            <button
              type="button"
              onClick={shufflePlayers}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orange-50 dark:bg-orange-950/30 text-[#C2410C] dark:text-[#FF924C] text-xs font-semibold hover:bg-orange-100 dark:hover:bg-orange-950/50 cursor-pointer min-h-[38px]"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>قرعه‌کشی ترتیب و تیم</span>
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5">
            {players.map((name, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-[#1C2334] px-3 py-1.5"
              >
                <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-[#2A334B] text-[11px] font-bold tabular-nums flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0">
                  {formatFaNumber(idx + 1)}
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => updatePlayer(idx, e.target.value)}
                  maxLength={18}
                  className="flex-1 min-w-0 bg-transparent text-sm font-semibold text-slate-900 dark:text-white py-1.5 focus:outline-none"
                />
                {players.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removePlayer(idx)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-[#E03131] cursor-pointer shrink-0"
                    aria-label="حذف بازیکن"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {players.length < 10 && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addPlayer();
              }}
              className="flex items-center gap-2 pt-2"
            >
              <input
                type="text"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                placeholder="نام بازیکن جدید را بنویسید..."
                maxLength={18}
                className="flex-1 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#1C2334] px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#E8590C]"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 rounded-xl bg-[#E8590C] text-white text-sm font-semibold hover:bg-[#D9480F] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن</span>
              </button>
            </form>
          )}
        </div>

        {/* Interactive Circular Table Preview */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col items-center justify-between gap-4">
          <div className="text-center">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {subMode === 'classic_teams' ? 'ترکیب تیم‌های دونفره دور میز' : 'چیدمان حلقه بازیکنان'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {players.length % 2 === 1 && subMode === 'classic_teams'
                ? 'به دلیل فرد بودن تعداد نفرات، یک تیم سه‌نفره تشکیل شد'
                : 'هم‌تیمی‌ها روبه‌روی هم می‌نشینند'}
            </p>
          </div>

          <div className="relative w-64 h-64 flex items-center justify-center my-1">
            <div className="w-36 h-36 rounded-full border-2 border-dashed border-orange-300 dark:border-orange-900/70 bg-orange-50/50 dark:bg-orange-950/15 flex flex-col items-center justify-center text-center p-3">
              <span className="font-display text-xl text-[#E8590C] dark:text-[#FF8C42]">
                میز دُور
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                {formatFaNumber(teamPairs.length)}{' '}
                {subMode === 'classic_teams' ? 'تیم آماده' : 'صندلی فعال'}
              </span>
            </div>

            {players.map((player, idx) => {
              const angle = (idx / players.length) * Math.PI * 2 - Math.PI / 2;
              const radius = 104;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              const color =
                subMode === 'classic_teams'
                  ? TEAM_COLORS[Math.min(Math.floor(idx / 2), Math.floor((players.length - 1) / 2)) % TEAM_COLORS.length]
                  : TEAM_COLORS[idx % TEAM_COLORS.length];

              return (
                <div
                  key={idx}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                  style={{
                    left: `calc(50% + ${x}px)`,
                    top: `calc(50% + ${y}px)`,
                  }}
                >
                  <span
                    className="w-9 h-9 rounded-full text-white text-xs font-bold flex items-center justify-center shadow-sm"
                    style={{backgroundColor: color}}
                  >
                    {(player.trim() || `${idx + 1}`).slice(0, 1)}
                  </span>
                  <span className="mt-0.5 text-[10px] font-semibold text-slate-700 dark:text-slate-200 max-w-[60px] truncate bg-white/90 dark:bg-[#161B28]/90 px-1 rounded">
                    {player.trim() || `نفر ${formatFaNumber(idx + 1)}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Rounds & Timer & Options */}
      <section className="rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">تعداد راندها</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">تعداد چرخش کامل دور میز</p>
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
              <span className="w-9 text-center font-bold tabular-nums text-slate-900 dark:text-white">
                {formatFaNumber(rounds)}
              </span>
              <button
                type="button"
                onClick={() => setRounds((r) => Math.min(8, r + 1))}
                className="w-10 h-10 rounded-lg bg-white dark:bg-[#2A334B] flex items-center justify-center text-slate-800 dark:text-white cursor-pointer"
                aria-label="افزودن راند"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-900 dark:text-white">زمان هر دور</span>
              <span className="font-bold tabular-nums text-[#E8590C]">
                {formatFaNumber(subMode === 'bomb_rush' ? 60 : turnDurationSec)} ثانیه
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[60, 90, 120, 150].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  disabled={subMode === 'bomb_rush'}
                  onClick={() => setTurnDurationSec(sec)}
                  className={`min-h-[42px] rounded-xl text-xs font-semibold tabular-nums cursor-pointer disabled:opacity-45 ${
                    (subMode === 'bomb_rush' ? 60 : turnDurationSec) === sec
                      ? 'bg-[#E8590C] text-white'
                      : 'bg-slate-100 dark:bg-[#1F2638] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {formatFaNumber(sec)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setShowForbiddenWords((v) => !v)}
            className={`p-3.5 rounded-xl border text-right cursor-pointer ${
              showForbiddenWords
                ? 'border-[#E8590C] bg-orange-50/70 dark:bg-orange-950/25'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                نمایش کلمات ممنوعه (تابو)
              </span>
              <span className={`text-xs font-bold ${showForbiddenWords ? 'text-[#E8590C]' : 'text-slate-400'}`}>
                {showForbiddenWords ? 'فعال' : 'خاموش'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              کلماتی که گوینده نباید به زبان بیاورد روی کارت نشان داده می‌شوند
            </p>
          </button>

          <button
            type="button"
            onClick={() => setAvoidRepeats((v) => !v)}
            className={`p-3.5 rounded-xl border text-right cursor-pointer ${
              avoidRepeats
                ? 'border-[#E8590C] bg-orange-50/70 dark:bg-orange-950/25'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">عدم تکرار کلمات</span>
              <span className={`text-xs font-bold ${avoidRepeats ? 'text-[#E8590C]' : 'text-slate-400'}`}>
                {avoidRepeats ? 'فعال' : 'خاموش'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              حذف هوشمند کلمات بازی‌شده در طول مهمانی
            </p>
          </button>
        </div>
      </section>

      {/* Categories */}
      <section className="rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            موضوعات کلمات ({formatFaNumber(selectedCategories.length)} دسته)
          </h2>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setSelectedCategories(CATEGORIES.map((c) => c.id))}
              className="text-[#E8590C] hover:underline px-2 py-1 cursor-pointer"
            >
              همه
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
                className={`flex items-center gap-2.5 p-3 rounded-xl border text-right transition-colors cursor-pointer min-h-[56px] ${
                  active
                    ? 'border-[#E8590C] bg-orange-50/60 dark:bg-orange-950/20'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-[#1C2334]'
                }`}
              >
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-white"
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
                {active && <Check className="w-4 h-4 text-[#E8590C] shrink-0" />}
              </button>
            );
          })}
        </div>

        {errorMsg && (
          <p className="text-sm font-medium text-[#E03131] dark:text-[#FF6B6B]">{errorMsg}</p>
        )}
      </section>

      <div className="sticky bottom-18 md:bottom-4 z-20">
        <button
          type="button"
          onClick={handleStart}
          className="w-full min-h-[54px] rounded-2xl bg-[#E8590C] text-white font-bold text-base shadow-lg hover:bg-[#D9480F] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>شروع بازی دُور ({formatFaNumber(players.length)} نفر)</span>
        </button>
      </div>
    </div>
  );
}
