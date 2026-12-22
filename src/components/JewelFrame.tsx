import {useId, type ReactNode} from 'react';

export type JewelFrameTone = 'blue' | 'purple' | 'green' | 'gold' | 'ruby';

const FRAME_SRC: Record<JewelFrameTone, string> = {
  blue: '/assets/ui/frames/frame_blue.png',
  purple: '/assets/ui/frames/frame_purple.png',
  green: '/assets/ui/frames/frame_green.png',
  gold: '/assets/ui/frames/frame_gold.png',
  ruby: '/assets/ui/frames/frame_purple.png',
};

interface TonePalette {
  innerTop: string;
  innerMid: string;
  innerBot: string;
  innerGroove: string;
  innerStroke: string;
  sheenColor: string;
  gemTL: string;
  gemTR: string;
  gemBL: string;
  gemBR: string;
  gemOutline: string;
}

const FRAME_PALETTE: Record<JewelFrameTone, TonePalette> = {
  blue: {
    innerTop: '#243C8A',
    innerMid: '#182563',
    innerBot: '#0F1846',
    innerGroove: '#0B1236',
    innerStroke: '#60A5FA',
    sheenColor: '#93C5FD',
    gemTL: '#E0F2FE',
    gemTR: '#7DD3FC',
    gemBL: '#2563EB',
    gemBR: '#1E3A8A',
    gemOutline: '#172554',
  },
  purple: {
    innerTop: '#4A218A',
    innerMid: '#36176E',
    innerBot: '#250D54',
    innerGroove: '#1B093D',
    innerStroke: '#A78BFA',
    sheenColor: '#D8B4FE',
    gemTL: '#F7D4FF',
    gemTR: '#D56CFF',
    gemBL: '#8E2CE2',
    gemBR: '#4C1499',
    gemOutline: '#2E0A5E',
  },
  green: {
    innerTop: '#165D56',
    innerMid: '#0F4140',
    innerBot: '#0A2B2E',
    innerGroove: '#071F22',
    innerStroke: '#34D399',
    sheenColor: '#6EE7B7',
    gemTL: '#D1FAE5',
    gemTR: '#34D399',
    gemBL: '#059669',
    gemBR: '#064E3B',
    gemOutline: '#042F2E',
  },
  gold: {
    innerTop: '#4C248A',
    innerMid: '#331566',
    innerBot: '#210C48',
    innerGroove: '#170733',
    innerStroke: '#FACC15',
    sheenColor: '#FDE047',
    gemTL: '#FFFBE0',
    gemTR: '#FACC15',
    gemBL: '#D97706',
    gemBR: '#78350F',
    gemOutline: '#451A03',
  },
  ruby: {
    innerTop: '#7D1134',
    innerMid: '#580A23',
    innerBot: '#390517',
    innerGroove: '#26030F',
    innerStroke: '#FB7185',
    sheenColor: '#FDA4AF',
    gemTL: '#FFE4E6',
    gemTR: '#FB7185',
    gemBL: '#BE123C',
    gemBR: '#4C0519',
    gemOutline: '#380312',
  },
};

/**
 * Exact sculpted angled metallic-gold corner shield with 4-facet gleaming pyramid diamond gem
 * matching user's praised dlg_confirm.png frame 1:1.
 */
function CornerShield({
  corner,
  palette,
  uid,
}: {
  corner: 'tl' | 'tr' | 'bl' | 'br';
  palette: TonePalette;
  uid: string;
}) {
  const posClass =
    corner === 'tl'
      ? '-top-[3px] -left-[3px]'
      : corner === 'tr'
      ? '-top-[3px] -right-[3px] scale-x-[-1]'
      : corner === 'bl'
      ? '-bottom-[3px] -left-[3px] scale-y-[-1]'
      : '-bottom-[3px] -right-[3px] scale-x-[-1] scale-y-[-1]';

  const goldId = `${uid}-g-${corner}`;
  const goldDarkId = `${uid}-gd-${corner}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 42 42"
      className={`pointer-events-none absolute ${posClass} w-[26px] h-[26px] sm:w-[30px] sm:h-[30px] z-20`}
    >
      <defs>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF7BD" />
          <stop offset="38%" stopColor="#F2B93B" />
          <stop offset="78%" stopColor="#B87319" />
          <stop offset="100%" stopColor="#7C4408" />
        </linearGradient>
        <linearGradient id={goldDarkId} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFEFA0" />
          <stop offset="100%" stopColor="#93530C" />
        </linearGradient>
      </defs>
      {/* Subtle diagonal jewel sheen triangle just inside body beneath top corners */}
      <polygon points="10,28 24,18 14,34" fill={palette.sheenColor} opacity="0.22" />
      {/* Sculpted angled gold shield outer bronze outline */}
      <path
        d="M2,11 L11,2 L39,2 L30,11 L20,20 L11,30 L2,39 Z"
        fill="#4E2605"
      />
      {/* Sculpted metallic gold shield mount */}
      <path
        d="M4,12 L12,4 L36,4 L28,11 L19,19 L11,28 L4,36 Z"
        fill={`url(#${goldId})`}
      />
      {/* Crisp bevel ridge highlight */}
      <path
        d="M4,12 L12,4 L36,4 L33,7 L14,7 L7,14 L7,33 L4,36 Z"
        fill="#FFF9CC"
        opacity="0.65"
      />
      {/* Inner recessed socket shadow */}
      <polygon points="9,9 21,9 21,21 9,21" fill={`url(#${goldDarkId})`} stroke="#4E2605" strokeWidth="1.2" />
      {/* 4-Facet Gleaming Pyramid Diamond Gemstone */}
      <g>
        {/* Top-left bright facet */}
        <polygon points="10,10 20,10 15,15" fill={palette.gemTL} />
        {/* Bottom-left mid-bright facet */}
        <polygon points="10,10 15,15 10,20" fill={palette.gemTR} />
        {/* Top-right mid-dark facet */}
        <polygon points="20,10 20,20 15,15" fill={palette.gemBL} />
        {/* Bottom-right deep facet */}
        <polygon points="20,20 10,20 15,15" fill={palette.gemBR} />
        {/* Facet border & crisp ridge lines */}
        <rect x="10" y="10" width="10" height="10" fill="none" stroke={palette.gemOutline} strokeWidth="0.85" />
        <line x1="10" y1="10" x2="20" y2="20" stroke="#FFFFFF" strokeWidth="0.6" opacity="0.55" />
        <line x1="20" y1="10" x2="10" y2="20" stroke="#FFFFFF" strokeWidth="0.45" opacity="0.4" />
        {/* Tiny gleaming white specular star glint at apex */}
        <circle cx="15" cy="15" r="1.4" fill="#FFFFFF" opacity="0.95" />
      </g>
    </svg>
  );
}

