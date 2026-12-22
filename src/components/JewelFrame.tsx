import type {ReactNode} from 'react';

export type JewelFrameTone = 'blue' | 'purple' | 'green' | 'gold' | 'ruby';

const FRAME_SRC: Record<JewelFrameTone, string> = {
  blue: '/assets/ui/frames/frame_blue.png',
  purple: '/assets/ui/frames/frame_purple.png',
  green: '/assets/ui/frames/frame_green.png',
  gold: '/assets/ui/frames/frame_gold.png',
  ruby: '/assets/ui/frames/frame_purple.png',
};

const FRAME_STYLE: Record<
  JewelFrameTone,
  {outer: string; inner: string; rail: string; gem: string; gemBorder: string}
> = {
  blue: {
    outer: 'from-[#7DD3FC] via-[#1D68E6] to-[#0F2C7A]',
    inner: 'from-[#2A1B66] via-[#1B124A] to-[#120B36]',
    rail: 'border-[#38BDF8]/80',
    gem: 'from-[#E0F2FE] via-[#38BDF8] to-[#1D4ED8]',
    gemBorder: 'border-[#FDE68A]',
  },
  purple: {
    outer: 'from-[#E9D5FF] via-[#9333EA] to-[#4C1D95]',
    inner: 'from-[#3B176F] via-[#261052] to-[#170936]',
    rail: 'border-[#C084FC]/85',
    gem: 'from-[#F3E8FF] via-[#E879F9] to-[#7E22CE]',
    gemBorder: 'border-[#FDE68A]',
  },
  green: {
    outer: 'from-[#A7F3D0] via-[#10B981] to-[#065F46]',
    inner: 'from-[#164044] via-[#112A3E] to-[#0B1C2F]',
    rail: 'border-[#34D399]/80',
    gem: 'from-[#ECFDF5] via-[#34D399] to-[#047857]',
    gemBorder: 'border-[#FDE68A]',
  },
  gold: {
    outer: 'from-[#FFF7B2] via-[#F5B818] to-[#9A5B06]',
    inner: 'from-[#422078] via-[#291254] to-[#180A38]',
    rail: 'border-[#FACC15]/90',
    gem: 'from-[#FFFBEB] via-[#FACC15] to-[#B45309]',
    gemBorder: 'border-[#FFF7B2]',
  },
  ruby: {
    outer: 'from-[#FDA4AF] via-[#E11D48] to-[#881337]',
    inner: 'from-[#6D0B28] via-[#48071B] to-[#2B0411]',
    rail: 'border-[#FB7185]/85',
    gem: 'from-[#FFE4E6] via-[#F43F5E] to-[#9F1239]',
    gemBorder: 'border-[#FDE68A]',
  },
};

interface JewelFrameProps {
  tone?: JewelFrameTone;
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  /** Use full exact portrait PNG overlay (best for tall card-choice cards matching border_9a0b24c2.png) */
  portraitSprite?: boolean;
}

/**
 * Reusable crystal gemstone frame matching user-provided border_9a0b24c2.png.
 * - Zero dark outer shadows behind transparent PNG frames.
 * - portraitSprite=true overlays the exact high-res PNG frame with strictly inset inner fill.
 */
export function JewelFrame({
  tone = 'gold',
  children,
  className = '',
  innerClassName = '',
  portraitSprite = false,
}: JewelFrameProps) {
  const s = FRAME_STYLE[tone];

  if (portraitSprite) {
    return (
      <div className={`relative select-none bg-transparent ${className}`}>
        <div
          className={`absolute inset-[5%_6%] z-0 crystal-chamfer bg-gradient-to-b ${s.inner} overflow-hidden ${innerClassName}`}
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
      className={`relative p-[3px] rounded-[20px] bg-gradient-to-br ${s.outer} ${className}`}
    >
      {/* Top & bottom center diamond gems */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[6px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 rotate-45 bg-gradient-to-br ${s.gem} border-2 ${s.gemBorder} z-10`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[6px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 rotate-45 bg-gradient-to-br ${s.gem} border-2 ${s.gemBorder} z-10`}
      />
      {/* 4 corner faceted diamond pins */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[4px] -right-[4px] w-3 h-3 rotate-45 bg-gradient-to-br ${s.gem} border-[1.5px] ${s.gemBorder} z-10`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[4px] -left-[4px] w-3 h-3 rotate-45 bg-gradient-to-br ${s.gem} border-[1.5px] ${s.gemBorder} z-10`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[4px] -right-[4px] w-3 h-3 rotate-45 bg-gradient-to-br ${s.gem} border-[1.5px] ${s.gemBorder} z-10`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[4px] -left-[4px] w-3 h-3 rotate-45 bg-gradient-to-br ${s.gem} border-[1.5px] ${s.gemBorder} z-10`}
      />
      <div
        className={`relative rounded-[17px] border ${s.rail} bg-gradient-to-b ${s.inner} shadow-[inset_0_2px_0_rgba(255,255,255,0.22),inset_0_-4px_10px_rgba(6,2,20,0.48)] ${innerClassName}`}
      >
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
