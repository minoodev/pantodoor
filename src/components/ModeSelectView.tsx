import {useState} from 'react';
import type {TabRoute} from '../types';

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
      <div className="relative w-full aspect-[708/1308] rounded-[22px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.72)] select-none">
        <img
          src="/assets/game/bg_mode_select_frame.jpg"
          alt="انتخاب حالت بازی"
          className="absolute inset-0 w-full h-full object-fill pointer-events-none"
          draggable={false}
        />

        {/* Subtitle ribbon: exact y=33.5%..37.5% */}
        <div className="absolute left-[18%] right-[18%] top-[33.5%] h-[4.0%] flex items-center justify-center pointer-events-none">
          <span className="font-display text-[13px] sm:text-[15px] text-[#FFF3B0] drop-shadow-[0_2px_3px_rgba(0,0,0,0.85)] whitespace-nowrap">
            حالت بازی را انتخاب کنید
          </span>
        </div>

        {/* Left Card: بازی دور (Royal Sapphire, exact y=45.0%..81.2%) */}
        <button
          type="button"
          onClick={() => onSelectMode('dowr')}
          className="sprite-btn absolute left-[7.2%] top-[45.0%] w-[41.2%] h-[36.0%] focus:outline-none"
          aria-label="بازی دور"
        >
          <div className="w-full h-[76%] flex flex-col items-center justify-center gap-1.5 px-2 pt-3 text-center">
            <img
              src="/assets/game/badge_dor_table.png"
              alt="میز دور"
              className="w-[62%] aspect-square object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)] pointer-events-none"
              draggable={false}
            />
            <h2 className="font-display text-[18px] sm:text-[21px] text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] leading-none">
              بازی دور
            </h2>
            <p className="text-[9.5px] sm:text-[10.5px] font-bold text-sky-100 leading-snug drop-shadow">
              چالش حدس کلمه و سرعت عمل روی میز گرد
            </p>
          </div>
          <div className="w-full h-[20%] flex items-center justify-center pt-[2%]">
            <span className="font-display text-[13px] sm:text-[15px] text-[#240C00] drop-shadow-[0_1px_0_rgba(255,255,255,0.4)]">
              شروع بازی دور
            </span>
          </div>
        </button>

        {/* Right Card: بازی پانتومیم (Amethyst Violet, exact y=45.0%..81.2%) */}
        <button
          type="button"
          onClick={() => onSelectMode('pantomime')}
          className="sprite-btn absolute right-[7.2%] top-[45.0%] w-[41.2%] h-[36.0%] focus:outline-none"
          aria-label="بازی پانتومیم"
        >
          <div className="w-full h-[76%] flex flex-col items-center justify-center gap-1.5 px-2 pt-3 text-center">
            <img
              src="/assets/game/badge_pantomime_masks.png"
              alt="ماسک پانتومیم"
              className="w-[62%] aspect-square object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)] pointer-events-none"
              draggable={false}
            />
            <h2 className="font-display text-[18px] sm:text-[21px] text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] leading-none">
              بازی پانتومیم
            </h2>
            <p className="text-[9.5px] sm:text-[10.5px] font-bold text-purple-100 leading-snug drop-shadow">
              مسابقه ایما و اشاره با انتخاب کارت
            </p>
          </div>
          <div className="w-full h-[20%] flex items-center justify-center pt-[2%]">
            <span className="font-display text-[13px] sm:text-[15px] text-[#240C00] drop-shadow-[0_1px_0_rgba(255,255,255,0.4)]">
              شروع پانتومیم
            </span>
          </div>
        </button>

        {/* Bottom 3 exact pill buttons: y=89.0%..94.4% */}
        <button
          type="button"
          onClick={() => setShowHelp((v) => !v)}
          className="sprite-btn absolute left-[7.2%] top-[89.0%] w-[25.5%] h-[5.4%] flex items-center justify-center font-display text-[13px] sm:text-[15px] text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.85)]"
        >
          راهنما
        </button>
        <button
          type="button"
          onClick={() => (onOpenSettings ? onOpenSettings() : onBack())}
          className="sprite-btn absolute left-[37.2%] top-[89.0%] w-[25.6%] h-[5.4%] flex items-center justify-center font-display text-[13px] sm:text-[15px] text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.85)]"
        >
          تنظیمات
        </button>
        <button
          type="button"
          onClick={onBack}
          className="sprite-btn absolute right-[7.2%] top-[89.0%] w-[25.5%] h-[5.4%] flex items-center justify-center font-display text-[13px] sm:text-[15px] text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.85)]"
        >
          خروج
        </button>
      </div>

      {showHelp && (
        <div className="gem-frame animate-card-pop">
          <div className="gem-frame-inner p-3.5 text-xs font-bold text-purple-100 leading-relaxed space-y-1.5">
            <p>• <strong className="text-[#FFE866]">بازی دور:</strong> تیم‌های دونفره دور میز گرد سه‌بعدی با آهنگ هیجانی و امتیاز سرعتی.</p>
            <p>• <strong className="text-[#6EE7B7]">پانتومیم:</strong> هر نوبت همه کارت‌های انتخابی با امتیازهای ۲، ۴ و ۶ نمایش داده می‌شوند (حداکثر ۱ تعویض کلمه با ۱- امتیاز).</p>
          </div>
        </div>
      )}
    </div>
  );
}
