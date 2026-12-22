import {
  AlertTriangle,
  Bomb,
  Check,
  Crown,
  Lightbulb,
  Music,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {CATEGORY_MAP, DIFFICULTY_LABELS, DIFFICULTY_POINTS} from '../data/categories';
import {
  drawRandomWord,
  drawThreeDifficultyCards,
  formatFaNumber,
  markWordSeen,
} from '../data/wordBank';
import type {AdConfig, GameConfig, GameHistoryRecord, RoundLog, Team, WordEntry} from '../types';
import {soundEngine, triggerHaptic} from '../utils/sound';
import {AdBannerSlot} from './AdBannerSlot';
import {CategoryIcon} from './CategoryIcon';
import {CircularTimer} from './CircularTimer';
import {buildDowrTableSeats, DowrRoundTable} from './DowrRoundTable';
import {PlayerAvatar} from './PlayerAvatar';

type Phase = 'TURN_READY' | 'CARD_CHOICE' | 'PLAYING' | 'PAUSED' | 'BOMB_ALERT' | 'TURN_SUMMARY' | 'GAME_OVER';

interface ActiveGameViewProps {
  config: GameConfig;
  initialTeams: Team[];
  adConfig: AdConfig;
  onExit: () => void;
  onFinishSave: (record: GameHistoryRecord) => void;
  onOpenAdSettings: () => void;
}

function formatClockMMSS(sec: number): string {
  const s = Math.max(0, sec);
  const mm = Math.floor(s / 60).toString().padStart(2, '0');
  const ss = (s % 60).toString().padStart(2, '0');
  return `${mm}:${ss}`.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}

/**
 * Speed-based scoring for Dowr:
 * < 10s -> 10 pts, 10..14s -> 8 pts, 15..19s -> 6 pts,
 * 20..24s -> 4 pts, 25..29s -> 2 pts, 30s+ -> 0 pts.
 */
function calcDowrSpeedPoints(wordSec: number, maxPts = 10): number {
  if (wordSec < 10) return maxPts;
  const dropSteps = Math.floor((wordSec - 10) / 5) + 1;
  return Math.max(0, maxPts - dropSteps * 2);
}

export function ActiveGameView({
  config,
  initialTeams,
  adConfig,
  onExit,
  onFinishSave,
  onOpenAdSettings,
}: ActiveGameViewProps) {
  const isDowrTable = config.mode === 'dowr' && config.dowrSubMode === 'classic_teams';
  const isDowrPlus = config.mode === 'dowr' && config.dowrSubMode === 'dowr_plus';
  const musicEnabledDefault = config.musicEnabled !== false;

  const [teams, setTeams] = useState<Team[]>(initialTeams);
  const [phase, setPhase] = useState<Phase>(isDowrTable ? 'TURN_READY' : 'TURN_READY');
  const [currentRound, setCurrentRound] = useState(1);
  const [currentTeamIdx, setCurrentTeamIdx] = useState(0);
  const [activeSeatIdx, setActiveSeatIdx] = useState(0); // Tracks exact player holding phone around Dowr table!
  const [soundOn, setSoundOn] = useState(config.soundEnabled);
  const [musicOn, setMusicOn] = useState(musicEnabledDefault);

  const [choiceCards, setChoiceCards] = useState<WordEntry[]>([]);
  const [activeWord, setActiveWord] = useState<WordEntry | null>(null);
  const [remainingSec, setRemainingSec] = useState(config.turnDurationSec);
  const [wordElapsedSec, setWordElapsedSec] = useState(0);
  const [skipsUsedInTurn, setSkipsUsedInTurn] = useState(0);
  const [turnLogs, setTurnLogs] = useState<RoundLog[]>([]);
  const [allLogs, setAllLogs] = useState<RoundLog[]>([]);
  const [shakeWord, setShakeWord] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [floatingBadge, setFloatingBadge] = useState<{id: number; text: string; kind: 'ok' | 'bad' | 'skip'} | null>(null);
  const [bombVictim, setBombVictim] = useState<{playerName: string; teamName: string; penalty: number} | null>(null);

  const usedThisMatchRef = useRef<Set<string>>(new Set());
  const savedHistoryRef = useRef(false);
  const remainingRef = useRef(config.turnDurationSec);
  remainingRef.current = remainingSec;

  const dowrSeats = useMemo(() => buildDowrTableSeats(teams), [teams]);
  const pairCount = Math.max(1, teams.length);

  // Active speaker & opposite guesser on the live Dowr table
  const currentSpeakerSeat = isDowrTable ? dowrSeats[activeSeatIdx % Math.max(1, dowrSeats.length)] : null;
  const guesserSeatIdx = isDowrTable
    ? (activeSeatIdx + pairCount) % Math.max(1, dowrSeats.length)
    : 0;
  const currentGuesserSeat = isDowrTable ? dowrSeats[guesserSeatIdx] : null;

  const activeTeam = isDowrTable && currentSpeakerSeat
    ? teams[currentSpeakerSeat.teamIdx] ?? teams[0]
    : teams[currentTeamIdx];

  const isUrgent = remainingSec <= 25 && remainingSec > 0;
  const isDanger = remainingSec <= 10 && remainingSec > 0;

  useEffect(() => {
    soundEngine.setEnabled(soundOn);
  }, [soundOn]);

  // Manage escalating tension background music synced to the countdown!
  useEffect(() => {
    if (phase === 'PLAYING' && soundOn && musicOn) {
      soundEngine.startTensionMusic(() => ({
        remaining: remainingRef.current,
        total: config.turnDurationSec,
      }));
    } else {
      soundEngine.stopTensionMusic();
    }
    return () => soundEngine.stopTensionMusic();
  }, [phase, soundOn, musicOn, config.turnDurationSec]);

  const showQuickBadge = (text: string, kind: 'ok' | 'bad' | 'skip') => {
    const id = Date.now();
    setFloatingBadge({id, text, kind});
    window.setTimeout(() => {
      setFloatingBadge((curr) => (curr?.id === id ? null : curr));
    }, 850);
  };

  const drawNextWord = useCallback((): WordEntry => {
    const word = drawRandomWord({
      categories: config.selectedCategories,
      difficulties: config.difficulties,
      avoidRepeats: config.avoidRepeats,
      excludeIds: usedThisMatchRef.current,
    });
    usedThisMatchRef.current.add(word.id);
    if (config.avoidRepeats) markWordSeen(word.id);
    return word;
  }, [config.selectedCategories, config.difficulties, config.avoidRepeats]);

  const handleTimeUp = useCallback(() => {
    soundEngine.stopTensionMusic();
    soundEngine.playBombPenalty();
    triggerHaptic([160, 70, 220, 70, 260], config.vibrateEnabled);

    if (isDowrTable && currentSpeakerSeat) {
      const penalty = config.endTimerPenalty ?? 20;
      const victimTeamId = currentSpeakerSeat.teamId;
      const victimPlayerName = currentSpeakerSeat.name;
      const victimTeamName = currentSpeakerSeat.teamName;

      setTeams((prev) =>
        prev.map((t) =>
          t.id === victimTeamId
            ? {
                ...t,
                score: t.score - penalty,
                bombPenaltyCount: (t.bombPenaltyCount ?? 0) + 1,
                totalTimeUsedSec: t.totalTimeUsedSec + config.turnDurationSec,
              }
            : t
        )
      );
      setAllLogs((prev) => [
        ...prev,
        {
          id: `bomb_${Date.now()}`,
          roundNumber: currentRound,
          teamId: victimTeamId,
          teamName: victimTeamName,
          speakerName: victimPlayerName,
          word: 'اتمام زمان ۲ دقیقه (جریمه)',
          category: 'general',
          difficulty: 1,
          result: 'bomb_penalty',
          pointsDelta: -penalty,
          timeUsedSec: config.turnDurationSec,
        },
      ]);
      setBombVictim({playerName: victimPlayerName, teamName: victimTeamName, penalty});
      setPhase('BOMB_ALERT');
      return;
    }

    setTeams((prev) =>
      prev.map((t, i) =>
        i === currentTeamIdx
          ? {
              ...t,
              totalTimeUsedSec: t.totalTimeUsedSec + config.turnDurationSec,
              roundsPlayed: t.roundsPlayed + 1,
            }
          : t
      )
    );
    setPhase('TURN_SUMMARY');
  }, [isDowrTable, currentSpeakerSeat, config, currentRound, currentTeamIdx]);

  // Continuous countdown timer + per-word elapsed seconds tracker
  useEffect(() => {
    if (phase !== 'PLAYING') return;

    const timer = window.setInterval(() => {
      setWordElapsedSec((w) => w + 1);
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setTimeout(() => handleTimeUp(), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, handleTimeUp]);

  // Rank all teams from 1st (winner) to last!
  const rankedTeams = useMemo(() => {
    return [...teams].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
      return a.foulCount - b.foulCount;
    });
  }, [teams]);

  useEffect(() => {
    if (phase !== 'GAME_OVER' || savedHistoryRef.current) return;
    savedHistoryRef.current = true;
    soundEngine.stopTensionMusic();
    soundEngine.playVictory();
    const record: GameHistoryRecord = {
      id: `match_${Date.now()}`,
      dateIso: new Date().toISOString(),
      mode: config.mode,
      dowrSubMode: config.mode === 'dowr' ? config.dowrSubMode : undefined,
      winnerName: rankedTeams[0]?.name ?? 'برنده',
      teams: rankedTeams.map((t) => ({
        name: t.name,
        color: t.color,
        score: t.score,
        correctCount: t.correctCount,
        totalTimeUsedSec: t.totalTimeUsedSec,
      })),
      totalWordsPlayed: allLogs.length,
    };
    onFinishSave(record);
  }, [phase, rankedTeams, config, allLogs.length, onFinishSave]);

  const startTurn = () => {
    setTurnLogs([]);
    setSkipsUsedInTurn(0);
    setRemainingSec(config.turnDurationSec);
    setWordElapsedSec(0);
    setBombVictim(null);

    if (config.threeCardChoice && !config.speedRound && config.mode === 'pantomime') {
      const cards = drawThreeDifficultyCards({
        categories: config.selectedCategories,
        avoidRepeats: config.avoidRepeats,
        excludeIds: usedThisMatchRef.current,
      });
      setChoiceCards(cards);
      setPhase('CARD_CHOICE');
      return;
    }

    setActiveWord(drawNextWord());
    soundEngine.playStart();
    triggerHaptic(45, config.vibrateEnabled);
    setPhase('PLAYING');
  };

  const selectChoiceCard = (card: WordEntry) => {
    usedThisMatchRef.current.add(card.id);
    if (config.avoidRepeats) markWordSeen(card.id);
    setActiveWord(card);
    setRemainingSec(config.turnDurationSec);
    setWordElapsedSec(0);
    soundEngine.playStart();
    triggerHaptic(45, config.vibrateEnabled);
    setPhase('PLAYING');
  };

  const recordOutcome = (result: 'correct' | 'skip' | 'foul') => {
    if (!activeWord || phase !== 'PLAYING') return;

    // === LIVE DOWR ROUND TABLE: NONSTOP 2-MINUTE TIMER + AUTO-PASS ===
    if (isDowrTable && currentSpeakerSeat) {
      const seatTeamId = currentSpeakerSeat.teamId;
      const seatTeamName = currentSpeakerSeat.teamName;
      const wordSec = wordElapsedSec;
      const ptsCorrect = calcDowrSpeedPoints(wordSec, config.correctPoints ?? 10);
      const ptsFoul = config.foulPenalty || 10;

      if (result === 'skip') {
        soundEngine.playSkip();
        showQuickBadge('رد شد ↻', 'skip');
        setTeams((prev) =>
          prev.map((t) => (t.id === seatTeamId ? {...t, skipCount: t.skipCount + 1} : t))
        );
        setWordElapsedSec(0);
        setActiveWord(drawNextWord());
        return;
      }

      if (result === 'foul') {
        soundEngine.playFoul();
        triggerHaptic([80, 40, 80], config.vibrateEnabled);
        setShakeWord(true);
        window.setTimeout(() => setShakeWord(false), 300);
        showQuickBadge(`خطا! -${formatFaNumber(ptsFoul)}`, 'bad');

        const log: RoundLog = {
          id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          roundNumber: currentRound,
          teamId: seatTeamId,
          teamName: seatTeamName,
          speakerName: currentSpeakerSeat.name,
          word: activeWord.text,
          category: activeWord.category,
          difficulty: activeWord.difficulty,
          result: 'foul',
          pointsDelta: -ptsFoul,
          timeUsedSec: wordSec,
        };
        setAllLogs((prev) => [...prev, log]);
        setTeams((prev) =>
          prev.map((t) =>
            t.id === seatTeamId
              ? {...t, score: t.score - ptsFoul, foulCount: t.foulCount + 1}
              : t
          )
        );
        // Move to next word smoothly without stopping the clock!
        setWordElapsedSec(0);
        setActiveWord(drawNextWord());
        return;
      }

      // CORRECT! Speed-based points (<10s: 10, -2 every 5s), auto-rotate spotlight, load next word!
      soundEngine.playCorrect();
      triggerHaptic(50, config.vibrateEnabled);
      showQuickBadge(
        `در ${formatFaNumber(wordSec)}ث! +${formatFaNumber(ptsCorrect)} امتیاز`,
        ptsCorrect > 0 ? 'ok' : 'skip'
      );

      const log: RoundLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        roundNumber: currentRound,
        teamId: seatTeamId,
        teamName: seatTeamName,
        speakerName: currentSpeakerSeat.name,
        word: activeWord.text,
        category: activeWord.category,
        difficulty: activeWord.difficulty,
        result: 'correct',
        pointsDelta: ptsCorrect,
        timeUsedSec: wordSec,
      };
      setAllLogs((prev) => [...prev, log]);
      setTeams((prev) =>
        prev.map((t) =>
          t.id === seatTeamId
            ? {...t, score: t.score + ptsCorrect, correctCount: t.correctCount + 1}
            : t
        )
      );
      // Auto-advance around the wooden round table WITHOUT pausing the timer!
      setActiveSeatIdx((prev) => (prev + 1) % Math.max(1, dowrSeats.length));
      setWordElapsedSec(0);
      setActiveWord(drawNextWord());
      return;
    }

    // === DOWR PLUS & PANTOMIME ===
    if (result === 'skip') {
      if (skipsUsedInTurn >= config.maxSkipsPerTurn) return;
      soundEngine.playSkip();
      setSkipsUsedInTurn((s) => s + 1);
      showQuickBadge('تعویض کلمه', 'skip');
      setWordElapsedSec(0);
      setActiveWord(drawNextWord());
      return;
    }

    if (result === 'foul') {
      soundEngine.playFoul();
      triggerHaptic([80, 40, 80], config.vibrateEnabled);
      setShakeWord(true);
      window.setTimeout(() => setShakeWord(false), 300);

      const penalty = config.foulPenalty;
      showQuickBadge(`خطا! -${formatFaNumber(penalty)} امتیاز (ادامه بازی)`, 'bad');
      const log: RoundLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        roundNumber: currentRound,
        teamId: activeTeam.id,
        teamName: activeTeam.name,
        word: activeWord.text,
        category: activeWord.category,
        difficulty: activeWord.difficulty,
        result: 'foul',
        pointsDelta: -penalty,
        timeUsedSec: wordElapsedSec,
      };
      setTurnLogs((prev) => [...prev, log]);
      setAllLogs((prev) => [...prev, log]);
      setTeams((prev) =>
        prev.map((t, i) =>
          i === currentTeamIdx ? {...t, score: t.score - penalty, foulCount: t.foulCount + 1} : t
        )
      );

      // Foul in Pantomime/Dowr NEVER ends the turn — only deducts points and keeps the clock running!
      if (config.speedRound && isDowrPlus) {
        setWordElapsedSec(0);
        setActiveWord(drawNextWord());
      }
      return;
    }

    // Correct!
    soundEngine.playCorrect();
    triggerHaptic(55, config.vibrateEnabled);
    const pts = isDowrPlus
      ? calcDowrSpeedPoints(wordElapsedSec, config.correctPoints ?? 10)
      : DIFFICULTY_POINTS[activeWord.difficulty];
    showQuickBadge(
      isDowrPlus
        ? `در ${formatFaNumber(wordElapsedSec)}ث! +${formatFaNumber(pts)} امتیاز`
        : `حدس صحیح است! +${formatFaNumber(pts)}`,
      pts > 0 ? 'ok' : 'skip'
    );
    const log: RoundLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      roundNumber: currentRound,
      teamId: activeTeam.id,
      teamName: activeTeam.name,
      word: activeWord.text,
      category: activeWord.category,
      difficulty: activeWord.difficulty,
      result: 'correct',
      pointsDelta: pts,
      timeUsedSec: wordElapsedSec,
    };
    setTurnLogs((prev) => [...prev, log]);
    setAllLogs((prev) => [...prev, log]);
    setTeams((prev) =>
      prev.map((t, i) =>
        i === currentTeamIdx ? {...t, score: t.score + pts, correctCount: t.correctCount + 1} : t
      )
    );

    if (config.speedRound) {
      setWordElapsedSec(0);
      setActiveWord(drawNextWord());
    } else {
      setPhase('TURN_SUMMARY');
    }
  };

  const advanceNextTurn = () => {
    const nextTeamIdx = currentTeamIdx + 1;
    if (nextTeamIdx < teams.length) {
      setCurrentTeamIdx(nextTeamIdx);
      setPhase('TURN_READY');
      return;
    }
    if (currentRound < config.rounds) {
      setCurrentRound((r) => r + 1);
      setCurrentTeamIdx(0);
      setPhase('TURN_READY');
      return;
    }
    setPhase('GAME_OVER');
  };

  const restartMatch = () => {
    savedHistoryRef.current = false;
    usedThisMatchRef.current = new Set();
    setTeams(
      initialTeams.map((t) => ({
        ...t,
        score: 0,
        correctCount: 0,
        skipCount: 0,
        foulCount: 0,
        bombPenaltyCount: 0,
        totalTimeUsedSec: 0,
        roundsPlayed: 0,
      }))
    );
    setCurrentRound(1);
    setCurrentTeamIdx(0);
    setActiveSeatIdx(0);
    setTurnLogs([]);
    setAllLogs([]);
    setActiveWord(null);
    setBombVictim(null);
    setRemainingSec(config.turnDurationSec);
    setWordElapsedSec(0);
    setPhase('TURN_READY');
  };

  const remainingSkips = Math.max(0, config.maxSkipsPerTurn - skipsUsedInTurn);
  const liveDowrSpeedPts = calcDowrSpeedPoints(wordElapsedSec, config.correctPoints ?? 10);

  return (
    <div className="min-h-[100dvh] flex flex-col text-white">
      {/* Compact Game-Show Top HUD */}
      <header className="sticky top-0 z-30 h-16 bg-[#170A3D]/95 backdrop-blur-md border-b-2 border-purple-500/45 px-3 sm:px-5 shadow-lg">
        <div className="max-w-5xl mx-auto h-full flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => (phase === 'GAME_OVER' ? onExit() : setConfirmExit(true))}
            className="game-btn game-btn-glass w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer shrink-0"
            aria-label="خروج"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Glowing Countdown Clock Pill matching screenshot #6 */}
          {phase === 'PLAYING' || phase === 'PAUSED' ? (
            <div
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border-2 font-display text-2xl tabular-nums transition-all ${
                isDanger
                  ? 'bg-red-600 border-red-200 text-white animate-pulse-danger shadow-[0_0_24px_rgba(239,68,68,0.85)]'
                  : isUrgent
                  ? 'bg-orange-600 border-amber-200 text-white shadow-[0_0_18px_rgba(249,115,22,0.7)]'
                  : 'bg-[#241059] border-[#FFE047] text-[#FFE047] shadow-[0_0_14px_rgba(255,224,71,0.35)]'
              }`}
            >
              <Timer className="w-5 h-5" />
              <span>{formatClockMMSS(remainingSec)}</span>
            </div>
          ) : (
            <p className="font-display text-xl text-[#FFE047] truncate">
              {isDowrTable ? 'میز دُور زنده' : isDowrPlus ? 'دُور پلاس' : 'صحنه پانتومیم'}
            </p>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setMusicOn((m) => !m)}
              className={`game-btn w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer ${
                musicOn ? 'game-btn-blue' : 'game-btn-glass opacity-60'
              }`}
              aria-label="موسیقی پس‌زمینه"
              title={musicOn ? 'قطع آهنگ هیجانی' : 'پخش آهنگ هیجانی'}
            >
              <Music className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              className="game-btn game-btn-glass w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer"
              aria-label="صدا"
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            {(phase === 'PLAYING' || phase === 'PAUSED') && (
              <button
                type="button"
                onClick={() => setPhase((p) => (p === 'PLAYING' ? 'PAUSED' : 'PLAYING'))}
                className="game-btn game-btn-glass w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer"
                aria-label="توقف"
              >
                {phase === 'PAUSED' ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Floating instant feedback banner (non-blocking!) */}
      {floatingBadge && (
        <div className="fixed top-20 inset-x-0 z-50 flex justify-center pointer-events-none px-4">
          <div
            key={floatingBadge.id}
            className={`animate-toast-pop px-6 py-2.5 rounded-full font-display text-2xl border-2 shadow-2xl ${
              floatingBadge.kind === 'ok'
                ? 'bg-gradient-to-b from-[#4CF59F] to-[#0A944F] border-[#FFF7B2] text-white'
                : floatingBadge.kind === 'bad'
                ? 'bg-gradient-to-b from-[#FF6B7B] to-[#9F1239] border-white text-white'
                : 'bg-gradient-to-b from-[#B56BFF] to-[#5B21B6] border-purple-200 text-white'
            }`}
          >
            {floatingBadge.text}
          </div>
        </div>
      )}

      {/* Main Arena */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-4 flex flex-col justify-between gap-4">
        {/* === TURN READY === */}
        {phase === 'TURN_READY' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-5 animate-card-pop">
            {isDowrTable ? (
              <>
                <DowrRoundTable
                  seats={dowrSeats}
                  activeSpeakerSeatIdx={activeSeatIdx}
                  activeGuesserSeatIdx={guesserSeatIdx}
                  skin={config.tableSkin ?? 'classic_wood'}
                  centerContent={
                    <div className="text-center space-y-1.5">
                      <p className="text-xs font-extrabold text-[#FFE899]">
                        تایمر {formatClockMMSS(config.turnDurationSec)} + آهنگ هیجانی
                      </p>
                      <p className="font-display text-2xl sm:text-3xl text-white drop-shadow">
                        شروع با {currentSpeakerSeat?.name}
                      </p>
                      <p className="text-xs font-bold text-sky-200">
                        حدس‌زننده: {currentGuesserSeat?.name}
                      </p>
                    </div>
                  }
                />
                <div className="stage-panel p-4 max-w-md w-full text-xs sm:text-sm font-bold text-purple-100 leading-relaxed space-y-1">
                  <p className="text-[#FFE047]">قوانین سریع میز دُور:</p>
                  <p>• امتیازدهی سرعتی: <strong className="text-[#4CF59F]">زیر ۱۰ث = +{formatFaNumber(config.correctPoints ?? 10)}</strong>، سپس هر ۵ثانیه <strong>۲ امتیاز کم می‌شود</strong> (۱۰–۱۵ث: +۸، ۱۵–۲۰ث: +۶ ...).</p>
                  <p>• با زدن <strong className="text-[#4CF59F]">«صحیح»</strong>، امتیاز ثبت و نوبت خودکار به نفر بعدی پاس داده می‌شود (تایمر متوقف نمی‌شود!).</p>
                  <p>• هر اشتباه <strong className="text-rose-300">-{formatFaNumber(config.foulPenalty)} امتیاز</strong> منفی دارد.</p>
                  <p>• در پایان <strong>{formatClockMMSS(config.turnDurationSec)}</strong>، هر تیمی گوشی دستش باشد <strong className="text-rose-300">-{formatFaNumber(config.endTimerPenalty ?? 20)} امتیاز</strong> جریمه می‌شود!</p>
                </div>
                <button
                  type="button"
                  onClick={startTurn}
                  className="game-btn game-btn-gold w-full max-w-md min-h-[60px] rounded-2xl font-display text-3xl flex items-center justify-center gap-3 cursor-pointer"
                >
                  <Play className="w-7 h-7 fill-current" />
                  <span>شروع میز دُور و آهنگ!</span>
                </button>
              </>
            ) : (
              <>
                <div
                  className="w-24 h-24 rounded-[30px] flex items-center justify-center text-white text-4xl font-display border-4 border-white/80 shadow-xl animate-float-slow"
                  style={{backgroundColor: activeTeam.color}}
                >
                  {formatFaNumber(currentTeamIdx + 1)}
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-extrabold text-purple-200">
                    نوبت اجرای تیم ({formatFaNumber(currentRound)} از {formatFaNumber(config.rounds)})
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl text-[#FFE047]">
                    {activeTeam.name}
                  </h1>
                  <p className="text-sm font-bold text-purple-100">
                    {isDowrPlus
                      ? 'کل زمان برای همین تیم است — تا می‌توانید کلمه برسانید!'
                      : 'فقط با حرکت دست و صورت اجرا کنید — صحبت کردن خطاست!'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startTurn}
                  className="game-btn game-btn-gold w-full max-w-md min-h-[60px] rounded-2xl font-display text-3xl flex items-center justify-center gap-3 cursor-pointer"
                >
                  <Play className="w-7 h-7 fill-current" />
                  <span>
                    {config.threeCardChoice && !config.speedRound && config.mode === 'pantomime'
                      ? 'انتخاب از ۳ کارت'
                      : 'شروع زمان!'}
                  </span>
                </button>
              </>
            )}
          </div>
        )}

        {/* === 3-CARD CHOICE (Pantomime) === */}
        {phase === 'CARD_CHOICE' && (
          <div className="flex-1 flex flex-col justify-center gap-5 animate-card-pop">
            <h2 className="font-display text-3xl sm:text-4xl text-center text-[#FFE047]">
              یک کارت انتخاب کنید!
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {choiceCards.map((card) => {
                const cat = CATEGORY_MAP[card.category];
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => selectChoiceCard(card)}
                    className={`p-6 text-center flex flex-col items-center justify-between gap-4 min-h-[210px] cursor-pointer active:scale-[0.97] transition-transform ${
                      card.difficulty === 1
                        ? 'stage-panel-blue'
                        : card.difficulty === 2
                        ? 'stage-panel-violet'
                        : 'stage-panel-amber'
                    }`}
                  >
                    <span
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-white border-2 border-white/60"
                      style={{backgroundColor: cat.accent}}
                    >
                      <CategoryIcon id={card.category} className="w-7 h-7" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-white/80">{cat.title}</p>
                      <p className="font-display text-3xl text-white mt-1">
                        {DIFFICULTY_LABELS[card.difficulty]}
                      </p>
                    </div>
                    <span className="text-sm font-extrabold text-[#FFE047] tabular-nums">
                      +{formatFaNumber(DIFFICULTY_POINTS[card.difficulty])} امتیاز
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* === ACTIVE PLAYING: LIVE DOWR ROUND TABLE === */}
        {phase === 'PLAYING' && activeWord && isDowrTable && currentSpeakerSeat && currentGuesserSeat && (
          <div className="flex-1 flex flex-col justify-between gap-3">
            {/* Mini Live Scores Strip */}
            <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
              {teams.map((t, idx) => {
                const isActive = t.id === currentSpeakerSeat.teamId;
                return (
                  <div
                    key={t.id}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border-2 text-xs font-extrabold whitespace-nowrap shrink-0 transition-all ${
                      isActive
                        ? 'bg-[#FFE047] border-white text-[#361800] scale-105 shadow-[0_0_14px_rgba(255,224,71,0.55)]'
                        : 'bg-[#1F0F4D]/90 border-purple-400/40 text-white'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0 border border-white/80"
                      style={{backgroundColor: t.color}}
                    />
                    <span>تیم {formatFaNumber(idx + 1)}:</span>
                    <span className="tabular-nums">{formatFaNumber(t.score)}</span>
                  </div>
                );
              })}
            </div>

            {/* LIVE WARM WOODEN ROUND TABLE with Active Word Inside! */}
            <DowrRoundTable
              seats={dowrSeats}
              activeSpeakerSeatIdx={activeSeatIdx}
              activeGuesserSeatIdx={guesserSeatIdx}
              skin={config.tableSkin ?? 'classic_wood'}
              urgent={isDanger}
              centerContent={
                <div
                  key={activeWord.id}
                  className={`w-full max-w-[235px] sm:max-w-[290px] text-center space-y-2 ${
                    shakeWord ? 'animate-gentle-shake' : 'animate-card-pop'
                  }`}
                >
                  <p className="text-[11px] font-extrabold text-[#FFE899] truncate">
                    {CATEGORY_MAP[activeWord.category].shortTitle} · {currentSpeakerSeat.name} ← {currentGuesserSeat.name}
                  </p>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold tabular-nums border border-white/30 bg-[#140836]/80">
                    <span className="text-purple-200">{formatFaNumber(wordElapsedSec)}ث</span>
                    <span className="text-purple-400">·</span>
                    <span className={liveDowrSpeedPts >= 8 ? 'text-[#4CF59F]' : liveDowrSpeedPts >= 4 ? 'text-[#FFE047]' : 'text-rose-300'}>
                      +{formatFaNumber(liveDowrSpeedPts)} امتیاز
                    </span>
                  </div>
                  <h2
                    className="font-display text-2xl sm:text-4xl text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.65)] leading-snug"
                    style={{textWrap: 'balance'}}
                  >
                    {activeWord.text}
                  </h2>
                  {config.showForbiddenWords &&
                    activeWord.forbidden &&
                    activeWord.forbidden.length > 0 && (
                      <div className="rounded-xl bg-rose-950/90 border border-rose-400/70 px-2.5 py-1">
                        <p className="text-[10.5px] font-extrabold text-rose-200 leading-tight">
                          ممنوع: {activeWord.forbidden.join(' · ')}
                        </p>
                      </div>
                    )}
                </div>
              }
            />

            {/* Danger callout bar */}
            {isUrgent && (
              <p className="text-center text-xs sm:text-sm font-black text-rose-200 animate-pulse-danger">
                عجله کنید! اگر زمان تمام شود گوشی دست {currentSpeakerSeat.name} بماند -{formatFaNumber(config.endTimerPenalty ?? 20)} امتیاز می‌خورد!
              </p>
            )}

            {/* Big One-Tap Auto-Advance Thumb Controls */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => recordOutcome('correct')}
                className="game-btn game-btn-green min-h-[70px] rounded-2xl font-display text-lg sm:text-2xl flex flex-col items-center justify-center gap-0.5 cursor-pointer px-1"
              >
                <Check className="w-6 h-6" strokeWidth={3} />
                <span className="leading-tight">صحیح (+{formatFaNumber(liveDowrSpeedPts)})</span>
              </button>

              <button
                type="button"
                onClick={() => recordOutcome('skip')}
                className="game-btn game-btn-violet min-h-[70px] rounded-2xl font-display text-base sm:text-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer px-1"
              >
                <SkipForward className="w-6 h-6" />
                <span>رد کردن</span>
              </button>

              <button
                type="button"
                onClick={() => recordOutcome('foul')}
                className="game-btn game-btn-red min-h-[70px] rounded-2xl font-display text-base sm:text-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer px-1"
              >
                <AlertTriangle className="w-6 h-6" />
                <span>خطا (-{formatFaNumber(config.foulPenalty)})</span>
              </button>
            </div>
          </div>
        )}

        {/* === ACTIVE PLAYING: PANTOMIME & DOWR PLUS === */}
        {phase === 'PLAYING' && activeWord && !isDowrTable && (
          <div className="flex-1 flex flex-col justify-between gap-5">
            <div className="flex flex-col items-center gap-2">
              <CircularTimer
                remainingSec={remainingSec}
                totalSec={config.turnDurationSec}
                accentColor={isDowrPlus ? '#38BDF8' : '#C084FC'}
                size={136}
              />
              <p className="text-xs font-extrabold text-[#FFE899] tabular-nums">
                {activeTeam.name} · امتیاز: {formatFaNumber(activeTeam.score)}
              </p>
            </div>

            <div
              key={activeWord.id}
              className={`stage-panel-gold px-6 py-10 text-center flex flex-col items-center gap-4 ${
                shakeWord ? 'animate-gentle-shake' : 'animate-card-pop'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FFE899]">
                <CategoryIcon id={activeWord.category} className="w-4 h-4" />
                {CATEGORY_MAP[activeWord.category].title} · {DIFFICULTY_LABELS[activeWord.difficulty]}
              </span>
              {isDowrPlus && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold tabular-nums border border-white/25 bg-[#140836]/80">
                  <span className="text-purple-200">{formatFaNumber(wordElapsedSec)}ث</span>
                  <span className="text-purple-400">·</span>
                  <span className={liveDowrSpeedPts >= 8 ? 'text-[#4CF59F]' : liveDowrSpeedPts >= 4 ? 'text-[#FFE047]' : 'text-rose-300'}>
                    +{formatFaNumber(liveDowrSpeedPts)} امتیاز
                  </span>
                </div>
              )}
              <h2 className="font-display text-4xl sm:text-5xl text-white drop-shadow leading-snug">
                {activeWord.text}
              </h2>
              {isDowrPlus && config.showForbiddenWords && activeWord.forbidden && activeWord.forbidden.length > 0 && (
                <div className="rounded-xl bg-rose-950/90 border border-rose-400/70 px-4 py-2">
                  <p className="text-xs font-extrabold text-rose-200">
                    ممنوعه: {activeWord.forbidden.join(' · ')}
                  </p>
                </div>
              )}
              {!isDowrPlus && (
                <p className="text-xs font-bold text-purple-200 inline-flex items-center gap-1">
                  <Lightbulb className="w-4 h-4 text-[#FFE047]" />
                  بدون حرف زدن؛ کلمه را اجرا کن!
                </p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => recordOutcome('correct')}
                className="game-btn game-btn-green min-h-[70px] rounded-2xl font-display text-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer"
              >
                <Check className="w-7 h-7" strokeWidth={3} />
                <span>{isDowrPlus ? `صحیح (+${formatFaNumber(liveDowrSpeedPts)})` : 'صحیح!'}</span>
              </button>
              <button
                type="button"
                disabled={remainingSkips <= 0}
                onClick={() => recordOutcome('skip')}
                className="game-btn game-btn-violet min-h-[70px] rounded-2xl font-display text-lg flex flex-col items-center justify-center gap-0.5 disabled:opacity-40 cursor-pointer"
              >
                <SkipForward className="w-6 h-6" />
                <span>رد ({config.maxSkipsPerTurn >= 99 ? '∞' : formatFaNumber(remainingSkips)})</span>
              </button>
              <button
                type="button"
                onClick={() => recordOutcome('foul')}
                className="game-btn game-btn-red min-h-[70px] rounded-2xl font-display text-lg flex flex-col items-center justify-center gap-0.5 cursor-pointer"
              >
                <AlertTriangle className="w-6 h-6" />
                <span>خطا (-{formatFaNumber(config.foulPenalty)})</span>
              </button>
            </div>
          </div>
        )}

        {/* === BOMB PENALTY ALERT AT 00:00 (DOWR) === */}
        {phase === 'BOMB_ALERT' && bombVictim && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-5 animate-card-pop">
            <div className="stage-panel-pink p-7 sm:p-9 max-w-md w-full space-y-4 border-rose-400">
              <Bomb className="w-20 h-20 text-[#FFE047] mx-auto animate-pulse-danger drop-shadow-[0_0_20px_rgba(244,63,94,0.8)]" />
              <h1 className="font-display text-4xl sm:text-5xl text-white drop-shadow">
                زمان تمام شد!
              </h1>
              <p className="text-base font-extrabold text-rose-100 leading-relaxed">
                هنگام پایان زمان گوشی دست <strong className="text-[#FFE047]">{bombVictim.playerName}</strong> از تیم <strong className="text-[#FFE047]">{bombVictim.teamName}</strong> بود!
              </p>
              <div className="rounded-2xl bg-rose-950/90 border-2 border-rose-400 py-3 px-4 font-display text-3xl text-rose-200 tabular-nums">
                -{formatFaNumber(bombVictim.penalty)} امتیاز جریمه
              </div>
              <button
                type="button"
                onClick={() => setPhase('GAME_OVER')}
                className="game-btn game-btn-gold w-full min-h-[58px] rounded-2xl font-display text-2xl cursor-pointer"
              >
                مشاهده رتبه‌بندی و برنده!
              </button>
            </div>
          </div>
        )}

        {/* === PAUSED === */}
        {phase === 'PAUSED' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 animate-card-pop">
            <h2 className="font-display text-4xl text-[#FFE047]">بازی متوقف شد</h2>
            <p className="text-base font-bold text-purple-100 tabular-nums">
              زمان باقی‌مانده: {formatClockMMSS(remainingSec)}
            </p>
            <button
              type="button"
              onClick={() => setPhase('PLAYING')}
              className="game-btn game-btn-gold w-full max-w-xs min-h-[56px] rounded-2xl font-display text-2xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-6 h-6 fill-current" />
              <span>ادامه بازی</span>
            </button>
          </div>
        )}

        {/* === TURN SUMMARY (Pantomime / Dowr Plus) === */}
        {phase === 'TURN_SUMMARY' && (
          <div className="flex-1 flex flex-col justify-between gap-5 animate-card-pop">
            <div className="text-center space-y-1.5">
              <p className="text-xs font-extrabold text-purple-200">پایان نوبت {activeTeam.name}</p>
              <h2 className="font-display text-4xl text-[#FFE047]">
                {turnLogs.some((l) => l.result === 'correct') ? 'عالی بود!' : 'وقت تمام شد'}
              </h2>
              <p className="text-sm font-extrabold text-white tabular-nums">
                مجموع امتیاز تیم: {formatFaNumber(activeTeam.score)}
              </p>
            </div>
            <div className="stage-panel divide-y divide-purple-500/25 overflow-hidden">
              {turnLogs.map((log) => (
                <div key={log.id} className="px-4 py-3 flex items-center justify-between gap-3 text-sm">
                  <span className="font-extrabold text-white truncate">{log.word}</span>
                  <span
                    className={`font-extrabold tabular-nums shrink-0 ${
                      log.pointsDelta > 0 ? 'text-[#4CF59F]' : 'text-rose-300'
                    }`}
                  >
                    {log.pointsDelta > 0
                      ? `+${formatFaNumber(log.pointsDelta)}`
                      : formatFaNumber(log.pointsDelta)}
                  </span>
                </div>
              ))}
            </div>
            <AdBannerSlot config={adConfig} placement="turn_summary" onOpenAdSettings={onOpenAdSettings} />
            <button
              type="button"
              onClick={advanceNextTurn}
              className="game-btn game-btn-gold w-full min-h-[58px] rounded-2xl font-display text-2xl cursor-pointer"
            >
              {currentTeamIdx + 1 < teams.length || currentRound < config.rounds
                ? 'نوبت تیم بعدی'
                : 'مشاهده برنده نهایی'}
            </button>
          </div>
        )}

        {/* === GAME OVER / GOLDEN TROPHY RANKINGS PODIUM matching screenshots #11 & #12 === */}
        {phase === 'GAME_OVER' && (
          <div className="flex-1 flex flex-col justify-between gap-5 animate-card-pop">
            <div className="stage-panel-gold p-6 sm:p-8 text-center space-y-3 relative overflow-hidden">
              <div className="relative z-10 flex flex-col items-center gap-2">
                <Trophy className="w-16 h-16 text-[#FFE047] drop-shadow-[0_4px_14px_rgba(255,224,71,0.75)] animate-float-slow" />
                <span className="px-3 py-1 rounded-full bg-[#FFE047]/20 border border-[#FFE047] text-[#FFE899] text-xs font-extrabold">
                  قهرمان بازی
                </span>
                <h1 className="font-display text-4xl sm:text-5xl text-transparent bg-clip-text bg-gradient-to-b from-[#FFF7B2] via-[#FFD447] to-[#FF8A00]">
                  {rankedTeams[0]?.name} برنده شد!
                </h1>
                <p className="text-sm font-extrabold text-purple-100 tabular-nums">
                  {formatFaNumber(rankedTeams[0]?.score ?? 0)} امتیاز · {formatFaNumber(rankedTeams[0]?.correctCount ?? 0)} حدس صحیح
                </p>
              </div>
            </div>

            {/* Full Rankings Table (1st, 2nd, 3rd...) */}
            <div className="stage-panel overflow-hidden">
              <div className="px-5 py-3.5 border-b border-purple-500/35 flex items-center justify-between text-xs font-extrabold text-[#FFE899]">
                <span className="inline-flex items-center gap-1.5">
                  <Crown className="w-4 h-4" />
                  رده‌بندی کامل تیم‌ها (رتبه اول تا آخر)
                </span>
                <span>برنده / بازنده</span>
              </div>
              <div className="divide-y divide-purple-500/25">
                {rankedTeams.map((t, idx) => {
                  const isWinner = idx === 0;
                  const rankLabel = ['اول', 'دوم', 'سوم', 'چهارم', 'پنجم'][idx] ?? formatFaNumber(idx + 1);
                  return (
                    <div
                      key={t.id}
                      className={`p-4 flex items-center justify-between gap-3 ${
                        isWinner ? 'bg-[#FFE047]/12' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-9 h-9 rounded-xl font-display text-lg flex items-center justify-center shrink-0 ${
                            isWinner
                              ? 'bg-[#FFE047] text-[#361800]'
                              : idx === 1
                              ? 'bg-slate-200 text-slate-900'
                              : idx === 2
                              ? 'bg-amber-700 text-amber-50'
                              : 'bg-purple-900/80 text-purple-200'
                          }`}
                        >
                          {formatFaNumber(idx + 1)}
                        </span>
                        <PlayerAvatar index={t.avatarIds?.[0] ?? idx} ringColor={t.color} size={40} isLeader={isWinner} />
                        <div className="min-w-0">
                          <p className="font-extrabold text-white truncate">
                            {t.name}
                            <span className="text-[11px] font-bold text-[#FFE899] mr-2">
                              (تیم {rankLabel})
                            </span>
                          </p>
                          <p className="text-[11px] font-semibold text-purple-200/85 tabular-nums">
                            صحیح: {formatFaNumber(t.correctCount)} · خطا: {formatFaNumber(t.foulCount)}
                            {(t.bombPenaltyCount ?? 0) > 0 && ` · جریمه پایان وقت: ${formatFaNumber(t.bombPenaltyCount ?? 0)}`}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`font-display text-2xl tabular-nums shrink-0 ${
                          t.score < 0 ? 'text-rose-300' : isWinner ? 'text-[#FFE047]' : 'text-white'
                        }`}
                      >
                        {formatFaNumber(t.score)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <AdBannerSlot config={adConfig} placement="game_over" onOpenAdSettings={onOpenAdSettings} />

            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={restartMatch}
                className="game-btn game-btn-gold min-h-[56px] rounded-2xl font-display text-2xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" />
                <span>دوباره بازی کن</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="game-btn game-btn-blue min-h-[56px] rounded-2xl font-display text-2xl cursor-pointer"
              >
                بازگشت به منو
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Exit modal */}
      {confirmExit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          onClick={() => setConfirmExit(false)}
        >
          <div
            className="w-full max-w-sm stage-panel p-6 space-y-4 animate-card-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-2xl text-[#FFE047]">خروج از مسابقه؟</h3>
            <p className="text-sm font-medium text-purple-100">
              امتیازهای این دور ذخیره نشده و به صفحه اصلی برمی‌گردید.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmExit(false)}
                className="game-btn game-btn-glass min-h-[46px] rounded-xl font-extrabold text-sm cursor-pointer"
              >
                ادامه بازی
              </button>
              <button
                type="button"
                onClick={onExit}
                className="game-btn game-btn-red min-h-[46px] rounded-xl font-extrabold text-sm cursor-pointer"
              >
                خروج
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
