import {
  AlertTriangle,
  Check,
  Crown,
  Lightbulb,
  Music,
  Play,
  RotateCcw,
  SkipForward,
  Timer,
} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {CATEGORY_MAP, DIFFICULTY_LABELS, DIFFICULTY_POINTS} from '../data/categories';
import {
  drawRandomWord,
  formatFaNumber,
  markWordSeen,
} from '../data/wordBank';
import type {AdConfig, CategoryId, Difficulty, GameConfig, GameHistoryRecord, RoundLog, Team, WordEntry} from '../types';
import {soundEngine, triggerHaptic} from '../utils/sound';
import {AdBannerSlot} from './AdBannerSlot';
import {CategoryIcon, GlossyCategoryBadge} from './CategoryIcon';
import {CircularTimer} from './CircularTimer';
import {buildDowrTableSeats, DowrRoundTable} from './DowrRoundTable';
import {JewelFrame, type JewelFrameTone} from './JewelFrame';
import {PlayerAvatar} from './PlayerAvatar';

type Phase = 'TURN_READY' | 'CARD_CHOICE' | 'WORD_PREVIEW' | 'PLAYING' | 'PAUSED' | 'BOMB_ALERT' | 'TURN_SUMMARY' | 'GAME_OVER';

const RANK_BAR_CLASSES = [
  'bg-gradient-to-l from-[#1D68E6] via-[#1D4ED8] to-[#0F2764] border-[#FACC15]',
  'bg-gradient-to-l from-[#DB2777] via-[#BE185D] to-[#700B38] border-[#FBCFE8]',
  'bg-gradient-to-l from-[#D97706] via-[#B45309] to-[#652B06] border-[#FDE68A]',
  'bg-gradient-to-l from-[#7C3AED] via-[#5B21B6] to-[#340C62] border-[#DDD6FE]',
  'bg-gradient-to-l from-[#059669] via-[#047857] to-[#042F2E] border-[#A7F3D0]',
];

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

  const [selectedChoiceCategory, setSelectedChoiceCategory] = useState<CategoryId>('general');
  const [selectedChoiceDifficulty, setSelectedChoiceDifficulty] = useState<Difficulty>(1);
  const [wordSwapsUsed, setWordSwapsUsed] = useState(0); // Max 1 swap per turn in Pantomime (-1 pt!)
  const [activeWord, setActiveWord] = useState<WordEntry | null>(null);
  const [remainingSec, setRemainingSec] = useState(config.turnDurationSec);
  const [wordElapsedSec, setWordElapsedSec] = useState(0);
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
      wordLengthTier: config.wordLengthTier,
      avoidRepeats: config.avoidRepeats,
      excludeIds: usedThisMatchRef.current,
    });
    usedThisMatchRef.current.add(word.id);
    if (config.avoidRepeats) markWordSeen(word.id);
    return word;
  }, [config.selectedCategories, config.difficulties, config.wordLengthTier, config.avoidRepeats]);

  const handleTimeUp = useCallback(() => {
    soundEngine.stopTensionMusic();
    soundEngine.playBombPenalty();
    triggerHaptic([160, 70, 220, 70, 260], config.vibrateEnabled);

    if (isDowrTable && currentSpeakerSeat) {
      const penalty = config.endTimerPenalty ?? 5;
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
    setWordSwapsUsed(0);
    setRemainingSec(config.turnDurationSec);
    setWordElapsedSec(0);
    setBombVictim(null);

    // In Pantomime, ALWAYS show ALL selected category cards every turn with 2/4/6 pt choices!
    if (config.mode === 'pantomime') {
      setPhase('CARD_CHOICE');
      return;
    }

    setActiveWord(drawNextWord());
    soundEngine.playStart();
    triggerHaptic(45, config.vibrateEnabled);
    setPhase('PLAYING');
  };

  const pickCategoryAndDifficulty = (category: CategoryId, difficulty: Difficulty) => {
    const word = drawRandomWord({
      categories: [category],
      difficulties: [difficulty],
      avoidRepeats: config.avoidRepeats,
      excludeIds: usedThisMatchRef.current,
    });
    usedThisMatchRef.current.add(word.id);
    if (config.avoidRepeats) markWordSeen(word.id);
    setSelectedChoiceCategory(category);
    setSelectedChoiceDifficulty(difficulty);
    setActiveWord({...word, difficulty});
    soundEngine.playClick();
    setPhase('WORD_PREVIEW');
  };

  const swapPreviewWord = () => {
    if (wordSwapsUsed >= 1) {
      showQuickBadge('سهمیه تعویض کلمه این نوبت تمام شده (۱/۱)', 'bad');
      return;
    }
    const word = drawRandomWord({
      categories: [selectedChoiceCategory],
      difficulties: [selectedChoiceDifficulty],
      avoidRepeats: config.avoidRepeats,
      excludeIds: usedThisMatchRef.current,
    });
    usedThisMatchRef.current.add(word.id);
    if (config.avoidRepeats) markWordSeen(word.id);
    setWordSwapsUsed(1);
    setActiveWord({...word, difficulty: selectedChoiceDifficulty});
    // Deduct -1 point from the active team immediately for swapping word
    const swapLog: RoundLog = {
      id: `swap_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      roundNumber: currentRound,
      teamId: activeTeam.id,
      teamName: activeTeam.name,
      word: activeWord?.text ?? 'تعویض کلمه',
      category: selectedChoiceCategory,
      difficulty: selectedChoiceDifficulty,
      result: 'skip',
      pointsDelta: -1,
      timeUsedSec: 0,
    };
    setTurnLogs((prev) => [...prev, swapLog]);
    setAllLogs((prev) => [...prev, swapLog]);
    setTeams((prev) =>
      prev.map((t, i) =>
        i === currentTeamIdx ? {...t, score: t.score - 1, skipCount: t.skipCount + 1} : t
      )
    );
    showQuickBadge('کلمه تعویض شد · -۱ امتیاز (۱/۱)', 'skip');
    soundEngine.playSkip();
  };

  const confirmPreviewWordAndStart = () => {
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
        showQuickBadge('کلمه بعدی · -۱ امتیاز', 'skip');
        const log: RoundLog = {
          id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          roundNumber: currentRound,
          teamId: seatTeamId,
          teamName: seatTeamName,
          speakerName: currentSpeakerSeat.name,
          word: activeWord.text,
          category: activeWord.category,
          difficulty: activeWord.difficulty,
          result: 'skip',
          pointsDelta: -1,
          timeUsedSec: wordSec,
        };
        setAllLogs((prev) => [...prev, log]);
        setTeams((prev) =>
          prev.map((t) =>
            t.id === seatTeamId
              ? {...t, score: t.score - 1, skipCount: t.skipCount + 1}
              : t
          )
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
      if (isDowrPlus) {
        soundEngine.playSkip();
        showQuickBadge('کلمه بعدی · -۱ امتیاز', 'skip');
        const log: RoundLog = {
          id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          roundNumber: currentRound,
          teamId: activeTeam.id,
          teamName: activeTeam.name,
          word: activeWord.text,
          category: activeWord.category,
          difficulty: activeWord.difficulty,
          result: 'skip',
          pointsDelta: -1,
          timeUsedSec: wordElapsedSec,
        };
        setTurnLogs((prev) => [...prev, log]);
        setAllLogs((prev) => [...prev, log]);
        setTeams((prev) =>
          prev.map((t, i) =>
            i === currentTeamIdx ? {...t, score: t.score - 1, skipCount: t.skipCount + 1} : t
          )
        );
        setWordElapsedSec(0);
        setActiveWord(drawNextWord());
        return;
      }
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

  const liveDowrSpeedPts = calcDowrSpeedPoints(wordElapsedSec, config.correctPoints ?? 10);

  return (
    <div className="min-h-[100dvh] flex flex-col text-white">
      {/* Faceted Crystal Header matching reference image_2ca7dfb0.png */}
      <header className="sticky top-0 z-30 h-16 crystal-header-bar px-3 sm:px-5">
        <div className="max-w-5xl mx-auto h-full flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => (phase === 'GAME_OVER' ? onExit() : setConfirmExit(true))}
            className="sprite-btn w-10 h-10 shrink-0"
            aria-label="خروج"
          >
            <img
              src="/assets/ui/buttons/ico_close.png"
              alt="خروج"
              className="w-full h-full object-contain pointer-events-none"
              draggable={false}
            />
          </button>

          {/* Center faceted clock / title plate with crown */}
          <div className="flex flex-col items-center">
            <Crown className="w-4 h-4 text-[#FFE866] fill-[#F5B818] -mb-1 drop-shadow" />
            {phase === 'PLAYING' || phase === 'PAUSED' ? (
              <div
                className={`crystal-btn-clip inline-flex items-center gap-2 px-6 py-1 border-2 font-display text-2xl tabular-nums transition-all ${
                  isDanger
                    ? 'bg-red-700 border-red-200 text-white animate-pulse-danger'
                    : isUrgent
                    ? 'bg-amber-700 border-[#FFE866] text-white'
                    : 'bg-gradient-to-b from-[#4C228F] to-[#261052] border-[#FACC15] text-[#FFF3B0]'
                }`}
              >
                <Timer className="w-5 h-5" />
                <span>{formatClockMMSS(remainingSec)}</span>
              </div>
            ) : (
              <div className="crystal-btn-clip px-6 py-1 bg-gradient-to-b from-[#4C228F] to-[#261052] border-2 border-[#FACC15]">
                <p className="font-display text-lg sm:text-xl text-[#FFF3B0] truncate whitespace-nowrap">
                  {isDowrTable ? 'میز دُور زنده' : isDowrPlus ? 'دُور پلاس' : 'بازی پانتومیم'}
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setMusicOn((m) => !m)}
                className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${
                  musicOn ? 'crystal-round-btn' : 'game-btn game-btn-slate opacity-65'
                }`}
                aria-label="موسیقی پس‌زمینه"
              >
                <Music className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSoundOn((s) => !s)}
                className={`sprite-btn w-10 h-10 shrink-0 bg-transparent border-0 p-0 ${soundOn ? '' : 'opacity-85'}`}
                aria-label="صدا"
              >
                <img
                  src={soundOn ? '/assets/ui/buttons/ico_sound_on.png' : '/assets/ui/buttons/ico_sound.png'}
                  alt={soundOn ? 'صدا روشن' : 'صدا خاموش'}
                  className="w-full h-full object-contain pointer-events-none"
                  draggable={false}
                />
              </button>
              {(phase === 'PLAYING' || phase === 'PAUSED') && (
                <button
                  type="button"
                  onClick={() => setPhase((p) => (p === 'PLAYING' ? 'PAUSED' : 'PLAYING'))}
                  className="sprite-btn w-10 h-10 shrink-0 bg-transparent border-0 p-0"
                  aria-label="توقف"
                >
                  <img
                    src="/assets/ui/buttons/ico_pause.png"
                    alt="توقف"
                    className="w-full h-full object-contain pointer-events-none"
                    draggable={false}
                  />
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
            className={`animate-toast-pop px-6 py-2.5 rounded-full font-display text-2xl border-2 ${
              floatingBadge.kind === 'ok'
                ? 'bg-gradient-to-b from-[#34D399] to-[#047857] border-[#FFF7B2] text-white'
                : floatingBadge.kind === 'bad'
                ? 'bg-gradient-to-b from-[#F43F5E] to-[#9F1239] border-[#FFF7B2] text-white'
                : 'bg-gradient-to-b from-[#A855F7] to-[#6D28D9] border-[#FDE68A] text-white'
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
                <JewelFrame tone="purple" className="max-w-md w-full" innerClassName="p-4 text-xs sm:text-sm font-bold text-purple-100 leading-relaxed space-y-1">
                  <p className="text-[#FFE047]">قوانین سریع میز دُور:</p>
                  <p>• امتیازدهی سرعتی: <strong className="text-[#4CF59F]">زیر ۱۰ث = +{formatFaNumber(config.correctPoints ?? 10)}</strong>، سپس هر ۵ثانیه <strong>۲ امتیاز کم می‌شود</strong>.</p>
                  <p>• فقط دو دکمه دارید: <strong className="text-[#4CF59F]">«صحیح»</strong> (پاس خودکار بدون توقف تایمر) و <strong className="text-[#E9D5FF]">«کلمه بعدی» (-۱ امتیاز)</strong>.</p>
                  <p>• در پایان <strong>{formatClockMMSS(config.turnDurationSec)}</strong>، هر تیمی گوشی دستش باشد <strong className="text-rose-300">-{formatFaNumber(config.endTimerPenalty ?? 5)} امتیاز</strong> جریمه می‌شود!</p>
                </JewelFrame>
                <button
                  type="button"
                  onClick={startTurn}
                  className="game-btn game-btn-gold w-full max-w-md min-h-[60px] rounded-2xl font-display text-3xl flex items-center justify-center gap-3 cursor-pointer"
                >
                  <Play className="w-7 h-7 fill-current scale-x-[-1]" />
                  <span>شروع میز دُور و آهنگ!</span>
                </button>
              </>
            ) : (
              <JewelFrame tone="gold" className="w-full max-w-md" innerClassName="p-6 sm:p-7 text-center space-y-5">
                <div className="relative mx-auto w-28 h-28 flex items-center justify-center animate-float-slow">
                  <Crown className="w-8 h-8 text-[#FFE866] fill-[#F5B818] absolute -top-3 drop-shadow-[0_3px_6px_rgba(0,0,0,0.8)] z-10" />
                  <div
                    className="w-24 h-24 rounded-full flex items-center justify-center text-white text-4xl font-display border-4 border-[#FFE866] shadow-[0_0_24px_rgba(250,204,21,0.45),inset_0_4px_10px_rgba(255,255,255,0.45)]"
                    style={{
                      background: `radial-gradient(circle at 35% 28%, rgba(255,255,255,0.4), transparent 48%), ${activeTeam.color}`,
                    }}
                  >
                    {formatFaNumber(currentTeamIdx + 1)}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="inline-flex crystal-btn-clip px-5 py-0.5 bg-gradient-to-b from-[#4C228F] to-[#261052] border border-[#FACC15]">
                    <p className="text-[11px] font-extrabold text-[#FFF3B0]">
                      نوبت اجرای تیم ({formatFaNumber(currentRound)} از {formatFaNumber(config.rounds)})
                    </p>
                  </div>
                  <h1 className="font-display text-4xl sm:text-5xl text-[#FFE866] drop-shadow-[0_3px_0_rgba(36,12,0,0.9)]">
                    {activeTeam.name}
                  </h1>
                  <p className="text-xs sm:text-sm font-bold text-purple-100 leading-relaxed">
                    {isDowrPlus
                      ? 'کل زمان برای همین تیم است — تا می‌توانید کلمه برسانید!'
                      : 'فقط با حرکت دست و صورت اجرا کنید — صحبت کردن خطاست!'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startTurn}
                  className="game-btn game-btn-gold w-full min-h-[60px] rounded-2xl font-display text-2xl sm:text-3xl flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <Play className="w-7 h-7 fill-current scale-x-[-1]" />
                  <span>
                    {config.mode === 'pantomime' ? 'انتخاب کارت بازی' : 'شروع زمان!'}
                  </span>
                </button>
              </JewelFrame>
            )}
          </div>
        )}

        {/* === PANTOMIME: ALL SELECTED CATEGORY CARDS WITH 2 / 4 / 6 PT DIFFICULTY BUTTONS === */}
        {phase === 'CARD_CHOICE' && (
          <div className="flex-1 flex flex-col gap-4 animate-card-pop pb-6">
            <div className="text-center space-y-1">
              <div className="inline-flex crystal-btn-clip px-6 py-1 bg-gradient-to-b from-[#4C228F] to-[#261052] border-2 border-[#FACC15]">
                <span className="font-display text-lg text-[#FFF3B0]">
                  نوبت {activeTeam.name} · کارت و امتیاز را انتخاب کنید
                </span>
              </div>
              <p className="text-xs font-bold text-[#E9D5FF]">
                هر دست همه کارت‌های انتخابی نمایش داده می‌شود (ساده ۲ · متوسط ۴ · سخت ۶ امتیاز)
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 px-1">
              {config.selectedCategories.map((catId, idx) => {
                const cat = CATEGORY_MAP[catId];
                const tones: JewelFrameTone[] = ['blue', 'purple', 'green', 'gold'];
                const tone = tones[idx % tones.length];
                return (
                  <JewelFrame
                    key={catId}
                    tone={tone}
                    portraitSprite
                    className="min-h-[248px]"
                    innerClassName="p-4 flex flex-col items-center text-center gap-2 justify-between"
                  >
                    <div className="flex flex-col items-center gap-1.5 pt-2">
                      <GlossyCategoryBadge id={catId} size="lg" active />
                      <h3 className="font-display text-lg text-white leading-tight truncate w-full drop-shadow">
                        {cat.shortTitle}
                      </h3>
                    </div>
                    <div className="w-full space-y-1.5 pb-1.5 px-1">
                      <button
                        type="button"
                        onClick={() => pickCategoryAndDifficulty(catId, 1)}
                        className="game-btn game-btn-green w-full min-h-[34px] rounded-xl text-xs font-extrabold flex items-center justify-between px-2.5 cursor-pointer"
                      >
                        <span>ساده</span>
                        <span className="tabular-nums">۲ امتیاز</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => pickCategoryAndDifficulty(catId, 2)}
                        className="game-btn game-btn-blue w-full min-h-[34px] rounded-xl text-xs font-extrabold flex items-center justify-between px-2.5 cursor-pointer"
                      >
                        <span>متوسط</span>
                        <span className="tabular-nums">۴ امتیاز</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => pickCategoryAndDifficulty(catId, 3)}
                        className="game-btn game-btn-red w-full min-h-[34px] rounded-xl text-xs font-extrabold flex items-center justify-between px-2.5 cursor-pointer"
                      >
                        <span>سخت</span>
                        <span className="tabular-nums">۶ امتیاز</span>
                      </button>
                    </div>
                  </JewelFrame>
                );
              })}
            </div>
          </div>
        )}

        {/* === PANTOMIME: WORD PREVIEW (Confirm to start OR get another word!) === */}
        {phase === 'WORD_PREVIEW' && activeWord && (
          <div className="flex-1 flex flex-col items-center justify-center gap-5 animate-card-pop">
            <JewelFrame tone="gold" className="w-full max-w-md" innerClassName="p-6 text-center space-y-5">
                <div className="flex flex-col items-center gap-2">
                  <GlossyCategoryBadge id={activeWord.category} size="xl" active />
                  <p className="text-xs font-extrabold text-[#FFE866]">
                    {CATEGORY_MAP[activeWord.category].title} · {DIFFICULTY_LABELS[activeWord.difficulty]} · +{formatFaNumber(DIFFICULTY_POINTS[activeWord.difficulty])} امتیاز
                  </p>
                </div>

                <div className="rounded-2xl bg-[#160834] border-2 border-[#FACC15]/80 py-6 px-4 shadow-inner">
                  <h2 className="font-display text-4xl sm:text-5xl text-white drop-shadow leading-snug">
                    {activeWord.text}
                  </h2>
                </div>

                <p className="text-xs font-bold text-[#E9D5FF]">
                  فقط اجراکننده ببیند! حداکثر <strong>۱ تعویض کلمه</strong> با <strong className="text-rose-300">-۱ امتیاز</strong> در هر نوبت مجاز است.
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={confirmPreviewWordAndStart}
                    className="game-btn game-btn-green min-h-[56px] rounded-2xl px-2 flex items-center justify-center gap-1.5 font-display text-xl cursor-pointer"
                  >
                    <Check className="w-5 h-5" strokeWidth={3} />
                    <span>تأیید و شروع</span>
                  </button>
                  <button
                    type="button"
                    onClick={swapPreviewWord}
                    disabled={wordSwapsUsed >= 1}
                    className={`game-btn min-h-[56px] rounded-2xl px-2 flex flex-col items-center justify-center leading-tight ${
                      wordSwapsUsed >= 1
                        ? 'game-btn-slate opacity-55 cursor-not-allowed'
                        : 'game-btn-blue cursor-pointer'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1 font-display text-lg">
                      <RotateCcw className="w-4 h-4" />
                      <span>{wordSwapsUsed >= 1 ? 'تعویض شد' : 'کلمه دیگه'}</span>
                    </span>
                    <span className="text-[10px] font-extrabold opacity-90">
                      {wordSwapsUsed >= 1 ? 'سهمیه تمام (۱/۱)' : '-۱ امتیاز (۱ بار)'}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPhase('CARD_CHOICE')}
                  className="game-btn game-btn-slate w-full min-h-[42px] rounded-xl text-xs font-extrabold cursor-pointer"
                >
                  بازگشت به انتخاب کارت‌ها
                </button>
            </JewelFrame>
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
                        ? 'bg-gradient-to-b from-[#FFE866] to-[#D97706] border-[#FFF7B2] text-[#240C00] scale-105'
                        : 'bg-gradient-to-b from-[#3B1C79] to-[#210E4B] border-[#D4A12E]/60 text-white'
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

            {/* Generous spacing so top avatar + crown NEVER clip beneath sticky header */}
            <div className="pt-2 sm:pt-4">
              <DowrRoundTable
                seats={dowrSeats}
                activeSpeakerSeatIdx={activeSeatIdx}
                activeGuesserSeatIdx={guesserSeatIdx}
                skin={config.tableSkin ?? 'classic_wood'}
                urgent={isDanger}
                centerContent={
                  <div
                    key={activeWord.id}
                    className={`w-full max-w-[192px] sm:max-w-[245px] text-center space-y-1 ${
                      shakeWord ? 'animate-gentle-shake' : 'animate-card-pop'
                    }`}
                  >
                    <p className="text-[10.5px] font-extrabold text-[#FFE899] truncate">
                      {CATEGORY_MAP[activeWord.category].shortTitle} · {currentSpeakerSeat.name} ← {currentGuesserSeat.name}
                    </p>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold tabular-nums border border-white/30 bg-[#140836]/85">
                      <span className="text-purple-200">{formatFaNumber(wordElapsedSec)}ث</span>
                      <span className="text-purple-400">·</span>
                      <span className={liveDowrSpeedPts >= 8 ? 'text-[#4CF59F]' : liveDowrSpeedPts >= 4 ? 'text-[#FFE047]' : 'text-rose-300'}>
                        +{formatFaNumber(liveDowrSpeedPts)} امتیاز
                      </span>
                    </div>
                    <h2
                      className="font-display text-xl sm:text-3xl text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.65)] leading-snug"
                      style={{textWrap: 'balance'}}
                    >
                      {activeWord.text}
                    </h2>
                    {config.showForbiddenWords &&
                      activeWord.forbidden &&
                      activeWord.forbidden.length > 0 && (
                        <div className="rounded-xl bg-rose-950/90 border border-rose-400/70 px-2 py-0.5">
                          <p className="text-[10px] font-extrabold text-rose-200 leading-tight">
                            ممنوع: {activeWord.forbidden.join(' · ')}
                          </p>
                        </div>
                      )}
                  </div>
                }
              />
            </div>

            {/* Danger callout bar */}
            {isUrgent && (
              <p className="text-center text-xs sm:text-sm font-black text-rose-200 animate-pulse-danger">
                عجله کنید! اگر زمان تمام شود گوشی دست {currentSpeakerSeat.name} بماند -{formatFaNumber(config.endTimerPenalty ?? 5)} امتیاز می‌خورد!
              </p>
            )}

            {/* Strictly ONLY 2 buttons in Dowr: «صحیح» and «کلمه بعدی (-۱)» */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => recordOutcome('correct')}
                className="game-btn game-btn-green min-h-[72px] rounded-2xl font-display text-xl sm:text-2xl flex items-center justify-center gap-2 cursor-pointer px-2"
              >
                <Check className="w-7 h-7" strokeWidth={3} />
                <span className="leading-tight">صحیح (+{formatFaNumber(liveDowrSpeedPts)})</span>
              </button>

              <button
                type="button"
                onClick={() => recordOutcome('skip')}
                className="game-btn game-btn-violet min-h-[72px] rounded-2xl font-display text-xl sm:text-2xl flex items-center justify-center gap-2 cursor-pointer px-2"
              >
                <SkipForward className="w-6 h-6 scale-x-[-1]" />
                <span>کلمه بعدی (-۱)</span>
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

            <JewelFrame
              key={activeWord.id}
              tone="gold"
              className={shakeWord ? 'animate-gentle-shake' : 'animate-card-pop'}
              innerClassName="px-6 py-10 text-center flex flex-col items-center gap-4"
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
            </JewelFrame>

            {isDowrPlus ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => recordOutcome('correct')}
                  className="game-btn game-btn-green min-h-[72px] rounded-2xl font-display text-xl sm:text-2xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check className="w-7 h-7" strokeWidth={3} />
                  <span>صحیح (+{formatFaNumber(liveDowrSpeedPts)})</span>
                </button>
                <button
                  type="button"
                  onClick={() => recordOutcome('skip')}
                  className="game-btn game-btn-violet min-h-[72px] rounded-2xl font-display text-xl sm:text-2xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <SkipForward className="w-6 h-6 scale-x-[-1]" />
                  <span>کلمه بعدی (-۱)</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => recordOutcome('correct')}
                  className="game-btn game-btn-green min-h-[72px] rounded-2xl font-display text-xl sm:text-2xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check className="w-7 h-7" strokeWidth={3} />
                  <span>درست گفت (+{formatFaNumber(DIFFICULTY_POINTS[activeWord.difficulty])})</span>
                </button>
                <button
                  type="button"
                  onClick={() => recordOutcome('foul')}
                  className="game-btn game-btn-red min-h-[72px] rounded-2xl font-display text-xl sm:text-2xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <AlertTriangle className="w-6 h-6" />
                  <span>خطا (-{formatFaNumber(config.foulPenalty)})</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* === TIME UP PENALTY ALERT AT 00:00 (DOWR) === */}
        {phase === 'BOMB_ALERT' && bombVictim && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-5 animate-card-pop">
            <JewelFrame tone="ruby" className="max-w-md w-full" innerClassName="p-7 sm:p-9 space-y-4">
              <img
                src="/assets/ui/dialogs/ico_hourglass_crest.png"
                alt="زمان تمام شد"
                className="w-24 h-24 object-contain mx-auto animate-pulse-danger pointer-events-none"
                draggable={false}
              />
              <h1 className="font-display text-4xl sm:text-5xl text-white drop-shadow">
                زمان تمام شد!
              </h1>
              <p className="text-base font-extrabold text-rose-100 leading-relaxed">
                هنگام پایان زمان گوشی دست <strong className="text-[#FFE047]">{bombVictim.playerName}</strong> از تیم <strong className="text-[#FFE047]">{bombVictim.teamName}</strong> بود!
              </p>
              <div className="rounded-2xl bg-rose-950/90 border-2 border-[#FDE68A]/70 py-3 px-4 font-display text-3xl text-rose-200 tabular-nums">
                -{formatFaNumber(bombVictim.penalty)} امتیاز جریمه
              </div>
              <button
                type="button"
                onClick={() => setPhase('GAME_OVER')}
                className="game-btn game-btn-gold w-full min-h-[58px] rounded-2xl font-display text-2xl cursor-pointer"
              >
                مشاهده رتبه‌بندی و برنده!
              </button>
            </JewelFrame>
          </div>
        )}

        {/* === PAUSED === */}
        {phase === 'PAUSED' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center animate-card-pop">
            <JewelFrame tone="purple" className="w-full max-w-xs" innerClassName="p-7 space-y-5">
              <h2 className="font-display text-4xl text-[#FFE047]">بازی متوقف شد</h2>
              <p className="text-base font-bold text-purple-100 tabular-nums">
                زمان باقی‌مانده: {formatClockMMSS(remainingSec)}
              </p>
              <button
                type="button"
                onClick={() => setPhase('PLAYING')}
                className="game-btn game-btn-gold w-full min-h-[56px] rounded-2xl font-display text-2xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-6 h-6 fill-current scale-x-[-1]" />
                <span>ادامه بازی</span>
              </button>
            </JewelFrame>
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
            <JewelFrame tone="blue" innerClassName="divide-y divide-purple-500/25 overflow-hidden">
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
            </JewelFrame>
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

        {/* === GAME OVER: EXACT 1:1 MIRRORED VICTORY FRAME (bg_victory_frame_rtl.jpg) === */}
        {phase === 'GAME_OVER' && (
          <div className="flex-1 flex flex-col items-center justify-center animate-card-pop pb-4 w-full">
            <div className="relative w-full max-w-[420px] aspect-[708/1308] rounded-[22px] overflow-hidden select-none">
              <img
                src="/assets/game/bg_victory_frame_rtl.jpg"
                alt="برنده و جدول امتیازات"
                className="absolute inset-0 w-full h-full object-fill pointer-events-none"
                draggable={false}
              />

              {/* Winner blue ribbon */}
              <div className="absolute left-[14%] right-[14%] top-[24.8%] h-[5.6%] flex items-center justify-center pointer-events-none">
                <span className="font-display text-[17px] sm:text-[21px] text-white leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.92)] truncate">
                  {rankedTeams[0]?.name} برنده شد!
                </span>
              </div>

              {/* Section header pill */}
              <div className="absolute left-[19%] right-[19%] top-[32.0%] h-[4.4%] flex items-center justify-center pointer-events-none">
                <span className="text-[11px] sm:text-[12px] font-extrabold text-[#FFF3B0] leading-none drop-shadow whitespace-nowrap">
                  جدول نهایی تیم‌ها و نفرات
                </span>
              </div>

              {/* Exact 5 Ranked Bar Slots: Crown/Star on RIGHT, Team+Avatars RIGHT-CENTER, Score+امتیاز next to LEFT hex medal */}
              {[
                {top: '39.0%', h: '10.6%', avatarSize: 22, hasIcons: true},
                {top: '50.8%', h: '10.4%', avatarSize: 22, hasIcons: true},
                {top: '62.4%', h: '9.2%', avatarSize: 20, hasIcons: true},
                {top: '73.2%', h: '6.3%', avatarSize: 16, hasIcons: false},
                {top: '80.5%', h: '6.1%', avatarSize: 16, hasIcons: false},
              ].map((slot, idx) => {
                const t = rankedTeams[idx];
                if (!t) return null;
                const medalColor = idx === 0 ? '#FFE866' : idx === 1 ? '#E2E8F0' : '#FDBA74';
                return (
                  <div
                    key={t.id}
                    dir="ltr"
                    style={{
                      top: slot.top,
                      height: slot.h,
                      left: slot.hasIcons ? '22%' : '12%',
                      right: slot.hasIcons ? '23%' : '12%',
                    }}
                    className="absolute flex items-center justify-between gap-1.5 px-1"
                  >
                    {/* LEFT: Score + امتیاز right next to the left hex star medal */}
                    <div className="flex flex-col items-center justify-center shrink-0 min-w-[42px]">
                      <span
                        className={`font-display text-[17px] sm:text-[20px] leading-none tabular-nums drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)] ${
                          t.score < 0 ? 'text-rose-200' : 'text-[#FFF3B0]'
                        }`}
                      >
                        {formatFaNumber(t.score)}
                      </span>
                      {idx < 3 && (
                        <span className="text-[8.5px] font-extrabold text-white/95 leading-none mt-0.5">
                          امتیاز
                        </span>
                      )}
                    </div>

                    {/* RIGHT: Vertically-centered Team Title + Player Avatars (zero overlap with right crown/star!) */}
                    <div
                      dir="rtl"
                      className="flex-1 min-w-0 flex flex-col items-start justify-center gap-0.5"
                    >
                      <p className="font-extrabold text-[11.5px] sm:text-[13px] text-white leading-none truncate max-w-full drop-shadow-[0_1px_2px_rgba(0,0,0,0.92)]">
                        رتبه {formatFaNumber(idx + 1)} - {t.name}
                      </p>
                      {idx < 3 && (t.members ?? []).length > 0 && (
                        <div className="flex items-center gap-1.5 mt-0.5 overflow-hidden">
                          {(t.members ?? []).slice(0, 3).map((mName, mIdx) => (
                            <div
                              key={`${t.id}_m_${mIdx}`}
                              className="flex flex-col items-center justify-center shrink-0"
                            >
                              <PlayerAvatar
                                index={t.avatarIds?.[mIdx] ?? idx * 2 + mIdx}
                                ringColor={medalColor}
                                size={slot.avatarSize}
                              />
                              <span className="text-[8px] font-bold text-white/95 leading-none mt-0.5 max-w-[44px] truncate">
                                {mName}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Bottom 2 Exact RTL Crystal Buttons matching mirrored frame (y=89.0%..95.4%) */}
              {/* Left Purple Button: برگشت به منو */}
              <button
                type="button"
                onClick={onExit}
                className="sprite-btn absolute left-[7.6%] top-[89.0%] w-[41.2%] h-[6.2%] flex items-center justify-center font-display text-[15px] sm:text-[17px] text-white leading-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.88)]"
              >
                برگشت به منو
              </button>
              {/* Right Gold Button: ادامه بازی */}
              <button
                type="button"
                onClick={restartMatch}
                className="sprite-btn absolute right-[7.6%] top-[89.0%] w-[41.2%] h-[6.2%] flex items-center justify-center font-display text-[15px] sm:text-[17px] text-[#240C00] leading-none drop-shadow-[0_1px_0_rgba(255,255,255,0.4)]"
              >
                ادامه بازی
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Exact Transparent Exit Confirmation Dialog Sprite (بله green left / خیر red right) */}
      {confirmExit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setConfirmExit(false)}
        >
          <div
            className="relative w-full max-w-[360px] aspect-[460/247] animate-card-pop bg-transparent select-none"
            dir="ltr"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src="/assets/ui/dialogs/dlg_confirm.png"
              alt="مطمئن هستی؟"
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
              draggable={false}
            />
            <button
              type="button"
              onClick={onExit}
              aria-label="بله"
              className="absolute left-[9%] top-[50%] w-[39%] h-[36%] bg-transparent border-0 cursor-pointer rounded-xl focus:outline-none active:scale-95 transition-transform"
            />
            <button
              type="button"
              onClick={() => setConfirmExit(false)}
              aria-label="خیر"
              className="absolute right-[9%] top-[50%] w-[39%] h-[36%] bg-transparent border-0 cursor-pointer rounded-xl focus:outline-none active:scale-95 transition-transform"
            />
          </div>
        </div>
      )}
    </div>
  );
}
