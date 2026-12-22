import {
  ArrowLeft,
  ArrowRight,
  Check,
  Lock,
  Minus,
  Music,
  Play,
  Plus,
  Theater,
  Trash2,
  Users,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {CATEGORIES, DEFAULT_TEAM_NAMES, DIFFICULTY_LABELS, TEAM_COLORS} from '../data/categories';
import {formatFaNumber, getCategoryCounts} from '../data/wordBank';
import type {CategoryId, Difficulty, GameConfig, Team} from '../types';
import {GlossyCategoryBadge} from './CategoryIcon';

interface PantomimeSetupViewProps {
  defaultSound: boolean;
  defaultVibrate: boolean;
  defaultAvoidRepeats: boolean;
  onStartGame: (config: GameConfig, teams: Team[]) => void;
  onBack: () => void;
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
  onBack,
}: PantomimeSetupViewProps) {
  const counts = useMemo(() => getCategoryCounts(), []);

  const [step, setStep] = useState<'teams' | 'config'>('teams');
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

  // === STEP 2 OF 3: FLEXIBLE TEAMS ===
  if (step === 'teams') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-28 md:pb-14 space-y-5">
        <section className="stage-panel-violet p-4 sm:p-5 text-center space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-white/15 border border-white/30 text-[11px] font-extrabold text-[#FFE899]">
            <span>مرحله ۲ از ۳</span>
            <span>·</span>
            <span>تیم‌های پانتومیم</span>
          </div>
          <h1 className="font-display text-3xl text-white inline-flex items-center justify-center gap-2">
            <Theater className="w-7 h-7 text-[#FFE047]" />
            <span>ساخت تیم‌های ادابازی</span>
          </h1>
          <p className="text-xs font-bold text-purple-100/90 tabular-nums">
            {formatFaNumber(teams.length)} تیم · مجموع {formatFaNumber(totalPlayers)} بازیکن
          </p>
        </section>

        <section className="stage-panel p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl text-[#FFE899] inline-flex items-center gap-2">
              <Users className="w-6 h-6 text-[#C084FC]" />
              <span>چیدمان سریع و تیم‌ها</span>
            </h2>
            <button
              type="button"
              onClick={addTeam}
              disabled={teams.length >= 5}
              className="game-btn game-btn-gold inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold disabled:opacity-45 cursor-pointer min-h-[42px]"
            >
              <Plus className="w-4 h-4" />
              <span>افزودن تیم</span>
            </button>
          </div>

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

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onBack}
            className="game-btn game-btn-blue min-h-[56px] rounded-2xl px-3 flex items-center gap-2 cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-white/25 border border-white/60 flex items-center justify-center shrink-0">
              <ArrowRight className="w-5 h-5" strokeWidth={2.8} />
            </span>
            <span className="font-display text-2xl flex-1 text-center pl-4">قبلی</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStep('config');
              window.scrollTo({top: 0, behavior: 'smooth'});
            }}
            className="game-btn game-btn-green min-h-[56px] rounded-2xl px-3 flex items-center gap-2 cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-white/25 border border-white/60 flex items-center justify-center shrink-0">
              <ArrowLeft className="w-5 h-5" strokeWidth={2.8} />
            </span>
            <span className="font-display text-2xl flex-1 text-center pl-4">تأیید</span>
          </button>
        </div>
      </div>
    );
  }

  // === STEP 3 OF 3: RULES & 3-COL GLOSSY ICON CATEGORIES ===
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-28 md:pb-14 space-y-5">
      <section className="stage-panel-violet p-4 sm:p-5 text-center space-y-1">
        <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-white/15 border border-white/30 text-[11px] font-extrabold text-[#FFE899]">
          <span>مرحله ۳ از ۳</span>
          <span>·</span>
          <span>قوانین و دسته‌بندی‌ها</span>
        </div>
        <h1 className="font-display text-3xl text-white drop-shadow">تنظیمات نهایی پانتومیم</h1>
      </section>

      <section className="stage-panel p-5 space-y-5">
        <div className="grid md:grid-cols-2 gap-5">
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

      {/* 3-Column Glossy Icon Category Grid */}
      <section className="stage-panel p-5 space-y-4">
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

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategories.includes(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCategory(cat.id)}
                className={`relative flex flex-col items-center text-center gap-1.5 p-2.5 rounded-2xl border-2 cursor-pointer transition-all ${
                  active
                    ? 'bg-gradient-to-b from-[#351B78]/95 to-[#1B0D45]/95 border-[#C084FC] shadow-[0_0_12px_rgba(192,132,252,0.32)]'
                    : 'bg-[#160B3A]/75 border-purple-500/30 opacity-75'
                }`}
              >
                {active && (
                  <span className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-[#10C469] text-white flex items-center justify-center border border-white shadow">
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </span>
                )}
                <GlossyCategoryBadge id={cat.id} size="md" active={active} />
                <span className="text-[11px] font-extrabold text-white truncate w-full">
                  {cat.shortTitle}
                </span>
                <span className="text-[9.5px] font-bold text-purple-200/80 tabular-nums">
                  {formatFaNumber(counts[cat.id] || 0)} کلمه
                </span>
              </button>
            );
          })}
        </div>
        {errorMsg && <p className="text-sm font-extrabold text-rose-300">{errorMsg}</p>}
      </section>

      <div className="sticky bottom-20 md:bottom-4 z-20 grid grid-cols-12 gap-2.5">
        <button
          type="button"
          onClick={() => {
            setStep('teams');
            window.scrollTo({top: 0, behavior: 'smooth'});
          }}
          className="col-span-4 sm:col-span-3 game-btn game-btn-blue min-h-[58px] rounded-2xl px-2 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ArrowRight className="w-5 h-5" strokeWidth={2.8} />
          <span className="font-display text-xl">قبلی</span>
        </button>

        <button
          type="button"
          onClick={handleStart}
          className="col-span-8 sm:col-span-9 game-btn game-btn-gold min-h-[58px] rounded-2xl px-3 flex items-center gap-2.5 cursor-pointer"
        >
          <span className="w-10 h-10 rounded-full bg-white/30 border-2 border-white/70 flex items-center justify-center shrink-0">
            <Play className="w-5 h-5 fill-current" />
          </span>
          <span className="font-display text-2xl flex-1 text-center pl-4">
            شروع پانتومیم
          </span>
        </button>
      </div>
    </div>
  );
}
