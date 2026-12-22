interface PlayerAvatarProps {
  index: number;
  ringColor: string;
  size?: number;
  highlighted?: boolean;
  isLeader?: boolean;
  emotion?: 'happy' | 'excited' | 'surprised' | 'winner' | 'normal';
  label?: string;
}

// 20 distinct stylized 3D-cartoon avatars matching the Design System spec
const AVATARS = [
  {skin: '#FCD5B5', hair: '#4A2C11', shirt: '#2563EB', bg: '#1D4ED8', glasses: false, longHair: false, beard: false, hat: false},
  {skin: '#FFE0BD', hair: '#2D1A0E', shirt: '#EC4899', bg: '#7E22CE', glasses: false, longHair: true, beard: false, hat: false},
  {skin: '#F3C69F', hair: '#6B3410', shirt: '#10B981', bg: '#047857', glasses: true, longHair: false, beard: false, hat: false},
  {skin: '#FFE3C8', hair: '#1F140F', shirt: '#F59E0B', bg: '#B45309', glasses: true, longHair: true, beard: false, hat: false},
  {skin: '#F8CEAC', hair: '#3B2314', shirt: '#8B5CF6', bg: '#5B21B6', glasses: false, longHair: false, beard: true, hat: false},
  {skin: '#FAD2B4', hair: '#7C2D12', shirt: '#EF4444', bg: '#B91C1C', glasses: false, longHair: true, beard: false, hat: false},
  {skin: '#EFC097', hair: '#1C1917', shirt: '#06B6D4', bg: '#0E7490', glasses: true, longHair: false, beard: true, hat: false},
  {skin: '#FFE4CC', hair: '#92400E', shirt: '#F97316', bg: '#C2410C', glasses: false, longHair: true, beard: false, hat: false},
  {skin: '#F6CCA8', hair: '#312E81', shirt: '#22C55E', bg: '#15803D', glasses: false, longHair: false, beard: false, hat: true},
  {skin: '#FFDAB9', hair: '#4C1D95', shirt: '#F43F5E', bg: '#BE123C', glasses: true, longHair: true, beard: false, hat: false},
  {skin: '#E5B28B', hair: '#111827', shirt: '#3B82F6', bg: '#1E3A8A', glasses: false, longHair: false, beard: true, hat: true},
  {skin: '#FFE6D1', hair: '#B45309', shirt: '#A855F7', bg: '#6B21A8', glasses: false, longHair: true, beard: false, hat: false},
  {skin: '#D9A077', hair: '#27272A', shirt: '#14B8A6', bg: '#115E59', glasses: true, longHair: false, beard: false, hat: false},
  {skin: '#FDE0C6', hair: '#581C87', shirt: '#E11D48', bg: '#881337', glasses: false, longHair: true, beard: false, hat: false},
  {skin: '#F0BC91', hair: '#451A03', shirt: '#F59E0B', bg: '#92400E', glasses: true, longHair: false, beard: true, hat: false},
  {skin: '#FFD4B3', hair: '#7F1D1D', shirt: '#22D3EE', bg: '#155E75', glasses: true, longHair: true, beard: false, hat: false},
  {skin: '#E8B892', hair: '#0F172A', shirt: '#4F46E5', bg: '#312E81', glasses: false, longHair: false, beard: false, hat: true},
  {skin: '#FFF0E0', hair: '#854D0E', shirt: '#DB2777', bg: '#831843', glasses: false, longHair: true, beard: false, hat: false},
  {skin: '#D49A71', hair: '#18181B', shirt: '#16A34A', bg: '#14532D', glasses: true, longHair: false, beard: true, hat: true},
  {skin: '#FCE2CC', hair: '#3B0764', shirt: '#9333EA', bg: '#4C1D95', glasses: false, longHair: true, beard: false, hat: false},
];

