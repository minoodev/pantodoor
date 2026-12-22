import {
  Check,
  Lock,
  Minus,
  Music,
  Plus,
  Shuffle,
  Timer,
  Users,
  Zap,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {CATEGORIES, DEFAULT_PLAYER_NAMES, TEAM_COLORS} from '../data/categories';
import {formatFaNumber} from '../data/wordBank';
import type {CategoryId, DowrSubMode, GameConfig, TableSkin, Team, WordLengthTier} from '../types';
import {GlossyCategoryBadge} from './CategoryIcon';
import {buildDowrTableSeats, DowrRoundTable, TABLE_SKIN_META} from './DowrRoundTable';
import {JewelFrame, SpriteButton} from './JewelFrame';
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-32 md:pb-14 space-y-5">
        <JewelFrame tone="blue" innerClassName="p-4 sm:p-5 flex items-center justify-center gap-3 text-right">
          <img
            src="/assets/game/badge_dor_ribbon.png"
            alt="بازی دور"
            className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0 pointer-events-none"
            draggable={false}
          />
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-white/15 border border-[#FDE68A]/60 text-[11px] font-extrabold text-[#FFE899]">
              <span>مرحله ۲ از ۳</span>
              <span>·</span>
              <span>تیم‌های دونفره دُور</span>
            </div>
            <h1 className="font-display text-3xl text-white drop-shadow">انتخاب بازیکنان</h1>
            <p className="text-xs font-bold text-sky-100/90">
              یارهای هم‌رنگ روبه‌روی هم می‌نشینند ({formatFaNumber(pairCount)} تیم دونفره)
            </p>
          </div>
        </JewelFrame>

        {/* Sub-mode switcher */}
        <section className="grid sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setSubMode('classic_teams')}
            className="w-full text-right cursor-pointer bg-transparent border-0 p-0 focus:outline-none"
          >
            <JewelFrame
              tone={subMode === 'classic_teams' ? 'green' : 'purple'}
              className={subMode === 'classic_teams' ? '' : 'opacity-80'}
              innerClassName="p-4 flex items-center gap-3"
            >
              <span className="crystal-round-btn w-11 h-11 rounded-full flex items-center justify-center shrink-0">
                <Timer className="w-5 h-5 text-[#FFF7B2]" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-display text-xl text-white">دُور کلاسیک (میز زنده)</p>
                <p className="text-[11px] font-bold text-amber-100/90">تایمر یکسره با آهنگ خطری و پاس خودکار</p>
              </div>
              {subMode === 'classic_teams' && (
                <span className="w-7 h-7 rounded-full bg-[#10C469] text-white flex items-center justify-center border border-[#FFF7B2] shrink-0">
                  <Check className="w-4 h-4" strokeWidth={3} />
                </span>
              )}
            </JewelFrame>
          </button>

          <button
            type="button"
            onClick={() => setSubMode('dowr_plus')}
            className="w-full text-right cursor-pointer bg-transparent border-0 p-0 focus:outline-none"
          >
            <JewelFrame
              tone={subMode === 'dowr_plus' ? 'gold' : 'purple'}
              className={subMode === 'dowr_plus' ? '' : 'opacity-80'}
              innerClassName="p-4 flex items-center gap-3"
            >
              <span className="crystal-round-btn w-11 h-11 rounded-full flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 text-[#FFE047]" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-display text-xl text-white">دُور پلاس (زمان اختصاصی)</p>
                <p className="text-[11px] font-bold text-purple-100/90">کل زمان برای یک تیم تا بیشترین حدس</p>
              </div>
              {subMode === 'dowr_plus' && (
                <span className="w-7 h-7 rounded-full bg-[#10C469] text-white flex items-center justify-center border border-[#FFF7B2] shrink-0">
                  <Check className="w-4 h-4" strokeWidth={3} />
                </span>
              )}
            </JewelFrame>
          </button>
        </section>

        {/* Big - 6 + Player Stepper & Pair Inputs */}
        <JewelFrame tone="gold" innerClassName="p-5 space-y-5">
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
                className="crystal-round-btn w-12 h-12 rounded-full flex items-center justify-center cursor-pointer"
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
                className="crystal-round-btn w-12 h-12 rounded-full flex items-center justify-center cursor-pointer"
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
              const teamTones = ['blue', 'purple', 'green', 'gold', 'ruby'] as const;
              return (
                <JewelFrame
                  key={team.id}
                  tone={teamTones[teamIdx % teamTones.length]}
                  innerClassName="p-3 space-y-2.5"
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
                        className="flex-1 min-w-0 h-[40px] py-0 leading-none text-center rounded-xl bg-[#241252] border border-[#FDE68A]/50 px-2.5 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#FFE047]"
                      />
                    </div>
                  ))}
                </JewelFrame>
              );
            })}
          </div>

          <button
            type="button"
            onClick={shuffleActivePlayers}
            className="game-btn game-btn-violet w-full min-h-[50px] rounded-2xl px-3 flex items-center justify-center gap-2.5 font-extrabold text-sm cursor-pointer"
          >
            <span className="crystal-round-btn w-8 h-8 rounded-full flex items-center justify-center shrink-0">
              <Shuffle className="w-4 h-4" />
            </span>
            <span>قرعه‌کشی تصادفی تیم‌ها</span>
          </button>
        </JewelFrame>

        {/* Bottom Step Nav */}
        <div className="grid grid-cols-2 gap-3 pt-1 items-center max-w-md mx-auto">
          <SpriteButton
            kind="prev"
            alt="قبلی"
            onClick={onBack}
            className="w-full h-16"
          />
          <SpriteButton
            kind="confirm"
            alt="تأیید"
            onClick={() => {
              setStep('table');
              window.scrollTo({top: 0, behavior: 'smooth'});
            }}
            className="w-full h-16"
          />
        </div>
      </div>
    );
  }

  // === STEP 3 OF 3: 3D TABLE, WORD-COUNT DIFFICULTY, TIMER & 3-COL ICON CATEGORIES ===
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-32 md:pb-14 space-y-5">
      <JewelFrame tone="gold" innerClassName="p-4 sm:p-5 flex items-center justify-center gap-3 text-right">
        <img
          src="/assets/game/badge_dor_ribbon.png"
          alt="میز دُور"
          className="w-16 h-16 object-contain shrink-0 pointer-events-none"
          draggable={false}
        />
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-black/25 border border-[#FDE68A]/60 text-[11px] font-extrabold text-[#FFF7B2]">
            <span>مرحله ۳ از ۳</span>
            <span>·</span>
            <span>میز سه‌بعدی، سختی و موضوعات</span>
          </div>
          <h1 className="font-display text-3xl text-white drop-shadow">آماده‌سازی میز دُور</h1>
        </div>
      </JewelFrame>

      {/* Live 3D Table Preview + 4 Skin Selector */}
      <JewelFrame tone="blue" innerClassName="p-4 sm:p-5 space-y-3">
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
      </JewelFrame>

      {/* Word-Count Difficulty Selector (تک‌کلمه‌ای / دوکلمه‌ای / چندکلمه‌ای) */}
      <JewelFrame tone="purple" innerClassName="p-5 space-y-3">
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
      </JewelFrame>

      {/* Timer, End Penalty & Toggles */}
      <JewelFrame tone="blue" innerClassName="p-5 space-y-4">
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
                  className={`game-btn game-btn-sm min-h-[44px] flex items-center justify-center rounded-xl text-sm font-extrabold tabular-nums whitespace-nowrap cursor-pointer ${
                    turnDurationSec === opt.sec ? 'game-btn-gold' : 'game-btn-glass'
                  }`}
                >
                  <span>{opt.label}</span>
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
                  className={`game-btn game-btn-sm min-h-[44px] flex items-center justify-center rounded-xl text-sm font-extrabold tabular-nums whitespace-nowrap cursor-pointer ${
                    endTimerPenalty === pts ? 'game-btn-red' : 'game-btn-glass'
                  }`}
                >
                  <span>-{formatFaNumber(pts)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-2.5 pt-3 border-t border-purple-500/35">
          <button
            type="button"
            onClick={() => setMusicEnabled((v) => !v)}
            className={`game-btn p-3 rounded-2xl text-right cursor-pointer text-xs font-extrabold flex items-center justify-between ${
              musicEnabled ? 'game-btn-green' : 'game-btn-glass'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Music className="w-4 h-4 text-[#FFE047]" />
              آهنگ هیجانی
            </span>
            <span>{musicEnabled ? 'روشن' : 'خاموش'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowForbiddenWords((v) => !v)}
            className={`game-btn p-3 rounded-2xl text-right cursor-pointer text-xs font-extrabold flex items-center justify-between ${
              showForbiddenWords ? 'game-btn-blue' : 'game-btn-glass'
            }`}
          >
            <span>کلمات ممنوعه</span>
            <span>{showForbiddenWords ? 'فعال' : 'خاموش'}</span>
          </button>

          <button
            type="button"
            onClick={() => setAvoidRepeats((v) => !v)}
            className={`game-btn p-3 rounded-2xl text-right cursor-pointer text-xs font-extrabold flex items-center justify-between ${
              avoidRepeats ? 'game-btn-violet' : 'game-btn-glass'
            }`}
          >
            <span>عدم تکرار</span>
            <span>{avoidRepeats ? 'فعال' : 'خاموش'}</span>
          </button>
        </div>
      </JewelFrame>

      {/* 3-Column Glossy Icon Category Grid matching reference */}
      <JewelFrame tone="gold" innerClassName="p-5 space-y-4">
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
              className="game-btn game-btn-green px-3 py-1.5 rounded-xl cursor-pointer"
            >
              همه
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategories([])}
              className="game-btn game-btn-glass px-3 py-1.5 rounded-xl cursor-pointer"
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
                className={`relative flex flex-col items-center text-center gap-1.5 p-2.5 rounded-2xl cursor-pointer transition-all ${
                  active ? 'crystal-cat-tile' : 'crystal-cat-tile-off'
                }`}
              >
                {active && (
                  <span className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-[#10B981] text-white flex items-center justify-center border border-[#FDE68A]">
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </span>
                )}
                <GlossyCategoryBadge id={cat.id} size="lg" active={active} />
                <span className="text-xs font-extrabold text-white truncate w-full drop-shadow">
                  {cat.shortTitle}
                </span>
              </button>
            );
          })}
        </div>

        {errorMsg && <p className="text-sm font-extrabold text-rose-300">{errorMsg}</p>}
      </JewelFrame>

      {/* Prominent Crystal Sprite Action Row (restored generous Start button size) */}
      <div className="grid grid-cols-[1fr_1.55fr] gap-3 pt-1 items-center max-w-lg mx-auto">
        <SpriteButton
          kind="prev"
          alt="قبلی"
          onClick={() => {
            setStep('teams');
            window.scrollTo({top: 0, behavior: 'smooth'});
          }}
          className="w-full h-16"
        />
        <SpriteButton
          kind="start"
          alt={`شروع بازی (${formatFaNumber(playerCount)} نفر)`}
          onClick={handleStart}
          className="w-full h-20"
        />
      </div>
    </div>
  );
}
