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

export const TABLE_SKIN_META: Record<
  TableSkin,
  {label: string; desc: string; rimColor: string; image: string}
> = {
  classic_wood: {
    label: 'چوبی کلاسیک',
    desc: 'گرم و صمیمی',
    rimColor: '#D97E2A',
    image: '/assets/game/table_classic_wood_3d.jpg',
  },
  neon_cyber: {
    label: 'نئون آینده‌نگر',
    desc: 'آبی و بنفش',
    rimColor: '#22D3EE',
    image: '/assets/game/table_neon_cyber_3d.jpg',
  },
  royal_fantasy: {
    label: 'سنگی سلطنتی',
    desc: 'طلایی و سنگی',
    rimColor: '#FFB52E',
    image: '/assets/game/table_royal_stone_3d.jpg',
  },
  cozy_cafe: {
    label: 'کازینو سبز',
    desc: 'مخملی و سبز',
    rimColor: '#10B981',
    image: '/assets/game/table_green_felt_3d.jpg',
  },
};

/**
 * Arranges 2-person Dowr teams around a 3D round table so partners always sit opposite each other.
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
  const skinMeta = TABLE_SKIN_META[skin] ?? TABLE_SKIN_META.classic_wood;

  // Elliptical seating calibrated to the 3D isometric round tables with generous top clearance
  const coords = useMemo(() => {
    const rx = compact ? 38 : 39;
    const ry = compact ? 33 : 33;
    const centerY = compact ? 54 : 53;
    return seats.map((_, idx) => {
      const angle = (idx / Math.max(1, count)) * Math.PI * 2 - Math.PI / 2;
      return {
        x: 50 + Math.cos(angle) * rx,
        y: centerY + Math.sin(angle) * ry,
      };
    });
  }, [seats, count, compact]);

  const speakerPos = coords[activeSpeakerSeatIdx];
  const guesserPos = coords[activeGuesserSeatIdx];

  return (
    <div
      className={`relative w-full mx-auto ${
        compact ? 'max-w-[440px] pt-6 pb-4' : 'max-w-[600px] pt-8 pb-5'
      }`}
    >
      <div
        className={`relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-[28px] overflow-visible`}
      >
        {/* Ambient spotlight glow behind the 3D table */}
        <div
          className={`pointer-events-none absolute -inset-2 rounded-[34px] blur-2xl opacity-60 transition-colors duration-300 ${
            urgent ? 'bg-rose-500/75 animate-pulse-danger' : ''
          }`}
          style={!urgent ? {backgroundColor: `${skinMeta.rimColor}44`} : undefined}
          aria-hidden="true"
        />

        {/* Real 3D Isometric Perspective Table with Chairs */}
        <div
          className={`relative w-full h-full rounded-[26px] overflow-hidden border-[3px] shadow-[0_14px_34px_rgba(0,0,0,0.65)] ${
            urgent ? 'border-rose-400' : 'border-amber-300/65'
          }`}
        >
          <img
            src={skinMeta.image}
            alt={skinMeta.label}
            className="w-full h-full object-cover scale-[1.03] select-none pointer-events-none"
            draggable={false}
          />
          {/* Subtle vignette for high-contrast center card readability */}
          <div
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(14,7,32,0.52)_0%,rgba(14,7,32,0.16)_52%,rgba(11,6,24,0.62)_100%)]"
            aria-hidden="true"
          />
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
                <stop offset="0%" stopColor={urgent ? '#F43F5E' : '#FFE047'} stopOpacity="0.95" />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <stop offset="100%" stopColor={urgent ? '#F43F5E' : '#22D3EE'} stopOpacity="0.95" />
              </linearGradient>
            </defs>
            <line
              x1={speakerPos.x}
              y1={speakerPos.y}
              x2={guesserPos.x}
              y2={guesserPos.y}
              stroke="url(#dowrBeamGrad)"
              strokeWidth="1.25"
              strokeDasharray="2.5 2"
              opacity="0.82"
            />
          </svg>
        )}

        {/* Center Glassmorphic Word / Clock Surface */}
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none px-8 pt-2">
          <div className="pointer-events-auto rounded-2xl bg-[#14082E]/82 backdrop-blur-md border-2 border-amber-300/65 shadow-[0_8px_28px_rgba(0,0,0,0.6)] px-3.5 py-2.5 sm:px-5 sm:py-3.5 max-w-[72%] sm:max-w-[62%]">
            {centerContent}
          </div>
        </div>

        {/* Seated Cartoon Avatars around the 3D chairs (never clipped!) */}
        {seats.map((seat, idx) => {
          const pos = coords[idx];
          const isSpeaker = idx === activeSpeakerSeatIdx;
          const isGuesser = idx === activeGuesserSeatIdx;

          return (
            <div
              key={seat.seatIdx}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-all duration-300 ${
                isSpeaker || isGuesser ? 'z-30' : 'z-20 opacity-95'
              }`}
              style={{left: `${pos.x}%`, top: `${pos.y}%`}}
            >
              {isSpeaker && (
                <span className="mb-0.5 px-1.5 py-0.5 rounded-full bg-[#FFE047] text-[#361800] text-[9px] font-black shadow whitespace-nowrap border border-white/80">
                  گوینده
                </span>
              )}
              {isGuesser && (
                <span className="mb-0.5 px-1.5 py-0.5 rounded-full bg-[#22D3EE] text-[#082F49] text-[9px] font-black shadow whitespace-nowrap border border-white/80">
                  حدس‌زننده
                </span>
              )}
              <PlayerAvatar
                index={seat.avatarId}
                ringColor={seat.teamColor}
                size={compact ? (isSpeaker || isGuesser ? 42 : 34) : isSpeaker || isGuesser ? 50 : 40}
                highlighted={isSpeaker || isGuesser}
                isLeader={isSpeaker}
                emotion={isSpeaker ? 'excited' : isGuesser ? 'happy' : 'normal'}
                label={seat.name}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
