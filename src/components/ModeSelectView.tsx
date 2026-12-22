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

        {/* Upper plaque title: "دور" with golden shine matching reference image_bdbc0fa8.png */}
        <div className="absolute left-[22%] right-[22%] top-[14.2%] h-[8.5%] flex items-center justify-center pointer-events-none">
          <span
            className="font-display text-[36px] sm:text-[42px] leading-none tracking-wide text-transparent bg-clip-text bg-gradient-to-b from-[#FFF7B2] via-[#FFD84D] to-[#C97704]"
            style={{filter: 'drop-shadow(0 3px 0 #3B125E) drop-shadow(0 5px 8px rgba(0,0,0,0.65))'}}
          >
            دور و
          </span>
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
              className="w-[64%] aspect-square object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)] pointer-events-none"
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
              className="w-[62%] aspect-square object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)] pointer-events-none"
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