export function PlayerAvatar({
  index,
  ringColor,
  size = 52,
  highlighted = false,
  isLeader = false,
  emotion = 'happy',
  label,
}: PlayerAvatarProps) {
  const style = AVATARS[Math.abs(index) % AVATARS.length];

  return (
    <div className="relative inline-flex flex-col items-center select-none">
      {isLeader && (
        <span
          className="absolute -top-3.5 z-20 text-base leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]"
          aria-hidden="true"
        >
          👑
        </span>
      )}
      <div
        className={`relative rounded-full p-[3px] transition-transform duration-200 ${
          highlighted ? 'scale-110' : ''
        }`}
        style={{
          width: size,
          height: size,
          background: highlighted
            ? `linear-gradient(135deg, #FFF3B0, #FFB52E, ${ringColor})`
            : ringColor,
          boxShadow: highlighted
            ? `0 0 0 3px rgba(255, 181, 46, 0.72), 0 0 22px ${ringColor}`
            : `0 4px 10px rgba(0, 0, 0, 0.45)`,
        }}
      >
        <svg
          viewBox="0 0 64 64"
          className="w-full h-full rounded-full overflow-hidden"
          style={{background: `radial-gradient(circle at 50% 25%, ${style.bg} 0%, #140B28 100%)`}}
        >
          {style.longHair && (
            <ellipse cx="32" cy="34" rx="20" ry="22" fill={style.hair} />
          )}
          <path d="M12 64 C14 48, 22 44, 32 44 C42 44, 50 48, 52 64 Z" fill={style.shirt} />
          <path d="M27 44 L32 52 L37 44 Z" fill="#FFFFFF" opacity="0.85" />
          <rect x="28" y="38" width="8" height="9" rx="4" fill={style.skin} />
          <circle cx="32" cy="29" r="14" fill={style.skin} />
          <circle cx="18" cy="30" r="3.2" fill={style.skin} />
          <circle cx="46" cy="30" r="3.2" fill={style.skin} />
          <path
            d={
              style.longHair
                ? 'M17 27 C17 15, 26 11, 32 11 C39 11, 47 16, 47 27 C42 20, 26 19, 17 27 Z'
                : 'M18 25 C17 13, 25 10, 34 10 C42 10, 48 16, 46 25 C43 19, 36 17, 29 19 C24 20, 20 22, 18 25 Z'
            }
            fill={style.hair}
          />
          {style.hat && (
            <g>
              <path d="M16 18 C18 8, 46 8, 48 18 Z" fill={style.shirt} />
              <rect x="14" y="17" width="36" height="4" rx="2" fill="#FFB52E" />
            </g>
          )}
          {style.beard && (
            <path d="M20 33 C21 43, 43 43, 44 33 C40 37, 24 37, 20 33 Z" fill={style.hair} opacity="0.88" />
          )}
          <circle cx="26.5" cy="29" r="2.2" fill="#1E1B4B" />
          <circle cx="37.5" cy="29" r="2.2" fill="#1E1B4B" />
          <circle cx="27.2" cy="28.3" r="0.8" fill="#FFFFFF" />
          <circle cx="38.2" cy="28.3" r="0.8" fill="#FFFFFF" />
          {style.glasses && (
            <g stroke="#2E1065" strokeWidth="1.6" fill="none">
              <circle cx="26.5" cy="29" r="4.8" />
              <circle cx="37.5" cy="29" r="4.8" />
              <line x1="31.3" y1="29" x2="32.7" y2="29" />
            </g>
          )}
          <ellipse cx="22.5" cy="33" rx="2.6" ry="1.4" fill="#FB7185" opacity="0.45" />
          <ellipse cx="41.5" cy="33" rx="2.6" ry="1.4" fill="#FB7185" opacity="0.45" />
          {emotion === 'surprised' ? (
            <circle cx="32" cy="36" r="2.8" fill="#7C2D12" />
          ) : emotion === 'excited' || emotion === 'winner' ? (
            <path d="M26 34 Q32 42 38 34 Z" fill="#FFFFFF" stroke="#7C2D12" strokeWidth="1.4" />
          ) : (
            <path d="M27.5 34.5 Q32 39 36.5 34.5" stroke="#7C2D12" strokeWidth="1.9" fill="none" strokeLinecap="round" />
          )}
        </svg>
      </div>
      {label && (
        <span
          className={`mt-1 px-2 py-0.5 rounded-lg text-[10.5px] font-extrabold max-w-[74px] truncate shadow ${
            highlighted
              ? 'bg-[#FFB52E] text-[#361800]'
              : 'bg-[#201039]/95 text-white border border-purple-400/40'
          }`}
        >
          {label}
        </span>
      )}
    </div>
  );
}
