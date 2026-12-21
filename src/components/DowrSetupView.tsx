import {
  Check,
  Clock,
  Lock,
  Minus,
  Play,
  Plus,
  Shuffle,
  Timer,
  Users,
  Zap,
} from 'lucide-react';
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

const VALID_PLAYER_COUNTS = [4, 6, 8, 10] as const;

export function DowrSetupView({
  defaultSound,
  defaultVibrate,
  defaultAvoidRepeats,
  onStartGame,
}: DowrSetupViewProps) {
  const counts = useMemo(() => getCategoryCounts(), []);

  const [subMode, setSubMode] = useState<DowrSubMode>('classic_teams');
  const [playerCount, setPlayerCount] = useState<(typeof VALID_PLAYER_COUNTS)[number]>(6);
  const [players, setPlayers] = useState<string[]>(DEFAULT_PLAYER_NAMES.slice(0, 10));
  const [rounds, setRounds] = useState(3);
  const [turnDurationSec, setTurnDurationSec] = useState(60);
  const [timePenaltySec, setTimePenaltySec] = useState(10); // seconds added on foul/skip in classic Dowr
  const [showForbiddenWords, setShowForbiddenWords] = useState(true);
  const [avoidRepeats, setAvoidRepeats] = useState(defaultAvoidRepeats);
  const [selectedCategories, setSelectedCategories] = useState<CategoryId[]>(
    CATEGORIES.filter((c) => c.id !== 'verbs').map((c) => c.id)
  );
  const [errorMsg, setErrorMsg] = useState('');

  const activePlayers = players.slice(0, playerCount);

  const handleSetPlayerCount = (count: (typeof VALID_PLAYER_COUNTS)[number]) => {
    setPlayerCount(count);
    setPlayers((prev) => {
      const copy = [...prev];
      while (copy.length < 10) {
        copy.push(DEFAULT_PLAYER_NAMES[copy.length] ?? `بازیکن ${formatFaNumber(copy.length + 1)}`);
      }
      return copy;
    });
  };

  const shuffleActivePlayers = () => {
    setPlayers((prev) => {
      const head = prev.slice(0, playerCount);
      for (let i = head.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [head[i], head[j]] = [head[j], head[i]];
      }
      return [...head, ...prev.slice(playerCount)];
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

  // Strictly pair players into 2-person teams (4->2, 6->3, 8->4, 10->5)
  const teamPairs = useMemo(() => {
    const clean = activePlayers.map((p, i) => p.trim() || `بازیکن ${formatFaNumber(i + 1)}`);
    const pairs: string[][] = [];
    const half = clean.length / 2;
    // Opposite-seat pairing around the table (classic Dowr seating)
    for (let i = 0; i < half; i++) {
      pairs.push([clean[i], clean[i + half]]);
    }
    return pairs;
  }, [activePlayers]);

  const handleStart = () => {
    if (selectedCategories.length === 0) {
      setErrorMsg('حداقل یک دسته‌بندی برای شروع بازی دُور انتخاب کنید.');
      return;
    }

    const builtTeams: Team[] = teamPairs.map((members, idx) => ({
      id: `d_team_${idx}_${Date.now()}`,
      name: members.join(' و '),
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
      turnDurationSec: subMode === 'dowr_plus' ? turnDurationSec : 120,
      selectedCategories,
      difficulties: [1, 2, 3],
      speedRound: subMode === 'dowr_plus',
      // In classic_teams, foulPenalty stores seconds penalty (5, 10, 15). In dowr_plus, points penalty (0 or 1).
      foulPenalty: subMode === 'classic_teams' ? timePenaltySec : 1,
      maxSkipsPerTurn: subMode === 'dowr_plus' ? 99 : 3,
      threeCardChoice: false,
      showForbiddenWords,
      avoidRepeats,
      soundEnabled: defaultSound,
      vibrateEnabled: defaultVibrate,
    };

    onStartGame(config, builtTeams);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-28 md:pb-14 space-y-6">
      {/* Playful Header Banner */}
      <div className="game-card bg-gradient-to-l from-[#FF8A3D] to-[#F25F16] border-[#FFD0B2] border-b-[#B84209] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-[#FFF3B0]">
            تیم‌های دونفره (۴، ۶، ۸ یا ۱۰ نفر) · رده سنی ۸ سال به بالا
          </p>
          <h1 className="font-display text-3xl sm:text-4xl drop-shadow">
            بازی دُور و دُور پلاس
          </h1>
          <p className="text-xs sm:text-sm text-white/95 font-medium">
            صحبت کردن آزاده! فقط خودِ کلمه و ریشه‌اش رو نگو و گوشی رو سریع به نفر بعدی بده.
          </p>
        </div>
        <div className="bg-white/20 rounded-2xl px-4 py-2.5 text-center shrink-0">
          <p className="font-display text-2xl tabular-nums">{formatFaNumber(teamPairs.length)} تیم</p>
          <p className="text-[11px] font-bold text-[#FFF3B0] tabular-nums">
            {formatFaNumber(playerCount)} بازیکن (دونفره)
          </p>
        </div>
      </div>

      {/* Mode Selection: Dowr Classic vs Dowr Plus */}
      <section className="grid sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => setSubMode('classic_teams')}
          className={`game-card p-5 text-right transition-all cursor-pointer flex flex-col gap-2.5 ${
            subMode === 'classic_teams'
              ? 'bg-[#FFF5EE] dark:bg-[#3A2218] border-[#F25F16] border-b-[#B84209]'
              : 'bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#BDD4F2] dark:border-b-[#1E2B4A]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-display text-2xl text-[#D94F0D] dark:text-[#FF9D66]">
              <Timer className="w-6 h-6" />
              دُور کلاسیک
            </span>
            {subMode === 'classic_teams' && (
              <span className="w-7 h-7 rounded-full bg-[#F25F16] text-white flex items-center justify-center">
                <Check className="w-4 h-4" strokeWidth={3} />
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#425573] dark:text-slate-300 leading-relaxed font-medium">
            کرنومتر از صفر می‌شمارد! هر تیم کلمه خودش را توضیح می‌دهد و پس از حدس درست سریع دکمه تأیید را می‌زند و گوشی را پاس می‌دهد. در پایان راندها، <strong>تیمی که کمترین زمان کل را مصرف کرده برنده است!</strong>
          </p>
        </button>

        <button
          type="button"
          onClick={() => setSubMode('dowr_plus')}
          className={`game-card p-5 text-right transition-all cursor-pointer flex flex-col gap-2.5 ${
            subMode === 'dowr_plus'
              ? 'bg-[#F3EEFF] dark:bg-[#271F4B] border-[#6D4EF2] border-b-[#4B30BA]'
              : 'bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#BDD4F2] dark:border-b-[#1E2B4A]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-display text-2xl text-[#5D3CE0] dark:text-[#A894FF]">
              <Zap className="w-6 h-6" />
              دُور پلاس
            </span>
            {subMode === 'dowr_plus' && (
              <span className="w-7 h-7 rounded-full bg-[#6D4EF2] text-white flex items-center justify-center">
                <Check className="w-4 h-4" strokeWidth={3} />
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#425573] dark:text-slate-300 leading-relaxed font-medium">
            کل زمان یک‌دقیقه‌ای (یا ۹۰/۱۲۰ ثانیه) به <strong>یک تیم</strong> اختصاص دارد! تا وقتی تایمر تمام نشده پشت‌سرهم کلمه توضیح بدهید؛ هر چه کلمه بیشتری برسانید، <strong>امتیاز بالاتری می‌گیرید!</strong>
          </p>
        </button>
      </section>

      {/* Player Count Selector (Strictly 4, 6, 8, or 10) + Names + Circular Seating */}
      <section className="grid lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#98B9E6] dark:border-b-[#1D2B48] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl text-[#162238] dark:text-white inline-flex items-center gap-2">
              <Users className="w-6 h-6 text-[#F25F16]" />
              <span>تعداد بازیکنان</span>
            </h2>
            <button
              type="button"
              onClick={shuffleActivePlayers}
              className="game-btn game-btn-yellow inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer min-h-[40px]"
            >
              <Shuffle className="w-4 h-4" />
              <span>قرعه‌کشی یارها</span>
            </button>
          </div>

          {/* 4 / 6 / 8 / 10 Big Buttons */}
          <div className="grid grid-cols-4 gap-2.5">
            {VALID_PLAYER_COUNTS.map((count) => {
              const active = playerCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => handleSetPlayerCount(count)}
                  className={`game-btn min-h-[54px] rounded-2xl flex flex-col items-center justify-center cursor-pointer ${
                    active ? 'game-btn-orange' : 'game-btn-slate'
                  }`}
                >
                  <span className="font-display text-2xl leading-none tabular-nums">
                    {formatFaNumber(count)}
                  </span>
                  <span className="text-[10px] font-bold opacity-90 mt-0.5 tabular-nums">
                    {formatFaNumber(count / 2)} تیم
                  </span>
                </button>
              );
            })}
          </div>

          {/* Teams List (opposite seats paired together) */}
          <div className="grid sm:grid-cols-2 gap-3">
            {teamPairs.map((pair, teamIdx) => {
              const color = TEAM_COLORS[teamIdx % TEAM_COLORS.length];
              const seatA = teamIdx;
              const seatB = teamIdx + playerCount / 2;
              return (
                <div
                  key={teamIdx}
                  className="rounded-2xl border-2 p-3 space-y-2 bg-[#F7FAFF] dark:bg-[#141D33]"
                  style={{borderColor: `${color}55`}}
                >
                  <div className="flex items-center gap-2 text-xs font-extrabold" style={{color}}>
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{backgroundColor: color}}
                    />
                    <span>تیم {formatFaNumber(teamIdx + 1)} (روبه‌روی هم)</span>
                  </div>
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={players[seatA] ?? ''}
                      onChange={(e) => updatePlayer(seatA, e.target.value)}
                      maxLength={16}
                      placeholder={`بازیکن ${formatFaNumber(seatA + 1)}`}
                      className="w-full min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1D2845] px-3 text-sm font-bold text-[#162238] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F25F16]"
                    />
                    <input
                      type="text"
                      value={players[seatB] ?? ''}
                      onChange={(e) => updatePlayer(seatB, e.target.value)}
                      maxLength={16}
                      placeholder={`بازیکن ${formatFaNumber(seatB + 1)}`}
                      className="w-full min-h-[38px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1D2845] px-3 text-sm font-bold text-[#162238] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#F25F16]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Circular Seating Ring */}
        <div className="lg:col-span-5 game-card bg-white dark:bg-[#19233D] border-[#FFD3B8] dark:border-[#5D3729] border-b-[#F25F16] p-5 sm:p-6 flex flex-col items-center justify-between gap-4">
          <div className="text-center space-y-1">
            <h3 className="font-display text-2xl text-[#162238] dark:text-white">
              چیدمان دور میز
            </h3>
            <p className="text-xs text-[#4E6180] dark:text-slate-300 font-medium">
              هم‌تیمی‌ها هم‌رنگ هستند و روبه‌روی هم می‌نشینند!
            </p>
          </div>

          <div className="relative w-64 h-64 flex items-center justify-center my-2">
            <div className="w-36 h-36 rounded-full border-4 border-dashed border-[#FFBC94] dark:border-[#8C4B2A] bg-[#FFF4EB] dark:bg-[#2F1E16] flex flex-col items-center justify-center text-center p-3">
              <span className="font-display text-2xl text-[#F25F16]">میز دُور</span>
              <span className="text-xs font-bold text-[#7A4A30] dark:text-orange-200 tabular-nums mt-0.5">
                {formatFaNumber(teamPairs.length)} تیم دونفره
              </span>
            </div>

            {activePlayers.map((player, idx) => {
              const angle = (idx / playerCount) * Math.PI * 2 - Math.PI / 2;
              const radius = 104;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              const teamIdx = idx % (playerCount / 2);
              const color = TEAM_COLORS[teamIdx % TEAM_COLORS.length];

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
                    className="w-10 h-10 rounded-full text-white text-sm font-extrabold flex items-center justify-center shadow-[0_3px_0_rgba(0,0,0,0.2)] border-2 border-white dark:border-[#19233D]"
                    style={{backgroundColor: color}}
                  >
                    {(player.trim() || `${idx + 1}`).slice(0, 1)}
                  </span>
                  <span className="mt-0.5 text-[10.5px] font-bold text-[#162238] dark:text-slate-100 max-w-[64px] truncate bg-white/95 dark:bg-[#19233D]/95 px-1.5 rounded-md">
                    {player.trim() || `نفر ${formatFaNumber(idx + 1)}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Rounds, Timer & Penalty Settings */}
      <section className="game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#98B9E6] dark:border-b-[#1D2B48] p-5 sm:p-6 space-y-5">
        <div className="grid md:grid-cols-2 gap-6 items-center">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-display text-xl text-[#162238] dark:text-white">تعداد راندها</p>
              <p className="text-xs text-[#4E6180] dark:text-slate-400">
                در حالت استاندارد ۳ راند چرخش کامل
              </p>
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
              <span className="w-10 text-center font-display text-2xl tabular-nums text-[#162238] dark:text-white">
                {formatFaNumber(rounds)}
              </span>
              <button
                type="button"
                onClick={() => setRounds((r) => Math.min(8, r + 1))}
                className="game-btn game-btn-slate w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer"
                aria-label="افزودن راند"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {subMode === 'dowr_plus' ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-display text-xl text-[#162238] dark:text-white inline-flex items-center gap-1.5">
                  <Clock className="w-5 h-5 text-[#6D4EF2]" />
                  زمان هر تیم (دُور پلاس)
                </span>
                <span className="font-extrabold tabular-nums text-[#6D4EF2]">
                  {formatFaNumber(turnDurationSec)} ثانیه
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {[60, 90, 120].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setTurnDurationSec(sec)}
                    className={`game-btn min-h-[46px] rounded-xl text-sm font-extrabold tabular-nums cursor-pointer ${
                      turnDurationSec === sec ? 'game-btn-violet' : 'game-btn-slate'
                    }`}
                  >
                    {formatFaNumber(sec)} ثانیه
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-display text-xl text-[#162238] dark:text-white inline-flex items-center gap-1.5">
                  <Timer className="w-5 h-5 text-[#F25F16]" />
                  جریمه زمانی خطا یا رد کردن
                </span>
                <span className="font-extrabold tabular-nums text-[#F25F16]">
                  +{formatFaNumber(timePenaltySec)} ثانیه
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {[5, 10, 15].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setTimePenaltySec(sec)}
                    className={`game-btn min-h-[46px] rounded-xl text-sm font-extrabold tabular-nums cursor-pointer ${
                      timePenaltySec === sec ? 'game-btn-orange' : 'game-btn-slate'
                    }`}
                  >
                    +{formatFaNumber(sec)} ثانیه
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-3 pt-4 border-t-2 border-[#EDF5FF] dark:border-[#243252]">
          <button
            type="button"
            onClick={() => setShowForbiddenWords((v) => !v)}
            className={`game-btn p-4 rounded-2xl border-2 text-right cursor-pointer ${
              showForbiddenWords
                ? 'border-[#F25F16] bg-[#FFF4EB] dark:bg-[#3A2218]'
                : 'border-[#D5E6FA] dark:border-[#2C3E66] bg-[#F7FAFF] dark:bg-[#141D33]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-[#162238] dark:text-white">
                نمایش کلمات ممنوعه (تابو)
              </span>
              <span
                className={`text-xs font-extrabold ${
                  showForbiddenWords ? 'text-[#F25F16]' : 'text-slate-400'
                }`}
              >
                {showForbiddenWords ? 'فعال' : 'خاموش'}
              </span>
            </div>
            <p className="text-xs text-[#4E6180] dark:text-slate-400 mt-1">
              کلماتی که گوینده نباید بگوید روی کارت نمایش داده می‌شوند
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
              جلوگیری از نمایش دوباره کلمات بازی‌شده در دورهمی
            </p>
          </button>
        </div>
      </section>

      {/* Locked Categories Selector */}
      <section className="game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#98B9E6] dark:border-b-[#1D2B48] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="font-display text-2xl text-[#162238] dark:text-white">
              موضوعات بازی ({formatFaNumber(selectedCategories.length)} دسته)
            </h2>
            <p className="text-[11px] font-semibold text-[#5C7194] dark:text-slate-400 inline-flex items-center gap-1">
              <Lock className="w-3.5 h-3.5" />
              کلمات داخل هر دسته تا لحظه شروع بازی مخفی می‌مانند
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => setSelectedCategories(CATEGORIES.map((c) => c.id))}
              className="text-[#F25F16] hover:underline px-2 py-1 cursor-pointer"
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
                    ? 'border-[#F25F16] bg-[#FFF4EB] dark:bg-[#3A2218]'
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
                {active && <Check className="w-4 h-4 text-[#F25F16] shrink-0" strokeWidth={3} />}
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
          className={`game-btn w-full min-h-[58px] rounded-2xl font-display text-2xl flex items-center justify-center gap-2.5 cursor-pointer ${
            subMode === 'dowr_plus' ? 'game-btn-violet' : 'game-btn-orange'
          }`}
        >
          <Play className="w-6 h-6 fill-current" />
          <span>
            {subMode === 'dowr_plus'
              ? `شروع دُور پلاس (${formatFaNumber(teamPairs.length)} تیم دونفره)`
              : `شروع دُور کلاسیک (${formatFaNumber(teamPairs.length)} تیم دونفره)`}
          </span>
        </button>
      </div>
    </div>
  );
}
