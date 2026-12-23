import {useState} from 'react';
import type {TabRoute} from '../types';
import {JewelFrame} from './JewelFrame';

interface ModeSelectViewProps {
  onSelectMode: (route: Extract<TabRoute, 'dowr' | 'pantomime'>) => void;
  onBack: () => void;
  onOpenSettings?: () => void;
}

/**
 * Exact blank frame from user-provided backgrounds_6b63cfb7.jpeg (left panel)
 * with pixel-measured coordinates for subtitle ribbon, sapphire "بازی دور" card,
 * amethyst "بازی پانتومیم" card, and bottom راهنما / تنظیمات / خروج buttons.
 */
export function ModeSelectView({onSelectMode, onBack, onOpenSettings}: ModeSelectViewProps) {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="max-w-[420px] mx-auto px-3 pt-3 pb-28 space-y-3">
      <div className="relative w-full aspect-[708/1308] rounded-[22px] overflow-hidden select-none">
        <img
          src="/assets/game/bg_mode_select_frame.jpg"
          alt="انتخاب حالت بازی"
          className="absolute inset-0 w-full h-full object-fill pointer-events-none"
          draggable={false}
        />

        {/* Upper plaque title: "دور و" crafted in exact 3D beveled metallic gold matching "پانتومیم" */}
        <div className="absolute left-[18%] right-[18%] top-[13.4%] h-[10%] flex items-center justify-center pointer-events-none">
          <svg
            viewBox="0 0 260 92"
            className="w-full h-full overflow-visible"
            aria-label="دور و"
          >
            <defs>
              <linearGradient id="dowrGoldFace" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFDE8" />
                <stop offset="28%" stopColor="#FFE668" />
                <stop offset="56%" stopColor="#F5B427" />
                <stop offset="86%" stopColor="#DF8B12" />
                <stop offset="100%" stopColor="#B86206" />
              </linearGradient>
              <linearGradient id="dowrGoldBevel" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#7A3A06" />
                <stop offset="100%" stopColor="#260A4A" />
              </linearGradient>
            </defs>
            {/* Deep purple 3D outer shadow extrusion */}
            <text
              x="130"
              y="66"
              textAnchor="middle"
              className="font-display font-black"
              fontSize="72"
              fill="#230847"
              stroke="#230847"
              strokeWidth="14"
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              دور و
            </text>
            {/* Mid bronze-gold 3D bevel extrusion */}
            <text
              x="130"
              y="62"
              textAnchor="middle"
              className="font-display font-black"
              fontSize="72"
              fill="url(#dowrGoldBevel)"
              stroke="#3B125E"
              strokeWidth="10"
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              دور و
            </text>
            {/* Crisp metallic gold foreground face with sharp bronze rim */}
            <text
              x="130"
              y="58"
              textAnchor="middle"
              className="font-display font-black"
              fontSize="72"
              fill="url(#dowrGoldFace)"
              stroke="#5A2204"
              strokeWidth="3.4"
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              دور و
            </text>
          </svg>
        </div>

        {/* Subtitle ribbon: exact pixel-measured y=37.0%..40.4% */}
        <div className="absolute left-[24%] right-[24%] top-[36.9%] h-[3.6%] flex items-center justify-center pointer-events-none">
          <span className="font-display text-[13px] sm:text-[15px] text-[#FFF3B0] drop-shadow-[0_2px_3px_rgba(0,0,0,0.85)] whitespace-nowrap">
            حالت بازی را انتخاب کنید
          </span>
        </div>

        {/* Left Card: بازی دور (Royal Sapphire, artwork y=45.0%..81.2%, inner gold bar y=73.4%..77.3%) */}
        <button
          type="button"
          onClick={() => onSelectMode('dowr')}
          className="sprite-btn absolute left-[7.2%] top-[45.0%] w-[41.2%] h-[36.0%] focus:outline-none"
          aria-label="بازی دور"
        >
          <div className="absolute inset-x-0 top-[6%] h-[70%] flex flex-col items-center justify-center gap-1 px-2 text-center">
            <img
              src="/assets/game/badge_dor_table.png"
              alt="میز دور"
              className="w-[64%] aspect-square object-contain pointer-events-none"
              draggable={false}
            />
            <h2 className="font-display text-[18px] sm:text-[21px] text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] leading-tight">
              بازی دور
            </h2>
            <p className="text-[9.5px] sm:text-[10.5px] font-bold text-sky-100 leading-tight drop-shadow px-1">
              چالش حدس کلمه و سرعت عمل
            </p>
          </div>
          {/* Gold crystal button center: absolute relative to card (0.734-0.450)/0.360 = 78.9%, h=0.039/0.360=10.8% */}
          <div className="absolute left-[10%] right-[10%] top-[78.2%] h-[12.2%] flex items-center justify-center">
            <span className="font-display text-[12.5px] sm:text-[14px] text-[#2B0F00] drop-shadow-[0_1px_0_rgba(255,250,200,0.55)] whitespace-nowrap">
              شروع بازی دور
            </span>
          </div>
        </button>

        {/* Right Card: بازی پانتومیم (Amethyst Violet) */}
        <button
          type="button"
          onClick={() => onSelectMode('pantomime')}
          className="sprite-btn absolute right-[7.2%] top-[45.0%] w-[41.2%] h-[36.0%] focus:outline-none"
          aria-label="بازی پانتومیم"
        >
          <div className="absolute inset-x-0 top-[6%] h-[70%] flex flex-col items-center justify-center gap-1 px-2 text-center">
            <img
              src="/assets/game/badge_pantomime_masks.png"
              alt="ماسک پانتومیم"
              className="w-[62%] aspect-square object-contain pointer-events-none"
              draggable={false}
            />
            <h2 className="font-display text-[18px] sm:text-[21px] text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] leading-tight">
              بازی پانتومیم
            </h2>
            <p className="text-[9.5px] sm:text-[10.5px] font-bold text-purple-100 leading-tight drop-shadow px-1">
              مسابقه ایما و اشاره با کارت
            </p>
          </div>
          <div className="absolute left-[10%] right-[10%] top-[78.2%] h-[12.2%] flex items-center justify-center">
            <span className="font-display text-[12.5px] sm:text-[14px] text-[#2B0F00] drop-shadow-[0_1px_0_rgba(255,250,200,0.55)] whitespace-nowrap">
              شروع پانتومیم
            </span>
          </div>
        </button>

        {/* Bottom 3 exact pill buttons: y=89.9%..93.7% */}
        <button
          type="button"
          onClick={() => setShowHelp((v) => !v)}
          className="sprite-btn absolute left-[7.2%] top-[89.6%] w-[25.5%] h-[4.4%] flex items-center justify-center font-display text-[13px] sm:text-[15px] text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.85)]"
        >
          راهنما
        </button>
        <button
          type="button"
          onClick={() => (onOpenSettings ? onOpenSettings() : onBack())}
          className="sprite-btn absolute left-[37.2%] top-[89.6%] w-[25.6%] h-[4.4%] flex items-center justify-center font-display text-[13px] sm:text-[15px] text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.85)]"
        >
          تنظیمات
        </button>
        <button
          type="button"
          onClick={onBack}
          className="sprite-btn absolute right-[7.2%] top-[89.6%] w-[25.5%] h-[4.4%] flex items-center justify-center font-display text-[13px] sm:text-[15px] text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.85)]"
        >
          خروج
        </button>
      </div>

      {showHelp && (
        <JewelFrame tone="purple" className="animate-card-pop" innerClassName="p-3.5 text-xs font-bold text-purple-100 leading-relaxed space-y-1.5">
          <p>• <strong className="text-[#FFE866]">بازی دور:</strong> تیم‌های دونفره دور میز گرد سه‌بعدی با آهنگ هیجانی و امتیاز سرعتی.</p>
          <p>• <strong className="text-[#6EE7B7]">پانتومیم:</strong> هر نوبت همه کارت‌های انتخابی با امتیازهای ۲، ۴ و ۶ نمایش داده می‌شوند (حداکثر ۱ تعویض کلمه با ۱- امتیاز).</p>
        </JewelFrame>
      )}
    </div>
  );
}
