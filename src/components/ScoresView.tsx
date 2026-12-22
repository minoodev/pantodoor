import {Crown, Play, Star, Trash2, Trophy, Users} from 'lucide-react';
import {formatFaNumber} from '../data/wordBank';
import type {GameHistoryRecord, TabRoute} from '../types';
import {PlayerAvatar} from './PlayerAvatar';

interface ScoresViewProps {
  history: GameHistoryRecord[];
  onNavigate: (tab: TabRoute) => void;
  onClearHistory?: () => void;
}

const RANK_BAR_CLASSES = [
  'bg-gradient-to-l from-[#1D4ED8] via-[#2563EB] to-[#1E3A8A] border-[#FACC15]',
  'bg-gradient-to-l from-[#DB2777] via-[#BE185D] to-[#831843] border-[#FBCFE8]',
  'bg-gradient-to-l from-[#B45309] via-[#92400E] to-[#78350F] border-[#FDE68A]',
  'bg-gradient-to-l from-[#7C3AED] via-[#5B21B6] to-[#3B0764] border-[#DDD6FE]',
  'bg-gradient-to-l from-[#059669] via-[#047857] to-[#064E3B] border-[#A7F3D0]',
];

export function ScoresView({history, onNavigate, onClearHistory}: ScoresViewProps) {
  const latest = history[0];
  const latestTeams = latest?.teams ?? [];

  return (
    <div className="max-w-lg mx-auto px-4 pt-4 pb-28 space-y-4">
      <div className="gem-frame">
        <span className="gem-pin -top-1 -right-1" aria-hidden="true" />
        <span className="gem-pin -top-1 -left-1" aria-hidden="true" />
        <span className="gem-pin -bottom-1 -right-1" aria-hidden="true" />
        <span className="gem-pin -bottom-1 -left-1" aria-hidden="true" />

        <div className="gem-frame-inner p-4 space-y-4">
          <div className="flex flex-col items-center text-center gap-1">
            <Trophy className="w-10 h-10 text-[#FFE866] drop-shadow-[0_4px_10px_rgba(250,204,21,0.45)]" />
            <h1 className="font-display text-3xl text-[#FFF3B0]">جدول امتیازات</h1>
            <p className="text-xs font-bold text-[#E9D5FF] tabular-nums">
              {formatFaNumber(history.length)} مسابقه ثبت‌شده
            </p>
          </div>

          {latestTeams.length > 0 ? (
            <div className="space-y-2.5">
              <div className="flex justify-center">
                <span className="crystal-btn-clip px-5 py-1 bg-[#1A0A3E] border border-[#FACC15]/80 text-[11px] font-extrabold text-[#FFE866]">
                  آخرین مسابقه ({latest.mode === 'dowr' ? 'بازی دور' : 'پانتومیم'})
                </span>
              </div>

              {latestTeams.map((t, idx) => (
                <div
                  key={`${t.name}_${idx}`}
                  className={`rounded-2xl border-2 px-3 py-2.5 flex items-center gap-3 shadow-lg ${
                    RANK_BAR_CLASSES[idx % RANK_BAR_CLASSES.length]
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-black/30 border border-[#FDE68A]/70 flex items-center justify-center shrink-0">
                    {idx === 0 ? (
                      <Crown className="w-5 h-5 text-[#FFE866] fill-[#F5B818]" />
                    ) : idx <= 2 ? (
                      <Star
                        className={`w-5 h-5 ${
                          idx === 1 ? 'text-slate-100 fill-slate-300' : 'text-amber-200 fill-amber-400'
                        }`}
                      />
                    ) : (
                      <span className="font-display text-lg text-white tabular-nums">
                        {formatFaNumber(idx + 1)}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex items-center gap-2">
                    <PlayerAvatar index={idx} ringColor={t.color} size={34} isLeader={idx === 0} />
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-white truncate">
                        رتبه {formatFaNumber(idx + 1)} · {t.name}
                      </p>
                    </div>
                  </div>

                  <div className="text-left shrink-0">
                    <span className="block font-display text-2xl text-[#FFF3B0] tabular-nums leading-none">
                      {formatFaNumber(t.score)}
                    </span>
                    <span className="block text-[9.5px] font-bold text-white/80">امتیاز</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center flex flex-col items-center gap-2">
              <Users className="w-11 h-11 text-[#C4B5FD]/60" />
              <p className="text-sm font-extrabold text-white">هنوز مسابقه‌ای ثبت نشده</p>
              <p className="text-xs text-[#E9D5FF]/80">
                یک بازی دور یا پانتومیم شروع کنید تا رتبه‌ها اینجا نمایش داده شود.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('mode')}
              className="game-btn game-btn-gold min-h-[52px] rounded-2xl flex items-center justify-center gap-2 font-display text-2xl cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>شروع مسابقه جدید</span>
            </button>
            {history.length > 0 && onClearHistory && (
              <button
                type="button"
                onClick={onClearHistory}
                className="game-btn game-btn-red min-h-[42px] rounded-xl flex items-center justify-center gap-1.5 text-xs font-extrabold cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>پاک کردن تاریخچه امتیازات</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
