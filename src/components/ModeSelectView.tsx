import {ArrowRight, HelpCircle, LogOut, Play, Settings} from 'lucide-react';
import {useState} from 'react';
import type {TabRoute} from '../types';

interface ModeSelectViewProps {
  onSelectMode: (route: Extract<TabRoute, 'dowr' | 'pantomime'>) => void;
  onBack: () => void;
  onOpenSettings?: () => void;
}

/**
 * Exact left panel of reference image_2ca7dfb0.png:
 * Faceted cosmic purple frame, side-by-side sapphire "بازی دور" card
 * (with faceted round-table crest) & amethyst "بازی پانتومیم" card (masks crest).
 */
export function ModeSelectView({onSelectMode, onBack, onOpenSettings}: ModeSelectViewProps) {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="max-w-lg mx-auto px-4 pt-4 pb-28 space-y-4">
      <div className="gem-frame">
        <span className="gem-pin -top-1 -right-1" aria-hidden="true" />
        <span className="gem-pin -top-1 -left-1" aria-hidden="true" />
        <span className="gem-pin -bottom-1 -right-1" aria-hidden="true" />
        <span className="gem-pin -bottom-1 -left-1" aria-hidden="true" />

        <div className="gem-frame-inner p-4 sm:p-5 space-y-4">
          {/* Ribbon Subtitle */}
          <div className="flex justify-center">
            <div className="crystal-btn-clip px-7 py-1.5 bg-gradient-to-b from-[#4C228F] to-[#261052] border-2 border-[#FACC15]">
              <span className="font-display text-lg text-[#FFF3B0]">حالت بازی را انتخاب کنید</span>
            </div>
          </div>

          {/* Two side-by-side vertical faceted gemstone cards */}
          <div className="grid grid-cols-2 gap-3 items-stretch">
            {/* بازی دور (Royal Sapphire + Round Table Crest) */}
            <button
              type="button"
              onClick={() => onSelectMode('dowr')}
              className="stage-panel-blue p-3.5 sm:p-4 flex flex-col items-center justify-between gap-3 text-center cursor-pointer transition-transform hover:scale-[1.02] active:scale-[0.98] relative"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center">
                <img
                  src="/assets/game/badge_dor_table.png"
                  alt="بازی دور"
                  className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)] select-none pointer-events-none"
                  draggable={false}
                />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-2xl sm:text-3xl text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]">
                  بازی دور
                </h2>
                <p className="text-[11px] font-bold text-sky-100 leading-snug">
                  چالش حدس کلمه و سرعت عمل روی میز گرد
                </p>
              </div>
              <span className="game-btn game-btn-gold w-full min-h-[42px] rounded-xl px-2 flex items-center justify-center gap-1 font-display text-base sm:text-lg">
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>شروع بازی دور</span>
              </span>
            </button>

            {/* بازی پانتومیم (Amethyst Violet + Masks Crest) */}
            <button
              type="button"
              onClick={() => onSelectMode('pantomime')}
              className="stage-panel-violet p-3.5 sm:p-4 flex flex-col items-center justify-between gap-3 text-center cursor-pointer transition-transform hover:scale-[1.02] active:scale-[0.98] relative"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center">
                <img
                  src="/assets/game/badge_pantomime_masks.png"
                  alt="بازی پانتومیم"
                  className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)] select-none pointer-events-none"
                  draggable={false}
                />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-2xl sm:text-3xl text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]">
                  بازی پانتومیم
                </h2>
                <p className="text-[11px] font-bold text-purple-100 leading-snug">
                  مسابقه ایما و اشاره با انتخاب کارت
                </p>
              </div>
              <span className="game-btn game-btn-green w-full min-h-[42px] rounded-xl px-2 flex items-center justify-center gap-1 font-display text-base sm:text-lg">
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>شروع پانتومیم</span>
              </span>
            </button>
          </div>

          {/* Bottom 3 crystal utility buttons matching reference */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <button
              type="button"
              onClick={onBack}
              className="game-btn game-btn-red min-h-[44px] rounded-xl px-2 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>خروج</span>
            </button>
            <button
              type="button"
              onClick={() => (onOpenSettings ? onOpenSettings() : onBack())}
              className="game-btn game-btn-blue min-h-[44px] rounded-xl px-2 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold cursor-pointer"
            >
              <Settings className="w-4 h-4" />
              <span>تنظیمات</span>
            </button>
            <button
              type="button"
              onClick={() => setShowHelp((v) => !v)}
              className="game-btn game-btn-violet min-h-[44px] rounded-xl px-2 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-extrabold cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>راهنما</span>
            </button>
          </div>

          {showHelp && (
            <div className="rounded-xl bg-[#1A0A3E] border-2 border-[#FACC15]/70 p-3.5 text-xs font-bold text-purple-100 leading-relaxed space-y-1.5 animate-card-pop">
              <p>• <strong className="text-[#FFE866]">بازی دور:</strong> تیم‌های دونفره دور میز گرد سه‌بعدی با آهنگ هیجانی و امتیاز سرعتی.</p>
              <p>• <strong className="text-[#6EE7B7]">پانتومیم:</strong> تیم‌های دلخواه با نمایش همه کارت‌های انتخابی و سه سطح ۲، ۴ و ۶ امتیازی.</p>
            </div>
          )}

          <button
            type="button"
            onClick={onBack}
            className="game-btn game-btn-slate w-full min-h-[44px] rounded-xl flex items-center justify-center gap-2 text-sm font-extrabold cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>بازگشت به صفحه اصلی</span>
          </button>
        </div>
      </div>
    </div>
  );
}
