import {
  ArrowLeft,
  ArrowRight,
  Check,
  Lock,
  Minus,
  Music,
  Play,
  Plus,
  Shuffle,
  Timer,
  Users,
  Zap,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {CATEGORIES, DEFAULT_PLAYER_NAMES, TEAM_COLORS} from '../data/categories';
import {formatFaNumber, getCategoryCountsByTier} from '../data/wordBank';
import type {CategoryId, DowrSubMode, GameConfig, TableSkin, Team, WordLengthTier} from '../types';
import {GlossyCategoryBadge} from './CategoryIcon';
import {buildDowrTableSeats, DowrRoundTable, TABLE_SKIN_META} from './DowrRoundTable';
import {PlayerAvatar} from './PlayerAvatar';

interface DowrSetupViewProps {
  defaultSound: boolean;
  defaultVibrate: boolean;
  defaultAvoidRepeats: boolean;
  onStartGame: (config: GameConfig, teams: Team[]) => void;
  onBack: () => void;
}

const VALID_PLAYER_COUNTS = [4, 6, 8, 10] as const;

const WORD_LENGTH_TIERS: Array<{id: WordLengthTier; title: string; subtitle: string; badge: string}> = [
  {id: 'single', title: 'کم (آسان)', subtitle: 'فقط تک‌کلمه‌ای', badge: '۱ کلمه'},
  {id: 'double', title: 'متوسط', subtitle: 'ترکیب دوکلمه‌ای', badge: '۲ کلمه'},
  {id: 'multi', title: 'زیاد (سخت)', subtitle: 'چندکلمه‌ای و ضرب‌المثل', badge: '۳+ کلمه'},
];

export function DowrSetupView({
  defaultSound,
  defaultVibrate,
  defaultAvoidRepeats,
  onStartGame,
  onBack,
}: DowrSetupViewProps) {
  const [step, setStep] = useState<'teams' | 'table'>('teams');
  const [subMode, setSubMode] = useState<DowrSubMode>('classic_teams');
  const [wordLengthTier, setWordLengthTier] = useState<WordLengthTier>('single');
  const [playerCount, setPlayerCount] = useState<(typeof VALID_PLAYER_COUNTS)[number]>(6);
  const [players, setPlayers] = useState<string[]>(DEFAULT_PLAYER_NAMES.slice(0, 10));
  const [turnDurationSec, setTurnDurationSec] = useState(120); // ONLY 01:30, 02:00, 02:30
  const [endTimerPenalty, setEndTimerPenalty] = useState(5); // ONLY -2, -5, -10
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [tableSkin, setTableSkin] = useState<TableSkin>('classic_wood');
  const [showForbiddenWords, setShowForbiddenWords] = useState(true);
  const [avoidRepeats, setAvoidRepeats] = useState(defaultAvoidRepeats);
  const [selectedCategories, setSelectedCategories] = useState<CategoryId[]>(
    CATEGORIES.filter((c) => c.id !== 'verbs').map((c) => c.id)
  );
  const [errorMsg, setErrorMsg] = useState('');

  const counts = useMemo(() => getCategoryCountsByTier(wordLengthTier), [wordLengthTier]);
  const activePlayers = players.slice(0, playerCount);
  const pairCount = playerCount / 2;

  const stepPlayerCount = (delta: number) => {
    const idx = VALID_PLAYER_COUNTS.indexOf(playerCount);
    const nextIdx = Math.max(0, Math.min(VALID_PLAYER_COUNTS.length - 1, idx + delta));
    setPlayerCount(VALID_PLAYER_COUNTS[nextIdx]);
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

  const previewTeams: Team[] = useMemo(() => {
    const clean = activePlayers.map((p, i) => p.trim() || `بازیکن ${formatFaNumber(i + 1)}`);
    return Array.from({length: pairCount}).map((_, idx) => ({
      id: `d_team_${idx}`,
      name: `${clean[idx]} و ${clean[idx + pairCount]}`,
      color: TEAM_COLORS[idx % TEAM_COLORS.length],
      members: [clean[idx], clean[idx + pairCount]],
      avatarIds: [idx, idx + pairCount],
      score: 0,
      correctCount: 0,
      skipCount: 0,
      foulCount: 0,
      bombPenaltyCount: 0,
      totalTimeUsedSec: 0,
      roundsPlayed: 0,
    }));
  }, [activePlayers, pairCount]);

  const previewSeats = useMemo(() => buildDowrTableSeats(previewTeams), [previewTeams]);

  const handleStart = () => {
    if (selectedCategories.length === 0) {
      setErrorMsg('حداقل یک دسته‌بندی برای شروع میز دُور انتخاب کنید.');
      return;
    }

    const builtTeams: Team[] = previewTeams.map((t, idx) => ({
      ...t,
      id: `d_team_${idx}_${Date.now()}`,
    }));

    const config: GameConfig = {
      mode: 'dowr',
      dowrSubMode: subMode,
      rounds: subMode === 'dowr_plus' ? 3 : 1,
      turnDurationSec,
      selectedCategories,
      difficulties: [1, 2, 3],
      wordLengthTier,
      speedRound: true,
      correctPoints: 10,
      foulPenalty: 0,
      endTimerPenalty,
      maxSkipsPerTurn: 99,
      threeCardChoice: false,
      showForbiddenWords,
      avoidRepeats,
      soundEnabled: defaultSound,
      musicEnabled,
      vibrateEnabled: defaultVibrate,
      tableSkin,
    };

    onStartGame(config, builtTeams);
  };

  // === STEP 2 OF 3: TEAMS & OPPOSITE-SEAT PLAYERS ===
  if (step === 'teams') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-28 md:pb-14 space-y-5">
        <section className="stage-panel-blue p-4 sm:p-5 text-center space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-white/15 border border-white/30 text-[11px] font-extrabold text-[#FFE899]">
            <span>مرحله ۲ از ۳</span>
            <span>·</span>
            <span>تیم‌های دونفره دُور</span>
          </div>
          <h1 className="font-display text-3xl text-white drop-shadow">انتخاب بازیکنان</h1>
          <p className="text-xs font-bold text-sky-100/90">
            یارهای هم‌رنگ روبه‌روی هم می‌نشینند ({formatFaNumber(pairCount)} تیم دونفره)
          </p>
        </section>

        {/* Sub-mode switcher */}
        <section className="grid sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setSubMode('classic_teams')}
            className={`p-4 text-right cursor-pointer transition-all flex items-center gap-3 ${
              subMode === 'classic_teams' ? 'stage-panel-amber' : 'stage-panel opacity-85'
            }`}
          >
            <span className="w-11 h-11 rounded-2xl bg-white/20 border border-white/50 flex items-center justify-center shrink-0">
              <Timer className="w-6 h-6 text-[#FFF7B2]" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="font-display text-xl text-white">دُور کلاسیک (میز زنده)</p>
              <p className="text-[11px] font-bold text-amber-100/90">تایمر یکسره با آهنگ خطری و پاس خودکار</p>
            </div>
            {subMode === 'classic_teams' && (
              <span className="w-7 h-7 rounded-full bg-[#10C469] text-white flex items-center justify-center border border-white shrink-0">
                <Check className="w-4 h-4" strokeWidth={3} />
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSubMode('dowr_plus')}
            className={`p-4 text-right cursor-pointer transition-all flex items-center gap-3 ${
              subMode === 'dowr_plus' ? 'stage-panel-violet' : 'stage-panel opacity-85'
            }`}
          >
            <span className="w-11 h-11 rounded-2xl bg-white/20 border border-white/50 flex items-center justify-center shrink-0">
              <Zap className="w-6 h-6 text-[#FFE047]" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="font-display text-xl text-white">دُور پلاس (زمان اختصاصی)</p>
              <p className="text-[11px] font-bold text-purple-100/90">کل زمان برای یک تیم تا بیشترین حدس</p>
            </div>
            {subMode === 'dowr_plus' && (
              <span className="w-7 h-7 rounded-full bg-[#10C469] text-white flex items-center justify-center border border-white shrink-0">
                <Check className="w-4 h-4" strokeWidth={3} />
              </span>
            )}
          </button>
        </section>

        {/* Big - 6 + Player Stepper & Pair Inputs */}
        <section className="stage-panel p-5 space-y-5">
          <div className="flex flex-col items-center gap-2.5">
            <h2 className="font-display text-2xl text-[#FFE899] inline-flex items-center gap-2">
              <Users className="w-6 h-6 text-[#38BDF8]" />
              <span>تعداد بازیکنان</span>
            </h2>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => stepPlayerCount(-1)}
                disabled={playerCount <= 4}
                className="game-btn game-btn-blue w-12 h-12 rounded-full flex items-center justify-center disabled:opacity-40 cursor-pointer"
                aria-label="کم کردن بازیکنان"
              >
                <Minus className="w-6 h-6" strokeWidth={3} />
              </button>
              <span className="font-display text-5xl text-white tabular-nums min-w-[64px] text-center drop-shadow">
                {formatFaNumber(playerCount)}
              </span>
              <button
                type="button"
                onClick={() => stepPlayerCount(1)}
                disabled={playerCount >= 10}
                className="game-btn game-btn-blue w-12 h-12 rounded-full flex items-center justify-center disabled:opacity-40 cursor-pointer"
                aria-label="افزودن بازیکنان"
              >
                <Plus className="w-6 h-6" strokeWidth={3} />
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {previewTeams.map((team, teamIdx) => {
              const seatA = teamIdx;
              const seatB = teamIdx + pairCount;
              return (
                <div
                  key={team.id}
                  className="rounded-2xl p-3 space-y-2.5 bg-[#150A35]/90 border-2"
                  style={{borderColor: `${team.color}AA`}}
                >
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span style={{color: team.color}}>تیم {formatFaNumber(teamIdx + 1)}</span>
                    <span className="text-[10px] text-purple-200/80">روبه‌روی هم</span>
                  </div>
                  {[seatA, seatB].map((seatIdx) => (
                    <div key={seatIdx} className="flex items-center gap-2">
                      <PlayerAvatar index={seatIdx} ringColor={team.color} size={38} />
                      <input
                        type="text"
                        value={players[seatIdx] ?? ''}
                        onChange={(e) => updatePlayer(seatIdx, e.target.value)}
                        maxLength={14}
                        placeholder={`بازیکن ${formatFaNumber(seatIdx + 1)}`}
                        className="flex-1 min-w-0 min-h-[38px] rounded-xl bg-[#241252] border border-purple-400/40 px-2.5 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#FFE047]"
                      />
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={shuffleActivePlayers}
            className="game-btn game-btn-violet w-full min-h-[48px] rounded-2xl px-3 flex items-center justify-center gap-2.5 font-extrabold text-sm cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-white/25 border border-white/50 flex items-center justify-center shrink-0">
              <Shuffle className="w-4 h-4" />
            </span>
            <span>قرعه‌کشی تصادفی تیم‌ها</span>
          </button>
        </section>

        {/* Bottom Step Nav */}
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
              setStep('table');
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

  // === STEP 3 OF 3: 3D TABLE, WORD-COUNT DIFFICULTY, TIMER & 3-COL ICON CATEGORIES ===
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-28 md:pb-14 space-y-5">
      <section className="stage-panel-amber p-4 sm:p-5 text-center space-y-1">
        <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-black/25 border border-white/30 text-[11px] font-extrabold text-[#FFF7B2]">
          <span>مرحله ۳ از ۳</span>
          <span>·</span>
          <span>میز سه‌بعدی، سختی و موضوعات</span>
        </div>
        <h1 className="font-display text-3xl text-white drop-shadow">آماده‌سازی میز دُور</h1>
      </section>

      {/* Live 3D Table Preview + 4 Skin Selector */}
      <section className="stage-panel p-4 sm:p-5 space-y-3">
        <DowrRoundTable
          seats={previewSeats}
          activeSpeakerSeatIdx={0}
          activeGuesserSeatIdx={pairCount}
          skin={tableSkin}
          compact
          centerContent={
            <div className="text-center space-y-0.5">
              <p className="font-display text-2xl text-[#FFE047]">میز دُور</p>
              <p className="text-[11px] font-bold text-purple-100">
                {previewSeats[0]?.name} ⇄ {previewSeats[pairCount]?.name}
              </p>
            </div>
          }
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(Object.keys(TABLE_SKIN_META) as TableSkin[]).map((s) => {
            const meta = TABLE_SKIN_META[s];
            const active = tableSkin === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setTableSkin(s)}
                className={`p-1.5 rounded-xl border-2 text-center cursor-pointer transition-all overflow-hidden ${
                  active
                    ? 'bg-[#291448] border-[#FFE047] shadow-[0_0_14px_rgba(255,224,71,0.45)] scale-[1.03]'
                    : 'bg-[#140B28]/80 border-purple-500/35 opacity-80'
                }`}
              >
                <img
                  src={meta.image}
                  alt={meta.label}
                  className="w-full h-11 object-cover rounded-lg mb-1"
                />
                <span className="block text-[10.5px] font-extrabold text-white truncate">
                  {meta.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Word-Count Difficulty Selector (تک‌کلمه‌ای / دوکلمه‌ای / چندکلمه‌ای) */}
      <section className="stage-panel p-5 space-y-3">
        <div>
          <h2 className="font-display text-2xl text-[#FFE899]">سختی کلمات بر اساس تعداد کلمه</h2>
          <p className="text-xs font-semibold text-purple-200/85">
            تعداد کلمات قابل بازی روی دسته‌بندی‌ها بر همین اساس به‌روزرسانی می‌شود.
          </p>
        </div>
        <div className="grid sm:grid-cols-3 gap-2.5">
          {WORD_LENGTH_TIERS.map((tier) => {
            const active = wordLengthTier === tier.id;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => setWordLengthTier(tier.id)}
                className={`game-btn p-3.5 rounded-2xl border-2 text-right cursor-pointer transition-all flex items-center justify-between gap-2 ${
                  active
                    ? tier.id === 'single'
                      ? 'game-btn-green border-[#FFF7B2]'
                      : tier.id === 'double'
                      ? 'game-btn-gold border-white'
                      : 'game-btn-red border-white'
                    : 'game-btn-glass border-purple-500/35'
                }`}
              >
                <div>
                  <p className="font-display text-xl leading-tight">{tier.title}</p>
                  <p className="text-[11px] font-bold opacity-90 mt-0.5">{tier.subtitle}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-black/25 border border-white/35 text-[10.5px] font-extrabold whitespace-nowrap">
                  {tier.badge}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Timer, End Penalty & Toggles */}
      <section className="stage-panel p-5 space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="text-xs font-extrabold text-[#FFE899] block">
              زمان کل بازی ({turnDurationSec === 90 ? '۰۱:۳۰' : turnDurationSec === 120 ? '۰۲:۰۰' : '۰۲:۳۰'})
            </span>
            <div className="grid grid-cols-3 gap-2">
              {[
                {sec: 90, label: '۰۱:۳۰'},
                {sec: 120, label: '۰۲:۰۰'},
                {sec: 150, label: '۰۲:۳۰'},
              ].map((opt) => (
                <button
                  key={opt.sec}
                  type="button"
                  onClick={() => setTurnDurationSec(opt.sec)}
                  className={`game-btn min-h-[44px] rounded-xl text-sm font-extrabold tabular-nums cursor-pointer ${
                    turnDurationSec === opt.sec ? 'game-btn-gold' : 'game-btn-glass'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-extrabold text-amber-300 block">
              جریمه اتمام زمان (-{formatFaNumber(endTimerPenalty)} امتیاز)
            </span>
            <div className="grid grid-cols-3 gap-2">
              {[2, 5, 10].map((pts) => (
                <button
                  key={pts}
                  type="button"
                  onClick={() => setEndTimerPenalty(pts)}
                  className={`game-btn min-h-[44px] rounded-xl text-sm font-extrabold tabular-nums cursor-pointer ${
                    endTimerPenalty === pts ? 'game-btn-red' : 'game-btn-glass'
                  }`}
                >
                  -{formatFaNumber(pts)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-2.5 pt-3 border-t border-purple-500/35">
          <button
            type="button"
            onClick={() => setMusicEnabled((v) => !v)}
            className={`game-btn p-3 rounded-2xl border-2 text-right cursor-pointer text-xs font-extrabold flex items-center justify-between ${
              musicEnabled ? 'bg-emerald-900/50 border-[#4CF59F]' : 'bg-[#160B3A] border-purple-500/35'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Music className="w-4 h-4 text-[#FFE047]" />
              آهنگ هیجانی
            </span>
            <span className={musicEnabled ? 'text-[#4CF59F]' : 'text-purple-300/60'}>
              {musicEnabled ? 'روشن' : 'خاموش'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowForbiddenWords((v) => !v)}
            className={`game-btn p-3 rounded-2xl border-2 text-right cursor-pointer text-xs font-extrabold flex items-center justify-between ${
              showForbiddenWords ? 'bg-sky-900/50 border-[#5BC0FF]' : 'bg-[#160B3A] border-purple-500/35'
            }`}
          >
            <span>کلمات ممنوعه</span>
            <span className={showForbiddenWords ? 'text-[#7DD3FC]' : 'text-purple-300/60'}>
              {showForbiddenWords ? 'فعال' : 'خاموش'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setAvoidRepeats((v) => !v)}
            className={`game-btn p-3 rounded-2xl border-2 text-right cursor-pointer text-xs font-extrabold flex items-center justify-between ${
              avoidRepeats ? 'bg-purple-800/55 border-[#C084FC]' : 'bg-[#160B3A] border-purple-500/35'
            }`}
          >
            <span>عدم تکرار</span>
            <span className={avoidRepeats ? 'text-[#E9D5FF]' : 'text-purple-300/60'}>
              {avoidRepeats ? 'فعال' : 'خاموش'}
            </span>
          </button>
        </div>
      </section>

      {/* 3-Column Glossy Icon Category Grid matching reference */}
      <section className="stage-panel p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl text-[#FFE899]">
              انتخاب دسته‌بندی ({formatFaNumber(selectedCategories.length)})
            </h2>
            <p className="text-[11px] font-bold text-purple-200/80 inline-flex items-center gap-1">
              <Lock className="w-3.5 h-3.5" />
              کلمات تا لحظه بازی مخفی هستند
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => setSelectedCategories(CATEGORIES.map((c) => c.id))}
              className="text-[#FFE047] hover:underline px-2 py-1 cursor-pointer"
            >
              همه
            </button>
            <span className="text-purple-400/50">|</span>
            <button
              type="button"
              onClick={() => setSelectedCategories([])}
              className="text-purple-200 hover:underline px-2 py-1 cursor-pointer"
            >
              پاک کردن
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategories.includes(cat.id);
            const cnt = counts[cat.id] || 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCategory(cat.id)}
                className={`relative flex flex-col items-center text-center gap-1.5 p-2.5 rounded-2xl border-2 cursor-pointer transition-all ${
                  active
                    ? 'bg-gradient-to-b from-[#351B78]/95 to-[#1B0D45]/95 border-[#FFE047] shadow-[0_0_14px_rgba(255,224,71,0.3)]'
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
                <span
                  className={`text-[9.5px] font-bold tabular-nums ${
                    cnt === 0 ? 'text-rose-300' : active ? 'text-[#FFE899]' : 'text-purple-300/70'
                  }`}
                >
                  {formatFaNumber(cnt)} کلمه
                </span>
              </button>
            );
          })}
        </div>

        {errorMsg && <p className="text-sm font-extrabold text-rose-300">{errorMsg}</p>}
      </section>

      {/* Bottom Sticky Action Row */}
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
            شروع بازی ({formatFaNumber(playerCount)} نفر)
          </span>
        </button>
      </div>
    </div>
  );
}
