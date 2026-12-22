import {Check, Lock, Minus, Music, Play, Plus, Theater, Trash2, Users} from 'lucide-react';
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

interface DraftTeam {
  id: string;
  name: string;
  color: string;
  size: number;
}

const PRESETS: Array<{label: string; teams: number; size: number}> = [
  {label: '۲ به ۲', teams: 2, size: 2},
  {label: '۳ به ۳', teams: 2, size: 3},
  {label: '۴ به ۴', teams: 2, size: 4},
  {label: '۵ به ۵', teams: 2, size: 5},
  {label: '۳ تیم', teams: 3, size: 2},
  {label: '۴ تیم', teams: 4, size: 2},
];

export function PantomimeSetupView({
  defaultSound,
  defaultVibrate,
  defaultAvoidRepeats,
  onStartGame,
}: PantomimeSetupViewProps) {
  const counts = useMemo(() => getCategoryCounts(), []);

  const [teams, setTeams] = useState<DraftTeam[]>([
    {id: 't1', name: DEFAULT_TEAM_NAMES[0], color: TEAM_COLORS[0], size: 2},
    {id: 't2', name: DEFAULT_TEAM_NAMES[1], color: TEAM_COLORS[1], size: 2},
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
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [avoidRepeats, setAvoidRepeats] = useState(defaultAvoidRepeats);
  const [errorMsg, setErrorMsg] = useState('');

  const applyPreset = (teamCount: number, size: number) => {
    setTeams(
      Array.from({length: teamCount}).map((_, i) => ({
        id: `t_${Date.now()}_${i}`,
        name: DEFAULT_TEAM_NAMES[i] ?? `تیم ${formatFaNumber(i + 1)}`,
        color: TEAM_COLORS[i % TEAM_COLORS.length],
        size,
      }))
    );
  };

  const addTeam = () => {
    if (teams.length >= 5) return;
    const idx = teams.length;
    setTeams((prev) => [
      ...prev,
      {
        id: `t_${Date.now()}_${idx}`,
        name: DEFAULT_TEAM_NAMES[idx] ?? `تیم ${formatFaNumber(idx + 1)}`,
        color: TEAM_COLORS[idx % TEAM_COLORS.length],
        size: 2,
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

  const stepTeamSize = (id: string, delta: number) => {
    setTeams((prev) =>
      prev.map((t) => (t.id === id ? {...t, size: Math.max(1, Math.min(10, t.size + delta))} : t))
    );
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
      members: Array.from({length: t.size}).map((_, mIdx) => `نفر ${formatFaNumber(mIdx + 1)}`),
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
      musicEnabled,
      vibrateEnabled: defaultVibrate,
    };

    onStartGame(config, builtTeams);
  };

  const totalPlayers = teams.reduce((sum, t) => sum + t.size, 0);
  const selectedWordsTotal = selectedCategories.reduce((sum, id) => sum + (counts[id] || 0), 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-28 md:pb-14 space-y-6">
      {/* Header Banner */}
      <section className="stage-panel-violet p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-extrabold text-[#FFE899] inline-flex items-center gap-1.5">
            <Theater className="w-4 h-4" />
            <span>ادابازی · تیم‌های دلخواه ۲ به ۲، ۵ به ۵، سه‌تیمه و بیشتر!</span>
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-white drop-shadow">
            تنظیمات پانتومیم
          </h1>
        </div>
        <div className="rounded-2xl bg-[#1D0B4A]/80 border-2 border-purple-300/60 px-4 py-2.5 text-center shrink-0">
          <p className="font-display text-2xl text-[#FFE047] tabular-nums">
            {formatFaNumber(teams.length)} تیم ({formatFaNumber(totalPlayers)} نفر)
          </p>
          <p className="text-[11px] font-bold text-purple-100 tabular-nums">
            {formatFaNumber(selectedWordsTotal)} کلمه قفل‌شده
          </p>
        </div>
      </section>

      {/* Flexible Teams & Quick Presets */}
      <section className="stage-panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl text-[#FFE899] inline-flex items-center gap-2">
            <Users className="w-6 h-6 text-[#C084FC]" />
            <span>تیم‌های مسابقه ({formatFaNumber(teams.length)} از ۵)</span>
          </h2>
          <button
            type="button"
            onClick={addTeam}
            disabled={teams.length >= 5}
            className="game-btn game-btn-gold inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold disabled:opacity-45 cursor-pointer whitespace-nowrap min-h-[42px]"
          >
            <Plus className="w-4 h-4" />
            <span>افزودن تیم</span>
          </button>
        </div>

        {/* Preset pills: 2v2, 3v3, 4v4, 5v5, 3 teams, 4 teams */}
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p.teams, p.size)}
              className="game-btn game-btn-glass px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {teams.map((team, idx) => (
            <div
              key={team.id}
              className="rounded-2xl border-2 bg-[#160B3A]/90 p-3 space-y-2.5"
              style={{borderColor: `${team.color}AA`}}
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-4 h-4 rounded-full shrink-0 border border-white"
                  style={{backgroundColor: team.color}}
                />
                <input
                  type="text"
                  value={team.name}
                  onChange={(e) => updateTeamName(team.id, e.target.value)}
                  placeholder={`تیم ${formatFaNumber(idx + 1)}`}
                  maxLength={22}
                  className="flex-1 min-w-0 bg-transparent text-sm font-extrabold text-white focus:outline-none py-1"
                />
                {teams.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeTeam(team.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-300 hover:bg-rose-950/60 cursor-pointer"
                    aria-label="حذف تیم"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-purple-200">
                <span>تعداد اعضای تیم:</span>
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepTeamSize(team.id, -1)}
                    className="w-7 h-7 rounded-lg bg-purple-800/80 text-white flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="tabular-nums text-sm font-extrabold text-[#FFE047] min-w-[20px] text-center">
                    {formatFaNumber(team.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepTeamSize(team.id, 1)}
                    className="w-7 h-7 rounded-lg bg-purple-800/80 text-white flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rules, Timer, Music */}
      <section className="stage-panel p-5 sm:p-6 space-y-5">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-extrabold text-white">تعداد دور (راند)</p>
              <p className="text-xs text-purple-200/80">نوبت اجرای هر تیم</p>
            </div>
            <div className="inline-flex items-center gap-2.5 bg-[#160B3A] p-1.5 rounded-2xl border border-purple-500/40">
              <button
                type="button"
                onClick={() => setRounds((r) => Math.max(1, r - 1))}
                className="game-btn game-btn-glass w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-9 text-center font-display text-2xl tabular-nums text-[#FFE047]">
                {formatFaNumber(rounds)}
              </span>
              <button
                type="button"
                onClick={() => setRounds((r) => Math.min(10, r + 1))}
                className="game-btn game-btn-glass w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-extrabold text-white">زمان هر نوبت</span>
              <span className="font-extrabold tabular-nums text-[#FFE047]">
                {formatFaNumber(turnDurationSec)} ثانیه
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[45, 60, 90, 120, 180].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setTurnDurationSec(sec)}
                  className={`game-btn min-h-[42px] rounded-xl text-xs font-extrabold tabular-nums cursor-pointer ${
                    turnDurationSec === sec ? 'game-btn-gold' : 'game-btn-glass'
                  }`}
                >
                  {formatFaNumber(sec)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-extrabold text-white">سطح دشواری</p>
            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 3] as Difficulty[]).map((d) => {
                const active = difficulties.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDifficulty(d)}
                    className={`game-btn min-h-[44px] rounded-xl text-xs font-extrabold cursor-pointer ${
                      active ? 'game-btn-blue' : 'game-btn-glass'
                    }`}
                  >
                    {DIFFICULTY_LABELS[d]} ({formatFaNumber(d * 2)})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-xs font-extrabold text-purple-200 block">جریمه خطا</span>
              <select
                value={foulPenalty}
                onChange={(e) => setFoulPenalty(Number(e.target.value))}
                className="w-full min-h-[44px] rounded-xl border-2 border-purple-400/40 bg-[#160B3A] text-white text-sm font-bold px-3"
              >
                <option value={0}>بدون کسر</option>
                <option value={1}>-۱ امتیاز</option>
                <option value={2}>-۲ امتیاز</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-xs font-extrabold text-purple-200 block">تعویض مجاز</span>
              <select
                value={maxSkipsPerTurn}
                onChange={(e) => setMaxSkipsPerTurn(Number(e.target.value))}
                className="w-full min-h-[44px] rounded-xl border-2 border-purple-400/40 bg-[#160B3A] text-white text-sm font-bold px-3"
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

        <div className="grid sm:grid-cols-4 gap-2.5 pt-3 border-t border-purple-500/35">
          {[
            {active: speedRound, onClick: () => setSpeedRound((v) => !v), label: 'دور سرعت', color: 'border-[#C084FC] bg-purple-800/50'},
            {active: threeCardChoice && !speedRound, onClick: () => !speedRound && setThreeCardChoice((v) => !v), label: 'انتخاب ۳ کارت', color: 'border-[#5BC0FF] bg-sky-900/50'},
            {active: musicEnabled, onClick: () => setMusicEnabled((v) => !v), label: 'آهنگ هیجانی', color: 'border-[#4CF59F] bg-emerald-900/50', icon: true},
            {active: avoidRepeats, onClick: () => setAvoidRepeats((v) => !v), label: 'عدم تکرار', color: 'border-[#FFE047] bg-amber-900/50'},
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`game-btn p-3 rounded-2xl border-2 text-center text-xs font-extrabold cursor-pointer ${
                item.active ? item.color : 'border-purple-500/30 bg-[#160B3A]'
              }`}
            >
              <span className="inline-flex items-center gap-1 justify-center">
                {item.icon && <Music className="w-3.5 h-3.5" />}
                {item.label}
              </span>
              <span className="block text-[10px] mt-0.5 text-purple-100/80">
                {item.active ? 'روشن' : 'خاموش'}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Locked Categories */}
      <section className="stage-panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl text-[#FFE899]">دسته‌بندی‌ها</h2>
            <p className="text-[11px] font-bold text-purple-200/80 inline-flex items-center gap-1">
              <Lock className="w-3.5 h-3.5" />
              کلمات اصلی قفل هستند
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => setSelectedCategories(CATEGORIES.map((c) => c.id))}
              className="text-[#FFE047] hover:underline cursor-pointer"
            >
              انتخاب همه
            </button>
            <span className="text-purple-400/50">|</span>
            <button
              type="button"
              onClick={() => setSelectedCategories([])}
              className="text-purple-200 hover:underline cursor-pointer"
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
                className={`flex items-center gap-2.5 p-3 rounded-2xl border-2 text-right cursor-pointer min-h-[56px] ${
                  active
                    ? 'bg-gradient-to-l from-purple-800/90 to-fuchsia-900/80 border-[#C084FC]'
                    : 'bg-[#160B3A]/75 border-purple-500/30 opacity-75'
                }`}
              >
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white"
                  style={{backgroundColor: active ? cat.accent : '#475569'}}
                >
                  <CategoryIcon id={cat.id} className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-extrabold text-white truncate">
                    {cat.shortTitle}
                  </p>
                  <p className="text-[11px] font-bold text-purple-200/80 tabular-nums">
                    {formatFaNumber(counts[cat.id] || 0)} کلمه
                  </p>
                </div>
                {active && <Check className="w-4 h-4 text-[#4CF59F] shrink-0" strokeWidth={3} />}
              </button>
            );
          })}
        </div>
        {errorMsg && <p className="text-sm font-extrabold text-rose-300">{errorMsg}</p>}
      </section>

      <div className="sticky bottom-20 md:bottom-4 z-20">
        <button
          type="button"
          onClick={handleStart}
          className="game-btn game-btn-green w-full min-h-[60px] rounded-2xl font-display text-3xl flex items-center justify-center gap-3 cursor-pointer"
        >
          <Play className="w-7 h-7 fill-current" />
          <span>شروع مسابقه پانتومیم</span>
        </button>
      </div>
    </div>
  );
}
