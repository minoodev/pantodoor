import {useMemo} from 'react';
import {PlayerAvatar} from './PlayerAvatar';
import type {TableSkin, Team} from '../types';

export interface TableSeat {
  seatIdx: number;
  name: string;
  teamIdx: number;
  teamId: string;
  teamName: string;
  teamColor: string;
  avatarId: number;
}

export const TABLE_SKIN_META: Record<TableSkin, {label: string; desc: string; rimColor: string}> = {
  classic_wood: {label: 'چوبی کلاسیک', desc: 'گرم و صمیمی', rimColor: '#D97E2A'},
  neon_cyber: {label: 'نئون آینده‌نگر', desc: 'آبی و بنفش', rimColor: '#22D3EE'},
  royal_fantasy: {label: 'سلطنتی فانتزی', desc: 'طلایی و زمردی', rimColor: '#FFB52E'},
  cozy_cafe: {label: 'کافه دورهمی', desc: 'دنج و چوبی', rimColor: '#D4A373'},
};

/**
 * Arranges 2-person Dowr teams around a circular table so partners always sit opposite each other.
 */
export function buildDowrTableSeats(teams: Team[]): TableSeat[] {
  const pairCount = teams.length;
  if (pairCount === 0) return [];
  const seats: TableSeat[] = [];

  for (let i = 0; i < pairCount; i++) {
    const t = teams[i];
    seats.push({
      seatIdx: i,
      name: t.members[0] || `${t.name} ۱`,
      teamIdx: i,
      teamId: t.id,
      teamName: t.name,
      teamColor: t.color,
      avatarId: t.avatarIds?.[0] ?? i,
    });
  }
  for (let i = 0; i < pairCount; i++) {
    const t = teams[i];
    seats.push({
      seatIdx: i + pairCount,
      name: t.members[1] || `${t.name} ۲`,
      teamIdx: i,
      teamId: t.id,
      teamName: t.name,
      teamColor: t.color,
      avatarId: t.avatarIds?.[1] ?? i + pairCount,
    });
  }
  return seats;
}

interface DowrRoundTableProps {
  seats: TableSeat[];
  activeSpeakerSeatIdx: number;
  activeGuesserSeatIdx: number;
  centerContent: React.ReactNode;
  skin?: TableSkin;
  urgent?: boolean;
  compact?: boolean;
}

export function DowrRoundTable({
  seats,
  activeSpeakerSeatIdx,
  activeGuesserSeatIdx,
  centerContent,
  skin = 'classic_wood',
  urgent = false,
  compact = false,
}: DowrRoundTableProps) {
  const count = seats.length;

  const coords = useMemo(() => {
    const rx = compact ? 42 : 41;
    const ry = compact ? 39 : 38;
    return seats.map((_, idx) => {
      const angle = (idx / Math.max(1, count)) * Math.PI * 2 - Math.PI / 2;
      return {
        x: 50 + Math.cos(angle) * rx,
        y: 50 + Math.sin(angle) * ry,
      };
    });
  }, [seats, count, compact]);

  const speakerPos = coords[activeSpeakerSeatIdx];
  const guesserPos = coords[activeGuesserSeatIdx];

  return (
    <div
      className={`relative w-full mx-auto ${
        compact ? 'max-w-[400px] h-[320px]' : 'max-w-[540px] h-[390px] sm:h-[420px]'
      }`}
    >
      {/* Ambient spotlight beneath table */}
      <div
        className={`absolute inset-4 rounded-full blur-2xl opacity-55 transition-colors duration-300 ${
          urgent
            ? 'bg-rose-500/75 animate-pulse-danger'
            : skin === 'neon_cyber'
            ? 'bg-cyan-400/45'
            : skin === 'royal_fantasy'
            ? 'bg-emerald-400/45'
            : 'bg-amber-400/45'
        }`}
        aria-hidden="true"
      />

      {/* Dynamic Outer Table Rim */}
      <div
        className={`absolute inset-x-[10%] inset-y-[14%] rounded-full table-rim-${skin} p-3 sm:p-4 flex items-center justify-center border-4 ${
          urgent
            ? 'border-rose-400/90'
            : skin === 'neon_cyber'
            ? 'border-cyan-300/80'
            : 'border-amber-200/80'
        }`}
      >
        {/* Dynamic Inner Table Surface */}
        <div
          className={`w-full h-full rounded-full table-felt-${skin} border-2 border-amber-300/40 relative overflow-hidden flex items-center justify-center p-4`}
        >
          {centerContent}
        </div>
      </div>

      {/* Glowing laser/beam connecting Speaker <-> Opposite Guesser */}
      {speakerPos && guesserPos && (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="dowrBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={urgent ? '#F43F5E' : '#FFB52E'} stopOpacity="0.95" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <stop offset="100%" stopColor={urgent ? '#F43F5E' : '#22D3EE'} stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <line
            x1={speakerPos.x}
            y1={speakerPos.y}
            x2={guesserPos.x}
            y2={guesserPos.y}
            stroke="url(#dowrBeamGrad)"
            strokeWidth="1.2"
            strokeDasharray="2.5 2"
            opacity="0.72"
          />
        </svg>
      )}

      {/* Player Avatar Seats around the table */}
      {seats.map((seat, idx) => {
        const pos = coords[idx];
        const isSpeaker = idx === activeSpeakerSeatIdx;
        const isGuesser = idx === activeGuesserSeatIdx;

        return (
          <div
            key={seat.seatIdx}
            className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-300 ${
              isSpeaker || isGuesser ? 'z-30' : 'z-20 opacity-92'
            }`}
            style={{left: `${pos.x}%`, top: `${pos.y}%`}}
          >
            {isSpeaker && (
              <span className="mb-0.5 px-1.5 py-0.5 rounded-full bg-[#FFB52E] text-[#361800] text-[9px] font-black shadow whitespace-nowrap">
                گوینده
              </span>
            )}
            {isGuesser && (
              <span className="mb-0.5 px-1.5 py-0.5 rounded-full bg-[#22D3EE] text-[#082F49] text-[9px] font-black shadow whitespace-nowrap">
                حدس‌زننده
              </span>
            )}
            <PlayerAvatar
              index={seat.avatarId}
              ringColor={seat.teamColor}
              size={compact ? (isSpeaker || isGuesser ? 46 : 38) : isSpeaker || isGuesser ? 54 : 44}
              highlighted={isSpeaker || isGuesser}
              isLeader={isSpeaker}
              emotion={isSpeaker ? 'excited' : isGuesser ? 'happy' : 'normal'}
              label={seat.name}
            />
          </div>
        );
      })}
    </div>
  );
}
