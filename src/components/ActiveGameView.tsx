import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  Clock,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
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

type Phase = 'TURN_READY' | 'CARD_CHOICE' | 'PLAYING' | 'PAUSED' | 'TURN_SUMMARY' | 'GAME_OVER';

interface ActiveGameViewProps {
  config: GameConfig;
  initialTeams: Team[];
  adConfig: AdConfig;
  onExit: () => void;
  onFinishSave: (record: GameHistoryRecord) => void;
  onOpenAdSettings: () => void;
}

function formatSecondsCompact(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${formatFaNumber(s)} ثانیه`;
  return `${formatFaNumber(m)}:${s.toString().padStart(2, '0').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])}`;
}

export function ActiveGameView({
  config,
  initialTeams,
  adConfig,
  onExit,
  onFinishSave,
  onOpenAdSettings,
}: ActiveGameViewProps) {
  const isDowrClassic = config.mode === 'dowr' && config.dowrSubMode === 'classic_teams';
  const isDowrPlus = config.mode === 'dowr' && config.dowrSubMode === 'dowr_plus';

  const [teams, setTeams] = useState<Team[]>(initialTeams);
  const [phase, setPhase] = useState<Phase>('TURN_READY');
  const [currentRound, setCurrentRound] = useState(1);
  const [currentTeamIdx, setCurrentTeamIdx] = useState(0);
  const [soundOn, setSoundOn] = useState(config.soundEnabled);

  const [choiceCards, setChoiceCards] = useState<WordEntry[]>([]);
  const [activeWord, setActiveWord] = useState<WordEntry | null>(null);
  const [remainingSec, setRemainingSec] = useState(config.turnDurationSec);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [skipsUsedInTurn, setSkipsUsedInTurn] = useState(0);
  const [turnLogs, setTurnLogs] = useState<RoundLog[]>([]);
  const [allLogs, setAllLogs] = useState<RoundLog[]>([]);
  const [shakeWord, setShakeWord] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);

  const usedThisMatchRef = useRef<Set<string>>(new Set());
  const savedHistoryRef = useRef(false);
  const wordStartRemainingRef = useRef<number>(config.turnDurationSec);

  const activeTeam = teams[currentTeamIdx];
  const accentColor = isDowrClassic ? '#F25F16' : isDowrPlus ? '#6D4EF2' : '#6D4EF2';

  useEffect(() => {
    soundEngine.setEnabled(soundOn);
  }, [soundOn]);

  // Speaker & Guesser for Dowr modes (teammates swap roles each round!)
  const speakerInfo = useMemo(() => {
    if (!activeTeam || activeTeam.members.length === 0) return null;
    if (activeTeam.members.length === 1) {
      const nextIdx = (currentTeamIdx + 1) % teams.length;
      return {
        speaker: activeTeam.members[0],
        guesser: teams[nextIdx]?.name ?? 'هم‌تیمی',
      };
    }
    const idx = (currentRound - 1) % activeTeam.members.length;
    const guesserIdx = (idx + 1) % activeTeam.members.length;
    return {
      speaker: activeTeam.members[idx],
      guesser: activeTeam.members[guesserIdx],
    };
  }, [activeTeam, currentRound, currentTeamIdx, teams]);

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
    soundEngine.playTimeUp();
    triggerHaptic([120, 60, 180], config.vibrateEnabled);

    const timeUsed = config.turnDurationSec;
    setTeams((prev) =>
      prev.map((t, i) =>
        i === currentTeamIdx
          ? {
              ...t,
              totalTimeUsedSec: t.totalTimeUsedSec + timeUsed,
              roundsPlayed: t.roundsPlayed + 1,
            }
          : t
      )
    );

    if (activeWord && !config.speedRound) {
      const log: RoundLog = {
        id: `log_${Date.now()}`,
        roundNumber: currentRound,
        teamId: activeTeam.id,
        teamName: activeTeam.name,
        speakerName: speakerInfo?.speaker,
        word: activeWord.text,
        category: activeWord.category,
        difficulty: activeWord.difficulty,
        result: 'timeout',
        pointsDelta: 0,
        timeUsedSec: timeUsed,
      };
      setTurnLogs((prev) => [...prev, log]);
      setAllLogs((prev) => [...prev, log]);
    }
    setPhase('TURN_SUMMARY');
  }, [activeTeam, activeWord, config, currentRound, currentTeamIdx, speakerInfo]);

  // Timer interval: count-UP stopwatch for Dowr Classic; count-DOWN for Dowr Plus & Pantomime
  useEffect(() => {
    if (phase !== 'PLAYING') return;

    if (isDowrClassic) {
      const timer = window.setInterval(() => {
        setElapsedSec((prev) => prev + 1);
      }, 1000);
      return () => window.clearInterval(timer);
    }

    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setTimeout(() => handleTimeUp(), 0);
          return 0;
        }
        if (prev <= 11) {
          soundEngine.playTick(prev <= 6);
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, isDowrClassic, handleTimeUp]);

  // Authentic ranking:
  // - Dowr Classic: LEAST total time wins!
  // - Dowr Plus & Pantomime: HIGHEST score / correct count wins (tie-breaker: least total time).
  const rankedTeams = useMemo(() => {
    if (isDowrClassic) {
      return [...teams].sort((a, b) => {
        if (a.totalTimeUsedSec !== b.totalTimeUsedSec) {
          return a.totalTimeUsedSec - b.totalTimeUsedSec;
        }
        return b.correctCount - a.correctCount;
      });
    }
    return [...teams].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
      return a.totalTimeUsedSec - b.totalTimeUsedSec;
    });
  }, [teams, isDowrClassic]);

  useEffect(() => {
    if (phase !== 'GAME_OVER' || savedHistoryRef.current) return;
    savedHistoryRef.current = true;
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
    setElapsedSec(0);
    setRemainingSec(config.turnDurationSec);
    wordStartRemainingRef.current = config.turnDurationSec;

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

    const w = drawNextWord();
    setActiveWord(w);
    soundEngine.playStart();
    triggerHaptic(40, config.vibrateEnabled);
    setPhase('PLAYING');
  };

  const selectChoiceCard = (card: WordEntry) => {
    usedThisMatchRef.current.add(card.id);
    if (config.avoidRepeats) markWordSeen(card.id);
    setActiveWord(card);
    setRemainingSec(config.turnDurationSec);
    wordStartRemainingRef.current = config.turnDurationSec;
    soundEngine.playStart();
    triggerHaptic(40, config.vibrateEnabled);
    setPhase('PLAYING');
  };

  const advanceNextTurn = useCallback(() => {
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
  }, [currentRound, currentTeamIdx, teams.length, config.rounds]);

  const recordOutcome = (result: 'correct' | 'skip' | 'foul') => {
    if (!activeWord || phase !== 'PLAYING') return;

    // --- DOWR CLASSIC: Stopwatch counts UP, least total time wins! ---
    if (isDowrClassic) {
      const wordTime = Math.max(1, elapsedSec);

      if (result === 'skip') {
        if (skipsUsedInTurn >= config.maxSkipsPerTurn) return;
        soundEngine.playSkip();
        setSkipsUsedInTurn((s) => s + 1);
        const penaltySec = config.foulPenalty;

        const log: RoundLog = {
          id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          roundNumber: currentRound,
          teamId: activeTeam.id,
          teamName: activeTeam.name,
          speakerName: speakerInfo?.speaker,
          word: activeWord.text,
          category: activeWord.category,
          difficulty: activeWord.difficulty,
          result: 'skip',
          pointsDelta: penaltySec, // stored as +seconds penalty for display
          timeUsedSec: penaltySec,
        };
        setTurnLogs((prev) => [...prev, log]);
        setAllLogs((prev) => [...prev, log]);
        setTeams((prev) =>
          prev.map((t, i) =>
            i === currentTeamIdx
              ? {
                  ...t,
                  skipCount: t.skipCount + 1,
                  totalTimeUsedSec: t.totalTimeUsedSec + penaltySec,
                }
              : t
          )
        );
        setActiveWord(drawNextWord());
        return;
      }

      if (result === 'foul') {
        soundEngine.playFoul();
        triggerHaptic([80, 40, 80], config.vibrateEnabled);
        setShakeWord(true);
        window.setTimeout(() => setShakeWord(false), 300);

        const totalWithPenalty = wordTime + config.foulPenalty;
        const log: RoundLog = {
          id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          roundNumber: currentRound,
          teamId: activeTeam.id,
          teamName: activeTeam.name,
          speakerName: speakerInfo?.speaker,
          word: activeWord.text,
          category: activeWord.category,
          difficulty: activeWord.difficulty,
          result: 'foul',
          pointsDelta: config.foulPenalty,
          timeUsedSec: totalWithPenalty,
        };
        setTurnLogs((prev) => [...prev, log]);
        setAllLogs((prev) => [...prev, log]);
        setTeams((prev) =>
          prev.map((t, i) =>
            i === currentTeamIdx
              ? {
                  ...t,
                  foulCount: t.foulCount + 1,
                  totalTimeUsedSec: t.totalTimeUsedSec + totalWithPenalty,
                  roundsPlayed: t.roundsPlayed + 1,
                }
              : t
          )
        );
        setPhase('TURN_SUMMARY');
        return;
      }

      // Correct in Dowr Classic! Save elapsed time & pass immediately to next team!
      soundEngine.playCorrect();
      triggerHaptic(55, config.vibrateEnabled);

      const log: RoundLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        roundNumber: currentRound,
        teamId: activeTeam.id,
        teamName: activeTeam.name,
        speakerName: speakerInfo?.speaker,
        word: activeWord.text,
        category: activeWord.category,
        difficulty: activeWord.difficulty,
        result: 'correct',
        pointsDelta: 0,
        timeUsedSec: wordTime,
      };
      setTurnLogs((prev) => [...prev, log]);
      setAllLogs((prev) => [...prev, log]);
      setTeams((prev) =>
        prev.map((t, i) =>
          i === currentTeamIdx
            ? {
                ...t,
                score: t.score + 1,
                correctCount: t.correctCount + 1,
                totalTimeUsedSec: t.totalTimeUsedSec + wordTime,
                roundsPlayed: t.roundsPlayed + 1,
              }
            : t
        )
      );
      setPhase('TURN_SUMMARY');
      return;
    }

    // --- DOWR PLUS & PANTOMIME (Count-Down Timer) ---
    const spentOnWord = Math.max(1, wordStartRemainingRef.current - remainingSec);

    if (result === 'skip') {
      if (skipsUsedInTurn >= config.maxSkipsPerTurn) return;
      soundEngine.playSkip();
      setSkipsUsedInTurn((s) => s + 1);

      const log: RoundLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        roundNumber: currentRound,
        teamId: activeTeam.id,
        teamName: activeTeam.name,
        speakerName: speakerInfo?.speaker,
        word: activeWord.text,
        category: activeWord.category,
        difficulty: activeWord.difficulty,
        result: 'skip',
        pointsDelta: 0,
        timeUsedSec: spentOnWord,
      };
      setTurnLogs((prev) => [...prev, log]);
      setAllLogs((prev) => [...prev, log]);
      setTeams((prev) =>
        prev.map((t, i) => (i === currentTeamIdx ? {...t, skipCount: t.skipCount + 1} : t))
      );

      setActiveWord(drawNextWord());
      wordStartRemainingRef.current = remainingSec;
      return;
    }

    if (result === 'foul') {
      soundEngine.playFoul();
      triggerHaptic([80, 40, 80], config.vibrateEnabled);
      setShakeWord(true);
      window.setTimeout(() => setShakeWord(false), 300);

      const penalty = config.foulPenalty;
      const log: RoundLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        roundNumber: currentRound,
        teamId: activeTeam.id,
        teamName: activeTeam.name,
        speakerName: speakerInfo?.speaker,
        word: activeWord.text,
        category: activeWord.category,
        difficulty: activeWord.difficulty,
        result: 'foul',
        pointsDelta: -penalty,
        timeUsedSec: spentOnWord,
      };
      setTurnLogs((prev) => [...prev, log]);
      setAllLogs((prev) => [...prev, log]);
      setTeams((prev) =>
        prev.map((t, i) =>
          i === currentTeamIdx
            ? {...t, score: Math.max(0, t.score - penalty), foulCount: t.foulCount + 1}
            : t
        )
      );

      if (config.speedRound) {
        setActiveWord(drawNextWord());
        wordStartRemainingRef.current = remainingSec;
      } else {
        const totalElapsed = config.turnDurationSec - remainingSec;
        setTeams((prev) =>
          prev.map((t, i) =>
            i === currentTeamIdx
              ? {
                  ...t,
                  totalTimeUsedSec: t.totalTimeUsedSec + totalElapsed,
                  roundsPlayed: t.roundsPlayed + 1,
                }
              : t
          )
        );
        setPhase('TURN_SUMMARY');
      }
      return;
    }

    // Correct!
    soundEngine.playCorrect();
    triggerHaptic(55, config.vibrateEnabled);

    const basePts = config.mode === 'dowr' ? 1 : DIFFICULTY_POINTS[activeWord.difficulty];
    const timeBonus =
      !config.speedRound && config.mode === 'pantomime'
        ? Math.floor((remainingSec / config.turnDurationSec) * 2)
        : 0;
    const pts = basePts + timeBonus;

    const log: RoundLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      roundNumber: currentRound,
      teamId: activeTeam.id,
      teamName: activeTeam.name,
      speakerName: speakerInfo?.speaker,
      word: activeWord.text,
      category: activeWord.category,
      difficulty: activeWord.difficulty,
      result: 'correct',
      pointsDelta: pts,
      timeUsedSec: spentOnWord,
    };
    setTurnLogs((prev) => [...prev, log]);
    setAllLogs((prev) => [...prev, log]);

    if (config.speedRound) {
      setTeams((prev) =>
        prev.map((t, i) =>
          i === currentTeamIdx
            ? {...t, score: t.score + pts, correctCount: t.correctCount + 1}
            : t
        )
      );
      setActiveWord(drawNextWord());
      wordStartRemainingRef.current = remainingSec;
    } else {
      const totalElapsed = Math.max(1, config.turnDurationSec - remainingSec);
      setTeams((prev) =>
        prev.map((t, i) =>
          i === currentTeamIdx
            ? {
                ...t,
                score: t.score + pts,
                correctCount: t.correctCount + 1,
                totalTimeUsedSec: t.totalTimeUsedSec + totalElapsed,
                roundsPlayed: t.roundsPlayed + 1,
              }
            : t
        )
      );
      setPhase('TURN_SUMMARY');
    }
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
        totalTimeUsedSec: 0,
        roundsPlayed: 0,
      }))
    );
    setCurrentRound(1);
    setCurrentTeamIdx(0);
    setTurnLogs([]);
    setAllLogs([]);
    setActiveWord(null);
    setElapsedSec(0);
    setRemainingSec(config.turnDurationSec);
    setPhase('TURN_READY');
  };

  const remainingSkips = Math.max(0, config.maxSkipsPerTurn - skipsUsedInTurn);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#EDF6FF] dark:bg-[#10172A]">
      {/* Playful Game Top HUD */}
      <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#151E34]/95 backdrop-blur-md border-b-2 border-[#D5E6FA] dark:border-[#243252] px-4">
        <div className="max-w-4xl mx-auto h-full flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => (phase === 'GAME_OVER' ? onExit() : setConfirmExit(true))}
            className="game-btn game-btn-slate w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer"
            aria-label="خروج از مسابقه"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center min-w-0">
            <p className="font-display text-lg text-[#162238] dark:text-white truncate inline-flex items-center gap-1.5">
              {isDowrClassic ? (
                <>
                  <Timer className="w-4 h-4 text-[#F25F16]" />
                  <span>دُور کلاسیک</span>
                </>
              ) : isDowrPlus ? (
                <>
                  <Zap className="w-4 h-4 text-[#6D4EF2]" />
                  <span>دُور پلاس</span>
                </>
              ) : (
                <span>پانتومیم (ادابازی)</span>
              )}
            </p>
            <p className="text-[11px] font-bold text-[#5C7194] dark:text-slate-400 tabular-nums">
              راند {formatFaNumber(currentRound)} از {formatFaNumber(config.rounds)}
              {phase !== 'GAME_OVER' && activeTeam ? ` · ${activeTeam.name}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              className="game-btn game-btn-slate w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer"
              aria-label={soundOn ? 'قطع صدا' : 'وصل صدا'}
            >
              {soundOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
            {(phase === 'PLAYING' || phase === 'PAUSED') && (
              <button
                type="button"
                onClick={() => setPhase((p) => (p === 'PLAYING' ? 'PAUSED' : 'PLAYING'))}
                className="game-btn game-btn-slate w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer"
                aria-label={phase === 'PAUSED' ? 'ادامه بازی' : 'توقف موقت'}
              >
                {phase === 'PAUSED' ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Arena */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 flex flex-col justify-between gap-6">
        {/* TURN READY */}
        {phase === 'TURN_READY' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 animate-card-pop">
            <div
              className="w-24 h-24 rounded-[30px] flex items-center justify-center text-white text-4xl font-display shadow-[0_7px_0_rgba(0,0,0,0.2)] border-4 border-white dark:border-[#19233D] animate-float-slow"
              style={{backgroundColor: activeTeam.color}}
            >
              {formatFaNumber(currentTeamIdx + 1)}
            </div>

            <div className="space-y-2 max-w-md">
              <p className="text-xs font-extrabold text-[#5C7194] dark:text-slate-400">
                گوشی را بدهید به تیم
              </p>
              <h1 className="font-display text-4xl sm:text-5xl text-[#162238] dark:text-white">
                {activeTeam.name}
              </h1>
              {config.mode === 'dowr' && speakerInfo ? (
                <div className="game-card bg-[#FFF5EE] dark:bg-[#2F1E16] border-[#FFD3B8] dark:border-[#633822] border-b-[#F25F16] px-4 py-3 text-sm font-bold text-[#162238] dark:text-white inline-flex items-center gap-2 mt-1">
                  <span>گوینده: {speakerInfo.speaker}</span>
                  <ArrowLeftRight className="w-4 h-4 text-[#F25F16]" />
                  <span>حدس‌زننده: {speakerInfo.guesser}</span>
                </div>
              ) : (
                <p className="text-sm font-semibold text-[#4E6180] dark:text-slate-300 pt-1">
                  فقط با حرکت دست و صورت اجرا کن — صحبت کردن خطاست!
                </p>
              )}
              {isDowrClassic && (
                <p className="text-xs font-bold text-[#D94F0D] dark:text-[#FF9D66]">
                  تایمر از صفر شروع می‌شود؛ سریع برسان تا زمان کل تیم کم بماند!
                </p>
              )}
              {isDowrPlus && (
                <p className="text-xs font-bold text-[#5D3CE0] dark:text-[#A894FF]">
                  {formatFaNumber(config.turnDurationSec)} ثانیه زمان دارید؛ بیشترین کلمه را توضیح بدهید!
                </p>
              )}
            </div>

            {/* Mini Scoreboard */}
            <div className="w-full max-w-md game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#98B9E6] divide-y divide-[#EDF5FF] dark:divide-[#243252] overflow-hidden">
              {rankedTeams.map((t, idx) => (
                <div key={t.id} className="px-4 py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-[#EDF5FF] dark:bg-[#243252] text-xs font-extrabold tabular-nums text-[#1F7AE0] dark:text-[#7EC1FF] flex items-center justify-center shrink-0">
                      {formatFaNumber(idx + 1)}
                    </span>
                    <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{backgroundColor: t.color}} />
                    <span className="font-extrabold text-[#162238] dark:text-white truncate">{t.name}</span>
                  </div>
                  <span className="font-extrabold tabular-nums text-[#162238] dark:text-slate-100 shrink-0">
                    {isDowrClassic
                      ? formatSecondsCompact(t.totalTimeUsedSec)
                      : `${formatFaNumber(t.score)} امتیاز`}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={startTurn}
              className={`game-btn w-full max-w-md min-h-[60px] rounded-2xl font-display text-2xl flex items-center justify-center gap-2.5 cursor-pointer ${
                isDowrClassic ? 'game-btn-orange' : 'game-btn-violet'
              }`}
            >
              <Play className="w-6 h-6 fill-current" />
              <span>
                {config.threeCardChoice && !config.speedRound && config.mode === 'pantomime'
                  ? 'مشاهده ۳ کارت انتخابی'
                  : isDowrClassic
                  ? 'آماده‌ام، کرنومتر را شروع کن!'
                  : 'آماده‌ام، شروع زمان!'}
              </span>
            </button>
          </div>
        )}

        {/* 3-CARD DIFFICULTY CHOICE (Pantomime) */}
        {phase === 'CARD_CHOICE' && (
          <div className="flex-1 flex flex-col justify-center gap-6 animate-card-pop">
            <div className="text-center space-y-1.5">
              <h2 className="font-display text-3xl sm:text-4xl text-[#162238] dark:text-white">
                یکی از ۳ کارت را انتخاب کن!
              </h2>
              <p className="text-sm font-semibold text-[#4E6180] dark:text-slate-300">
                گوشی را طوری بگیر که هم‌تیمی‌ها صفحه را نبینند
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              {choiceCards.map((card) => {
                const cat = CATEGORY_MAP[card.category];
                const borderClass =
                  card.difficulty === 1
                    ? 'border-[#8CE6BC] border-b-[#12B066]'
                    : card.difficulty === 2
                    ? 'border-[#FFE082] border-b-[#F5B100]'
                    : 'border-[#FFA8A8] border-b-[#E03A3A]';
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => selectChoiceCard(card)}
                    className={`game-card bg-white dark:bg-[#19233D] ${borderClass} p-6 text-center flex flex-col items-center justify-between gap-4 min-h-[220px] transition-transform cursor-pointer active:translate-y-1`}
                  >
                    <span
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-md"
                      style={{backgroundColor: cat.accent}}
                    >
                      <CategoryIcon id={card.category} className="w-7 h-7" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#5C7194] dark:text-slate-400">
                        {cat.title}
                      </p>
                      <p className="font-display text-2xl text-[#162238] dark:text-white mt-1">
                        {DIFFICULTY_LABELS[card.difficulty]}
                      </p>
                    </div>
                    <span className="text-sm font-extrabold tabular-nums text-[#6D4EF2] dark:text-[#A894FF]">
                      {formatFaNumber(DIFFICULTY_POINTS[card.difficulty])} امتیاز + جایزه زمان
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ACTIVE PLAYING */}
        {phase === 'PLAYING' && activeWord && (
          <div className="flex-1 flex flex-col justify-between gap-5">
            {/* Timer & Stats */}
            <div className="flex flex-col items-center gap-2.5">
              <CircularTimer
                remainingSec={isDowrClassic ? elapsedSec : remainingSec}
                totalSec={isDowrClassic ? 60 : config.turnDurationSec}
                accentColor={accentColor}
                size={140}
                countUp={isDowrClassic}
              />
              {config.mode === 'dowr' && speakerInfo && (
                <p className="text-xs font-extrabold text-[#162238] dark:text-slate-200">
                  گوینده: {speakerInfo.speaker} · حدس‌زننده: {speakerInfo.guesser}
                </p>
              )}
              <div className="flex items-center gap-3 text-xs font-bold text-[#5C7194] dark:text-slate-400 tabular-nums">
                {isDowrClassic ? (
                  <>
                    <span>زمان قبلی تیم: {formatSecondsCompact(activeTeam.totalTimeUsedSec)}</span>
                    <span aria-hidden="true">·</span>
                    <span>درست: {formatFaNumber(activeTeam.correctCount)}</span>
                  </>
                ) : (
                  <>
                    <span>امتیاز فعلی: {formatFaNumber(activeTeam.score)}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      درست این دور: {formatFaNumber(turnLogs.filter((l) => l.result === 'correct').length)}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Chunky Word Card */}
            <div
              key={activeWord.id}
              className={`game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] ${
                isDowrClassic ? 'border-b-[#F25F16]' : 'border-b-[#6D4EF2]'
              } px-6 py-9 sm:py-12 text-center flex flex-col items-center justify-center gap-4 ${
                shakeWord ? 'animate-gentle-shake' : 'animate-card-pop'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#5C7194] dark:text-slate-400">
                <span
                  className="inline-flex items-center gap-1"
                  style={{color: CATEGORY_MAP[activeWord.category].accent}}
                >
                  <CategoryIcon id={activeWord.category} className="w-4 h-4" />
                  {CATEGORY_MAP[activeWord.category].title}
                </span>
                <span aria-hidden="true">·</span>
                <span>{DIFFICULTY_LABELS[activeWord.difficulty]}</span>
                {config.mode === 'pantomime' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums text-[#6D4EF2] dark:text-[#A894FF]">
                      {formatFaNumber(DIFFICULTY_POINTS[activeWord.difficulty])} امتیاز
                    </span>
                  </>
                )}
              </div>

              <h2
                className="font-display text-4xl sm:text-5xl text-[#162238] dark:text-white leading-snug max-w-2xl"
                style={{textWrap: 'balance'}}
              >
                {activeWord.text}
              </h2>

              {config.mode === 'dowr' &&
                config.showForbiddenWords &&
                activeWord.forbidden &&
                activeWord.forbidden.length > 0 && (
                  <div className="w-full max-w-md rounded-2xl bg-[#FFF0EE] dark:bg-[#3A1E1E] border-2 border-[#FFBEB8] dark:border-[#6B3030] px-4 py-2.5">
                    <p className="text-xs font-extrabold text-[#D63636] dark:text-[#FF9191]">
                      ممنوعه (نگویید): {activeWord.forbidden.join(' · ')}
                    </p>
                  </div>
                )}

              {config.mode === 'dowr' && (
                <p className="text-xs font-semibold text-[#5C7194] dark:text-slate-400">
                  صحبت کردن آزاده — فقط خود کلمه و ریشه‌اش رو نگو!
                </p>
              )}
            </div>

            {/* Chunky 3D Thumb-Zone Action Buttons */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
              <button
                type="button"
                onClick={() => recordOutcome('correct')}
                className="game-btn game-btn-green min-h-[72px] rounded-2xl font-display text-lg sm:text-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer px-1"
              >
                <Check className="w-7 h-7" strokeWidth={3} />
                <span>{isDowrClassic ? 'صحیح! پاس' : 'صحیح'}</span>
              </button>

              <button
                type="button"
                disabled={remainingSkips <= 0}
                onClick={() => recordOutcome('skip')}
                className="game-btn game-btn-yellow min-h-[72px] rounded-2xl font-display text-base sm:text-lg flex flex-col items-center justify-center gap-0.5 disabled:opacity-40 cursor-pointer px-1"
              >
                <SkipForward className="w-6 h-6" />
                <span>
                  {isDowrClassic
                    ? `تعویض (+${formatFaNumber(config.foulPenalty)}ث)`
                    : `رد (${config.maxSkipsPerTurn >= 99 ? '∞' : formatFaNumber(remainingSkips)})`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => recordOutcome('foul')}
                className="game-btn game-btn-red min-h-[72px] rounded-2xl font-display text-base sm:text-lg flex flex-col items-center justify-center gap-0.5 cursor-pointer px-1"
              >
                <AlertTriangle className="w-6 h-6" />
                <span>
                  {isDowrClassic
                    ? `خطا (+${formatFaNumber(config.foulPenalty)}ث)`
                    : `خطا ${config.foulPenalty > 0 ? `(-${formatFaNumber(config.foulPenalty)})` : ''}`}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* PAUSED */}
        {phase === 'PAUSED' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 animate-card-pop">
            <h2 className="font-display text-4xl text-[#162238] dark:text-white">بازی متوقف شد</h2>
            <p className="text-sm font-bold text-[#4E6180] dark:text-slate-300 tabular-nums">
              {isDowrClassic
                ? `زمان سپری‌شده: ${formatFaNumber(elapsedSec)} ثانیه`
                : `زمان باقی‌مانده: ${formatFaNumber(remainingSec)} ثانیه`}
            </p>
            <button
              type="button"
              onClick={() => setPhase('PLAYING')}
              className={`game-btn w-full max-w-xs min-h-[56px] rounded-2xl font-display text-2xl flex items-center justify-center gap-2 cursor-pointer ${
                isDowrClassic ? 'game-btn-orange' : 'game-btn-violet'
              }`}
            >
              <Play className="w-6 h-6 fill-current" />
              <span>ادامه بازی</span>
            </button>
          </div>
        )}

        {/* TURN SUMMARY */}
        {phase === 'TURN_SUMMARY' && (
          <div className="flex-1 flex flex-col justify-between gap-6 animate-card-pop">
            <div className="text-center space-y-2 pt-2">
              <p className="text-xs font-extrabold text-[#5C7194] dark:text-slate-400">
                پایان نوبت {activeTeam.name}
              </p>
              <h2 className="font-display text-4xl text-[#162238] dark:text-white">
                {turnLogs.some((l) => l.result === 'correct') ? 'آفرین! عالی بود' : 'نوبت تمام شد'}
              </h2>
              <p className="text-sm font-bold text-[#4E6180] dark:text-slate-300 tabular-nums">
                {isDowrClassic ? (
                  <>
                    زمان کل {activeTeam.name}:{' '}
                    <strong className="text-[#F25F16]">
                      {formatSecondsCompact(activeTeam.totalTimeUsedSec)}
                    </strong>
                  </>
                ) : (
                  <>
                    مجموع امتیاز {activeTeam.name}:{' '}
                    <strong className="text-[#6D4EF2] dark:text-[#A894FF]">
                      {formatFaNumber(activeTeam.score)} امتیاز
                    </strong>
                  </>
                )}
              </p>
            </div>

            <div className="game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#98B9E6] divide-y divide-[#EDF5FF] dark:divide-[#243252] overflow-hidden">
              {turnLogs.length === 0 ? (
                <p className="p-6 text-center text-sm font-semibold text-[#5C7194] dark:text-slate-400">
                  کلمه‌ای در این نوبت ثبت نشد.
                </p>
              ) : (
                turnLogs.map((log) => (
                  <div key={log.id} className="px-4 py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#162238] dark:text-white truncate">
                        {log.word}
                      </p>
                      <p className="text-xs font-semibold text-[#5C7194] dark:text-slate-400">
                        {CATEGORY_MAP[log.category].shortTitle} ·{' '}
                        {log.result === 'correct'
                          ? 'صحیح'
                          : log.result === 'skip'
                          ? 'تعویض شد'
                          : log.result === 'foul'
                          ? 'خطا'
                          : 'پایان زمان'}
                      </p>
                    </div>
                    {isDowrClassic ? (
                      <span
                        className={`text-sm font-extrabold tabular-nums shrink-0 ${
                          log.result === 'correct' ? 'text-[#12B066]' : 'text-[#E03A3A]'
                        }`}
                      >
                        {formatSecondsCompact(log.timeUsedSec)}
                      </span>
                    ) : (
                      <span
                        className={`text-sm font-extrabold tabular-nums shrink-0 ${
                          log.pointsDelta > 0
                            ? 'text-[#12B066]'
                            : log.pointsDelta < 0
                            ? 'text-[#E03A3A]'
                            : 'text-slate-400'
                        }`}
                      >
                        {log.pointsDelta > 0
                          ? `+${formatFaNumber(log.pointsDelta)}`
                          : formatFaNumber(log.pointsDelta)}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>

            <AdBannerSlot
              config={adConfig}
              placement="turn_summary"
              onOpenAdSettings={onOpenAdSettings}
            />

            <button
              type="button"
              onClick={advanceNextTurn}
              className={`game-btn w-full min-h-[58px] rounded-2xl font-display text-2xl cursor-pointer ${
                isDowrClassic ? 'game-btn-orange' : 'game-btn-violet'
              }`}
            >
              {currentTeamIdx + 1 < teams.length || currentRound < config.rounds
                ? 'پاس گوشی به تیم بعدی'
                : 'مشاهده سکو و برنده نهایی'}
            </button>
          </div>
        )}

        {/* GAME OVER / PLAYFUL VICTORY PODIUM */}
        {phase === 'GAME_OVER' && (
          <div className="flex-1 flex flex-col justify-between gap-6 animate-card-pop">
            <div className="game-card bg-gradient-to-br from-[#FFD447] via-[#FFB703] to-[#F28C00] border-[#FFE899] border-b-[#B86A00] text-[#3D2600] p-6 sm:p-8 text-center space-y-3">
              <Trophy className="w-16 h-16 text-white drop-shadow-[0_4px_0_rgba(184,106,0,0.6)] mx-auto animate-float-slow" />
              <p className="text-xs font-extrabold tracking-wide uppercase">
                {isDowrClassic ? 'قهرمان کمترین زمان (دُور کلاسیک)' : 'قهرمان مسابقه'}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl text-white drop-shadow-[0_3px_0_rgba(145,76,0,0.55)]">
                {rankedTeams[0]?.name}
              </h1>
              <p className="text-sm font-extrabold tabular-nums">
                {isDowrClassic
                  ? `زمان کل: ${formatSecondsCompact(rankedTeams[0]?.totalTimeUsedSec ?? 0)} · ${formatFaNumber(rankedTeams[0]?.correctCount ?? 0)} درست`
                  : `${formatFaNumber(rankedTeams[0]?.score ?? 0)} امتیاز · ${formatFaNumber(rankedTeams[0]?.correctCount ?? 0)} حدس درست`}
              </p>
            </div>

            <div className="game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#98B9E6] overflow-hidden">
              <div className="px-5 py-3.5 border-b-2 border-[#EDF5FF] dark:border-[#243252] text-xs font-extrabold text-[#5C7194] dark:text-slate-400">
                {isDowrClassic
                  ? 'جدول نهایی دُور کلاسیک (کمترین زمان کل برنده است)'
                  : 'جدول نهایی امتیازات'}
              </div>
              <div className="divide-y divide-[#EDF5FF] dark:divide-[#243252]">
                {rankedTeams.map((t, idx) => {
                  const widthPct = isDowrClassic
                    ? (() => {
                        const worst = Math.max(1, ...rankedTeams.map((x) => x.totalTimeUsedSec));
                        return Math.max(12, Math.round((t.totalTimeUsedSec / worst) * 100));
                      })()
                    : (() => {
                        const maxScore = Math.max(1, rankedTeams[0]?.score ?? 1);
                        return Math.max(10, Math.round((Math.max(0, t.score) / maxScore) * 100));
                      })();

                  return (
                    <div key={t.id} className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-xl text-xs font-extrabold tabular-nums flex items-center justify-center shrink-0 ${
                              idx === 0
                                ? 'bg-[#FFD447] text-[#3D2600]'
                                : 'bg-[#EDF5FF] dark:bg-[#243252] text-[#162238] dark:text-white'
                            }`}
                          >
                            {formatFaNumber(idx + 1)}
                          </span>
                          <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{backgroundColor: t.color}} />
                          <span className="font-extrabold text-[#162238] dark:text-white truncate">
                            {t.name}
                          </span>
                        </div>
                        <span className="text-base font-display text-[#162238] dark:text-white tabular-nums shrink-0">
                          {isDowrClassic
                            ? formatSecondsCompact(t.totalTimeUsedSec)
                            : `${formatFaNumber(t.score)} امتیاز`}
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#EDF5FF] dark:bg-[#243252] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{width: `${widthPct}%`, backgroundColor: t.color}}
                        />
                      </div>
                      <div className="flex items-center gap-3 text-[11px] font-bold text-[#5C7194] dark:text-slate-400 tabular-nums">
                        <span>درست: {formatFaNumber(t.correctCount)}</span>
                        <span>·</span>
                        <span>خطا: {formatFaNumber(t.foulCount)}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          زمان: {formatSecondsCompact(t.totalTimeUsedSec)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <AdBannerSlot
              config={adConfig}
              placement="game_over"
              onOpenAdSettings={onOpenAdSettings}
            />

            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={restartMatch}
                className={`game-btn min-h-[56px] rounded-2xl font-display text-xl flex items-center justify-center gap-2 cursor-pointer ${
                  isDowrClassic ? 'game-btn-orange' : 'game-btn-violet'
                }`}
              >
                <RotateCcw className="w-5 h-5" />
                <span>بازی مجدد با همین تیم‌ها</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="game-btn game-btn-slate min-h-[56px] rounded-2xl font-display text-xl cursor-pointer"
              >
                بازگشت به خانه
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Confirm Exit Modal */}
      {confirmExit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmExit(false)}
        >
          <div
            className="w-full max-w-sm game-card bg-white dark:bg-[#19233D] border-[#D5E6FA] dark:border-[#2C3E66] border-b-[#98B9E6] p-6 space-y-4 shadow-xl animate-card-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-2xl text-[#162238] dark:text-white">
              خروج از مسابقه فعلی؟
            </h3>
            <p className="text-sm font-medium text-[#4E6180] dark:text-slate-300">
              امتیازها و زمان‌های این دور ذخیره نشده و به صفحه اصلی برمی‌گردید.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmExit(false)}
                className="game-btn game-btn-slate min-h-[48px] rounded-xl font-extrabold text-sm cursor-pointer"
              >
                ادامه بازی
              </button>
              <button
                type="button"
                onClick={onExit}
                className="game-btn game-btn-red min-h-[48px] rounded-xl font-extrabold text-sm cursor-pointer"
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
