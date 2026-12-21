import {
  AlertTriangle,
  Check,
  Clock,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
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

type Phase = 'TURN_READY' | 'CARD_CHOICE' | 'PLAYING' | 'PAUSED' | 'TURN_SUMMARY' | 'GAME_OVER';

interface ActiveGameViewProps {
  config: GameConfig;
  initialTeams: Team[];
  adConfig: AdConfig;
  onExit: () => void;
  onFinishSave: (record: GameHistoryRecord) => void;
  onOpenAdSettings: () => void;
}

export function ActiveGameView({
  config,
  initialTeams,
  adConfig,
  onExit,
  onFinishSave,
  onOpenAdSettings,
}: ActiveGameViewProps) {
  const [teams, setTeams] = useState<Team[]>(initialTeams);
  const [phase, setPhase] = useState<Phase>('TURN_READY');
  const [currentRound, setCurrentRound] = useState(1);
  const [currentTeamIdx, setCurrentTeamIdx] = useState(0);
  const [soundOn, setSoundOn] = useState(config.soundEnabled);

  const [choiceCards, setChoiceCards] = useState<WordEntry[]>([]);
  const [activeWord, setActiveWord] = useState<WordEntry | null>(null);
  const [remainingSec, setRemainingSec] = useState(config.turnDurationSec);
  const [skipsUsedInTurn, setSkipsUsedInTurn] = useState(0);
  const [turnLogs, setTurnLogs] = useState<RoundLog[]>([]);
  const [allLogs, setAllLogs] = useState<RoundLog[]>([]);
  const [shakeWord, setShakeWord] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);

  const usedThisMatchRef = useRef<Set<string>>(new Set());
  const savedHistoryRef = useRef(false);
  const wordStartRemainingRef = useRef<number>(config.turnDurationSec);

  const activeTeam = teams[currentTeamIdx];
  const accentColor = config.mode === 'dowr' ? '#E8590C' : '#1E3085';

  useEffect(() => {
    soundEngine.setEnabled(soundOn);
  }, [soundOn]);

  // Speaker & Guesser for Dowr mode
  const speakerInfo = useMemo(() => {
    if (!activeTeam || activeTeam.members.length === 0) return null;
    if (activeTeam.members.length === 1) {
      const nextIdx = (currentTeamIdx + 1) % teams.length;
      return {
        speaker: activeTeam.members[0],
        guesser: teams[nextIdx]?.name ?? 'همه بازیکنان',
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

  // Countdown interval during active play
  useEffect(() => {
    if (phase !== 'PLAYING') return;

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
  }, [phase, handleTimeUp]);

  // Save final match record once
  const rankedTeams = useMemo(() => {
    return [...teams].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
      return a.totalTimeUsedSec - b.totalTimeUsedSec;
    });
  }, [teams]);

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
    setRemainingSec(config.turnDurationSec);
    wordStartRemainingRef.current = config.turnDurationSec;

    if (config.threeCardChoice && !config.speedRound) {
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

  const recordOutcome = (result: 'correct' | 'skip' | 'foul') => {
    if (!activeWord || phase !== 'PLAYING') return;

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

      const nextW = drawNextWord();
      setActiveWord(nextW);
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
            ? {...t, score: t.score - penalty, foulCount: t.foulCount + 1}
            : t
        )
      );

      if (config.speedRound) {
        const nextW = drawNextWord();
        setActiveWord(nextW);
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
      const nextW = drawNextWord();
      setActiveWord(nextW);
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
        totalTimeUsedSec: 0,
        roundsPlayed: 0,
      }))
    );
    setCurrentRound(1);
    setCurrentTeamIdx(0);
    setTurnLogs([]);
    setAllLogs([]);
    setActiveWord(null);
    setRemainingSec(config.turnDurationSec);
    setPhase('TURN_READY');
  };

  const remainingSkips = Math.max(0, config.maxSkipsPerTurn - skipsUsedInTurn);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F6F7FB] dark:bg-[#0D111A]">
      {/* Compact Game Top HUD */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 dark:bg-[#111622]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4">
        <div className="max-w-4xl mx-auto h-full flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => (phase === 'GAME_OVER' ? onExit() : setConfirmExit(true))}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="خروج از مسابقه"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="text-center min-w-0">
            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {config.mode === 'dowr' ? 'مسابقه دُور کلامی' : 'مسابقه پانتومیم'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              دور {formatFaNumber(currentRound)} از {formatFaNumber(config.rounds)}
              {phase !== 'GAME_OVER' && activeTeam ? ` · ${activeTeam.name}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label={soundOn ? 'قطع صدا' : 'وصل صدا'}
            >
              {soundOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
            {(phase === 'PLAYING' || phase === 'PAUSED') && (
              <button
                type="button"
                onClick={() => setPhase((p) => (p === 'PLAYING' ? 'PAUSED' : 'PLAYING'))}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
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
              className="w-20 h-20 rounded-3xl flex items-center justify-center text-white text-3xl font-display shadow-md"
              style={{backgroundColor: activeTeam.color}}
            >
              {formatFaNumber(currentTeamIdx + 1)}
            </div>

            <div className="space-y-2 max-w-md">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                نوبت بازی تیم
              </p>
              <h1 className="font-display text-4xl sm:text-5xl text-slate-900 dark:text-white">
                {activeTeam.name}
              </h1>
              {config.mode === 'dowr' && speakerInfo ? (
                <p className="text-sm text-slate-600 dark:text-slate-300 pt-1">
                  گوینده: <strong className="text-slate-900 dark:text-white">{speakerInfo.speaker}</strong>
                  <span aria-hidden="true"> · </span>
                  حدس‌زننده: <strong className="text-slate-900 dark:text-white">{speakerInfo.guesser}</strong>
                </p>
              ) : (
                <p className="text-sm text-slate-600 dark:text-slate-300 pt-1">
                  فقط با حرکت دست و صورت اجرا کن — صحبت کردن خطاست!
                </p>
              )}
            </div>

            {/* Live mini scoreboard */}
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
              {rankedTeams.map((t, idx) => (
                <div key={t.id} className="px-4 py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xs font-bold tabular-nums text-slate-400 w-5">
                      {formatFaNumber(idx + 1)}
                    </span>
                    <span className="w-3 h-3 rounded-full shrink-0" style={{backgroundColor: t.color}} />
                    <span className="font-semibold text-slate-900 dark:text-white truncate">{t.name}</span>
                  </div>
                  <span className="font-bold tabular-nums text-slate-800 dark:text-slate-100 shrink-0">
                    {formatFaNumber(t.score)} امتیاز
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={startTurn}
              className="w-full max-w-md min-h-[56px] rounded-2xl text-white font-bold text-base shadow-lg hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
              style={{backgroundColor: accentColor}}
            >
              <Play className="w-5 h-5 fill-current" />
              <span>{config.threeCardChoice && !config.speedRound ? 'مشاهده ۳ کارت انتخابی' : 'آماده‌ام، شروع زمان!'}</span>
            </button>
          </div>
        )}

        {/* 3-CARD DIFFICULTY CHOICE */}
        {phase === 'CARD_CHOICE' && (
          <div className="flex-1 flex flex-col justify-center gap-6 animate-card-pop">
            <div className="text-center space-y-1.5">
              <h2 className="font-display text-3xl text-slate-900 dark:text-white">
                یکی از ۳ کارت را انتخاب کنید
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                گوشی را طوری بگیرید که هم‌تیمی‌ها صفحه را نبینند
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              {choiceCards.map((card) => {
                const cat = CATEGORY_MAP[card.category];
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => selectChoiceCard(card)}
                    className="rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 hover:border-[#1E3085] dark:hover:border-[#5C7CFA] p-6 text-center flex flex-col items-center justify-between gap-4 min-h-[210px] transition-all cursor-pointer active:scale-[0.98]"
                  >
                    <span
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-white"
                      style={{backgroundColor: cat.accent}}
                    >
                      <CategoryIcon id={card.category} className="w-6 h-6" />
                    </span>
                    <div>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {cat.title}
                      </p>
                      <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                        {DIFFICULTY_LABELS[card.difficulty]}
                      </p>
                    </div>
                    <span className="text-sm font-extrabold tabular-nums text-[#1E3085] dark:text-[#748FFC]">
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
          <div className="flex-1 flex flex-col justify-between gap-6">
            {/* Timer & Team Row */}
            <div className="flex flex-col items-center gap-3">
              <CircularTimer
                remainingSec={remainingSec}
                totalSec={config.turnDurationSec}
                accentColor={accentColor}
                size={136}
              />
              {config.mode === 'dowr' && speakerInfo && (
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  گوینده: {speakerInfo.speaker} · حدس‌زننده: {speakerInfo.guesser}
                </p>
              )}
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span>امتیاز فعلی: {formatFaNumber(activeTeam.score)}</span>
                <span aria-hidden="true">·</span>
                <span>درست این دور: {formatFaNumber(turnLogs.filter((l) => l.result === 'correct').length)}</span>
              </div>
            </div>

            {/* Active Word Card */}
            <div
              key={activeWord.id}
              className={`rounded-3xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 px-6 py-10 sm:py-14 text-center shadow-sm flex flex-col items-center justify-center gap-4 ${
                shakeWord ? 'animate-gentle-shake' : 'animate-card-pop'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span
                  className="inline-flex items-center gap-1"
                  style={{color: CATEGORY_MAP[activeWord.category].accent}}
                >
                  <CategoryIcon id={activeWord.category} className="w-3.5 h-3.5" />
                  {CATEGORY_MAP[activeWord.category].title}
                </span>
                <span aria-hidden="true">·</span>
                <span>{DIFFICULTY_LABELS[activeWord.difficulty]}</span>
                {config.mode === 'pantomime' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatFaNumber(DIFFICULTY_POINTS[activeWord.difficulty])} امتیاز
                    </span>
                  </>
                )}
              </div>

              <h2
                className="font-display text-3xl sm:text-5xl text-slate-900 dark:text-white leading-snug max-w-2xl"
                style={{textWrap: 'balance'}}
              >
                {activeWord.text}
              </h2>

              {config.mode === 'dowr' && config.showForbiddenWords && activeWord.forbidden && activeWord.forbidden.length > 0 && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 w-full max-w-md">
                  <p className="text-[11px] font-semibold text-[#E03131] dark:text-[#FF8787]">
                    کلمات ممنوعه (نگویید): {activeWord.forbidden.join(' · ')}
                  </p>
                </div>
              )}

              {config.mode === 'dowr' && (
                <p className="text-xs text-slate-400 dark:text-slate-500">
                  یادآوری: توضیح با صحبت کردن (پانتومیم ممنوع)
                </p>
              )}
            </div>

            {/* Big Thumb-Zone Controls */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
              <button
                type="button"
                onClick={() => recordOutcome('correct')}
                className="min-h-[68px] rounded-2xl bg-[#0CA678] hover:bg-[#099268] text-white font-bold text-base flex flex-col items-center justify-center gap-1 active:scale-[0.98] transition-all cursor-pointer shadow-sm"
              >
                <Check className="w-6 h-6" strokeWidth={2.8} />
                <span>صحیح</span>
              </button>

              <button
                type="button"
                disabled={remainingSkips <= 0}
                onClick={() => recordOutcome('skip')}
                className="min-h-[68px] rounded-2xl bg-slate-200 dark:bg-[#232B3E] hover:bg-slate-300 dark:hover:bg-[#2D374F] text-slate-900 dark:text-white font-bold text-base flex flex-col items-center justify-center gap-1 active:scale-[0.98] transition-all disabled:opacity-40 cursor-pointer"
              >
                <SkipForward className="w-5 h-5" />
                <span>
                  رد کردن ({config.maxSkipsPerTurn >= 99 ? '∞' : formatFaNumber(remainingSkips)})
                </span>
              </button>

              <button
                type="button"
                onClick={() => recordOutcome('foul')}
                className="min-h-[68px] rounded-2xl bg-[#E03131] hover:bg-[#C92A2A] text-white font-bold text-base flex flex-col items-center justify-center gap-1 active:scale-[0.98] transition-all cursor-pointer shadow-sm"
              >
                <AlertTriangle className="w-5 h-5" />
                <span>
                  خطا {config.foulPenalty > 0 ? `(-${formatFaNumber(config.foulPenalty)})` : ''}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* PAUSED */}
        {phase === 'PAUSED' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 animate-card-pop">
            <h2 className="font-display text-4xl text-slate-900 dark:text-white">بازی متوقف شد</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 tabular-nums">
              زمان باقی‌مانده: {formatFaNumber(remainingSec)} ثانیه
            </p>
            <button
              type="button"
              onClick={() => setPhase('PLAYING')}
              className="w-full max-w-xs min-h-[54px] rounded-2xl text-white font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
              style={{backgroundColor: accentColor}}
            >
              <Play className="w-5 h-5 fill-current" />
              <span>ادامه بازی</span>
            </button>
          </div>
        )}

        {/* TURN SUMMARY */}
        {phase === 'TURN_SUMMARY' && (
          <div className="flex-1 flex flex-col justify-between gap-6 animate-card-pop">
            <div className="text-center space-y-2 pt-2">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                پایان نوبت {activeTeam.name}
              </p>
              <h2 className="font-display text-4xl text-slate-900 dark:text-white">
                {turnLogs.filter((l) => l.result === 'correct').length > 0
                  ? 'آفرین! عالی بود'
                  : 'نوبت تمام شد'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
                مجموع امتیاز {activeTeam.name}:{' '}
                <strong className="text-slate-900 dark:text-white">
                  {formatFaNumber(activeTeam.score)}
                </strong>
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
              {turnLogs.length === 0 ? (
                <p className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  کلمه‌ای در این نوبت ثبت نشد.
                </p>
              ) : (
                turnLogs.map((log) => (
                  <div key={log.id} className="px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {log.word}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {CATEGORY_MAP[log.category].shortTitle}
                        <span aria-hidden="true"> · </span>
                        {log.result === 'correct'
                          ? 'صحیح'
                          : log.result === 'skip'
                          ? 'تعویض شد'
                          : log.result === 'foul'
                          ? 'خطا'
                          : 'پایان زمان'}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-bold tabular-nums shrink-0 ${
                        log.pointsDelta > 0
                          ? 'text-[#0CA678]'
                          : log.pointsDelta < 0
                          ? 'text-[#E03131]'
                          : 'text-slate-400'
                      }`}
                    >
                      {log.pointsDelta > 0
                        ? `+${formatFaNumber(log.pointsDelta)}`
                        : formatFaNumber(log.pointsDelta)}
                    </span>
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
              className="w-full min-h-[54px] rounded-2xl text-white font-bold text-base shadow-md cursor-pointer"
              style={{backgroundColor: accentColor}}
            >
              {currentTeamIdx + 1 < teams.length || currentRound < config.rounds
                ? 'رفتن به نوبت تیم بعدی'
                : 'مشاهده نتیجه نهایی و برنده'}
            </button>
          </div>
        )}

        {/* GAME OVER / PODIUM */}
        {phase === 'GAME_OVER' && (
          <div className="flex-1 flex flex-col justify-between gap-6 animate-card-pop">
            <div className="rounded-3xl bg-[#111936] text-white p-6 sm:p-8 text-center space-y-3">
              <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
              <p className="text-xs text-indigo-200 font-medium">برنده مسابقه</p>
              <h1 className="font-display text-4xl sm:text-5xl text-white">
                {rankedTeams[0]?.name}
              </h1>
              <p className="text-sm text-slate-200 tabular-nums">
                {formatFaNumber(rankedTeams[0]?.score ?? 0)} امتیاز ·{' '}
                {formatFaNumber(rankedTeams[0]?.correctCount ?? 0)} حدس درست ·{' '}
                {formatFaNumber(rankedTeams[0]?.totalTimeUsedSec ?? 0)} ثانیه
              </p>
            </div>

            {/* Full Standings Table */}
            <div className="rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                جدول رده‌بندی نهایی {config.mode === 'dowr' ? '(امتیاز مساوی: کمترین زمان برنده است)' : ''}
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {rankedTeams.map((t, idx) => {
                  const maxScore = Math.max(1, rankedTeams[0]?.score ?? 1);
                  const widthPct = Math.max(6, Math.round((Math.max(0, t.score) / maxScore) * 100));
                  return (
                    <div key={t.id} className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-[#21283B] text-xs font-bold tabular-nums flex items-center justify-center text-slate-800 dark:text-white shrink-0">
                            {formatFaNumber(idx + 1)}
                          </span>
                          <span className="w-3 h-3 rounded-full shrink-0" style={{backgroundColor: t.color}} />
                          <span className="font-bold text-slate-900 dark:text-white truncate">{t.name}</span>
                        </div>
                        <div className="text-left shrink-0 tabular-nums">
                          <span className="text-base font-extrabold text-slate-900 dark:text-white">
                            {formatFaNumber(t.score)} امتیاز
                          </span>
                        </div>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-[#21283B] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{width: `${widthPct}%`, backgroundColor: t.color}}
                        />
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        <span>درست: {formatFaNumber(t.correctCount)}</span>
                        <span>·</span>
                        <span>خطا: {formatFaNumber(t.foulCount)}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          زمان: {formatFaNumber(t.totalTimeUsedSec)} ثانیه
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
                className="min-h-[52px] rounded-2xl text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
                style={{backgroundColor: accentColor}}
              >
                <RotateCcw className="w-4 h-4" />
                <span>بازی مجدد با همین تیم‌ها</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="min-h-[52px] rounded-2xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-bold text-sm hover:bg-slate-50 dark:hover:bg-[#1E2538] cursor-pointer"
              >
                بازگشت به صفحه اصلی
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
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#161B28] border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xl animate-card-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              خروج از مسابقه فعلی؟
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              امتیازهای این دور ذخیره نشده و به صفحه اصلی برمی‌گردید.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmExit(false)}
                className="min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#232B3E] text-slate-800 dark:text-white text-sm font-semibold cursor-pointer"
              >
                ادامه بازی
              </button>
              <button
                type="button"
                onClick={onExit}
                className="min-h-[44px] rounded-xl bg-[#E03131] text-white text-sm font-semibold cursor-pointer"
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
