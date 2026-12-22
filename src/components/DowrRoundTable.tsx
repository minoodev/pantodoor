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
  const safeSpeakerIdx = count > 0 ? ((activeSpeakerSeatIdx % count) + count) % count : -1;
  const safeGuesserIdx = count > 0 ? ((activeGuesserSeatIdx % count) + count) % count : -1;

  // Elliptical seating calibrated to the 3D isometric round tables with generous top clearance
  const coords = useMemo(() => {
    const rx = compact ? 37 : 39;
    const ry = compact ? 36 : 36;
    const centerY = compact ? 52 : 51;
    return seats.map((_, idx) => {
      const angle = (idx / Math.max(1, count)) * Math.PI * 2 - Math.PI / 2;
      return {
        x: 50 + Math.cos(angle) * rx,
        y: centerY + Math.sin(angle) * ry,
      };
    });
  }, [seats, count, compact]);

  const speakerPos = safeSpeakerIdx >= 0 ? coords[safeSpeakerIdx] : undefined;
  const guesserPos = safeGuesserIdx >= 0 ? coords[safeGuesserIdx] : undefined;

  return (
    <div
      className={`relative w-full mx-auto ${
        compact ? 'max-w-[440px] pt-7 pb-6' : 'max-w-[600px] pt-9 pb-7'
      }`}
    >
      <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-[28px] overflow-visible">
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
          <div
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(14,7,32,0.52)_0%,rgba(14,7,32,0.16)_52%,rgba(11,6,24,0.62)_100%)]"
            aria-hidden="true"
          />
        </div>

        {/* Dual-layer glowing laser beam locked to exact circle centers (Speaker <-> Guesser) */}
        {speakerPos && guesserPos && (
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="dowrBeamCore" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={urgent ? '#F43F5E' : '#FFE047'} stopOpacity="1" />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.98" />
                <stop offset="100%" stopColor={urgent ? '#F43F5E' : '#22D3EE'} stopOpacity="1" />
              </linearGradient>
              <filter id="dowrBeamGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="1.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {/* Outer soft halo */}
            <line
              x1={speakerPos.x}
              y1={speakerPos.y}
              x2={guesserPos.x}
              y2={guesserPos.y}
              stroke={urgent ? '#F43F5E' : '#FFE047'}
              strokeWidth="3.2"
              strokeLinecap="round"
              opacity="0.34"
              filter="url(#dowrBeamGlow)"
            />
            {/* Crisp dashed core */}
            <line
              x1={speakerPos.x}
              y1={speakerPos.y}
              x2={guesserPos.x}
              y2={guesserPos.y}
              stroke="url(#dowrBeamCore)"
              strokeWidth="1.25"
              strokeDasharray="2.6 1.8"
              strokeLinecap="round"
              opacity="0.96"
            />
            {/* Center anchor dots */}
            <circle cx={speakerPos.x} cy={speakerPos.y} r="1.9" fill={urgent ? '#F43F5E' : '#FFE047'} />
            <circle cx={guesserPos.x} cy={guesserPos.y} r="1.9" fill={urgent ? '#F43F5E' : '#22D3EE'} />
          </svg>
        )}

        {/* Center Glassmorphic Word / Clock Surface */}
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none px-6 pt-1">
          <div className="pointer-events-auto rounded-2xl bg-[#14082E]/88 backdrop-blur-md border-2 border-[#E8AB34] px-3 py-1.5 sm:px-4 sm:py-2.5 max-w-[64%] sm:max-w-[54%]">
            {centerContent}
          </div>
        </div>

        {/* Seated Cartoon Avatars: wrapper strictly sized to avatar circle so -translate-x/y-1/2 hits EXACT center */}
        {seats.map((seat, idx) => {
          const pos = coords[idx];
          const isSpeaker = idx === safeSpeakerIdx;
          const isGuesser = idx === safeGuesserIdx;
          const isActive = isSpeaker || isGuesser;
          const avatarSize = compact ? (isActive ? 42 : 34) : isActive ? 50 : 40;

          return (
            <div
              key={seat.seatIdx}
              className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                isActive ? 'z-30 opacity-100 scale-100' : 'z-20 opacity-60 scale-95'
              }`}
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                width: avatarSize,
                height: avatarSize,
              }}
            >
              {/* Out-of-flow role pill ABOVE circle (never shifts center!) */}
              {isSpeaker && (
                <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-0.5 rounded-full bg-[#FFE047] text-[#361800] text-[9px] font-black shadow whitespace-nowrap border border-white/85">
                  گوینده
                </span>
              )}
              {isGuesser && (
                <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-0.5 rounded-full bg-[#22D3EE] text-[#082F49] text-[9px] font-black shadow whitespace-nowrap border border-white/85">
                  حدس‌زننده
                </span>
              )}

              <PlayerAvatar
                index={seat.avatarId}
                ringColor={seat.teamColor}
                size={avatarSize}
                highlighted={isActive}
                isLeader={isSpeaker}
                emotion={isSpeaker ? 'excited' : isGuesser ? 'happy' : 'normal'}
              />

              {/* Out-of-flow player name pill BELOW circle (never shifts center!) */}
              <span
                className={`pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-1 inline-flex items-center justify-center px-2 py-0.5 rounded-lg text-[10px] font-extrabold leading-none max-w-[100px] truncate whitespace-nowrap shadow ${
                  isSpeaker
                    ? 'bg-[#FFE047] text-[#361800] border border-white/80'
                    : isGuesser
                    ? 'bg-[#22D3EE] text-[#082F49] border border-white/80'
                    : 'bg-[#1D0E36]/95 text-purple-100 border border-purple-400/40'
                }`}
              >
                {seat.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