interface JewelFrameProps {
  tone?: JewelFrameTone;
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  /** Use full exact portrait PNG overlay (best for tall card-choice cards matching border_9a0b24c2.png) */
  portraitSprite?: boolean;
}

/**
 * Ornate beveled metallic gold crystal frame matching dlg_confirm.png 1:1.
 * Features dark bronze outer hairline, thick beveled metallic gold rail,
 * inner dark groove, 4 sculpted angled gold corner shields with 4-facet pyramid gems,
 * and zero dark outer shadows behind the frame.
 */
export function JewelFrame({
  tone = 'gold',
  children,
  className = '',
  innerClassName = '',
  portraitSprite = false,
}: JewelFrameProps) {
  const uid = useId().replace(/:/g, '');
  const p = FRAME_PALETTE[tone];

  if (portraitSprite) {
    return (
      <div className={`relative select-none bg-transparent ${className}`}>
        <div
          className={`absolute inset-[5%_6%] z-0 crystal-chamfer overflow-hidden ${innerClassName}`}
          style={{
            background: `linear-gradient(180deg, ${p.innerTop} 0%, ${p.innerMid} 55%, ${p.innerBot} 100%)`,
          }}
        >
          {children}
        </div>
        <img
          src={FRAME_SRC[tone]}
          alt=""
          aria-hidden="true"
          className="relative z-10 w-full h-full object-fill pointer-events-none"
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative p-[6px] rounded-[16px] ${className}`}
      style={{
        background: 'linear-gradient(180deg, #FFF5BA 0%, #E8AB34 26%, #B47118 72%, #8A4F0B 100%)',
        border: '1.5px solid #4E2605',
        boxShadow: 'inset 0 1.5px 0 rgba(255, 252, 224, 0.9), inset 0 -1.5px 0 rgba(78, 38, 5, 0.7)',
      }}
    >
      {/* 4 Sculpted Angled Gold Corner Shields + 4-Facet Pyramid Diamond Gemstones */}
      <CornerShield corner="tl" palette={p} uid={uid} />
      <CornerShield corner="tr" palette={p} uid={uid} />
      <CornerShield corner="bl" palette={p} uid={uid} />
      <CornerShield corner="br" palette={p} uid={uid} />

      {/* Inner Dark Groove + Toned Beveled Crystal Body */}
      <div
        className={`relative rounded-[11px] overflow-hidden ${innerClassName}`}
        style={{
          background: `linear-gradient(180deg, ${p.innerTop} 0%, ${p.innerMid} 52%, ${p.innerBot} 100%)`,
          border: `1.5px solid ${p.innerGroove}`,
          boxShadow: `inset 0 1.5px 0 ${p.innerStroke}66, inset 0 -2px 0 rgba(6, 2, 18, 0.65)`,
        }}
      >
        {/* Subtle top gloss strip inside crystal body */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[10px]"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, transparent 100%)',
          }}
        />
        {children}
      </div>
    </div>
  );
}

export type SpriteButtonKind =
  | 'start'
  | 'continue'
  | 'settings'
  | 'confirm'
  | 'cancel'
  | 'back'
  | 'next'
  | 'prev';

interface SpriteButtonProps {
  kind: SpriteButtonKind;
  onClick: () => void;
  alt: string;
  className?: string;
  disabled?: boolean;
}

const BTN_SRC: Record<SpriteButtonKind, string> = {
  start: '/assets/ui/buttons/btn_start.png',
  continue: '/assets/ui/buttons/btn_continue.png',
  settings: '/assets/ui/buttons/btn_settings.png',
  confirm: '/assets/ui/buttons/btn_confirm.png',
  cancel: '/assets/ui/buttons/btn_cancel.png',
  back: '/assets/ui/buttons/btn_back.png',
  next: '/assets/ui/buttons/btn_next.png',
  prev: '/assets/ui/buttons/btn_prev.png',
};

/**
 * Exact faceted crystal button PNG sliced directly from user's buttons_6fed5d82.png.
 * Pure transparent perimeter with zero dark shadow behind the PNG.
 */
export function SpriteButton({kind, onClick, alt, className = '', disabled = false}: SpriteButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={alt}
      className={`sprite-btn inline-flex items-center justify-center bg-transparent border-0 p-0 focus:outline-none ${className}`}
    >
      <img
        src={BTN_SRC[kind]}
        alt={alt}
        className="w-full h-full object-contain pointer-events-none"
        draggable={false}
      />
    </button>
  );
}
