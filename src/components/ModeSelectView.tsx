import {ArrowLeft, ArrowRight, Check, Lightbulb, Theater, Users} from 'lucide-react';
import {useState} from 'react';
import type {TabRoute} from '../types';

interface ModeSelectViewProps {
  onSelectMode: (route: Extract<TabRoute, 'dowr' | 'pantomime'>) => void;
  onBack: () => void;
}

export function ModeSelectView({onSelectMode, onBack}: ModeSelectViewProps) {
  const [selected, setSelected] = useState<'dowr' | 'pantomime'>('dowr');

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-28 md:pb-14 min-h-[calc(100dvh-130px)] flex flex-col justify-between gap-6">
      <div className="space-y-6">
        {/* Step Header */}
        <section className="stage-panel-violet p-5 text-center space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/30 text-[11px] font-extrabold text-[#FFE899]">
            <span>مرحله ۱ از ۳</span>
            <span>·</span>
            <span>انتخاب حالت بازی</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl text-white drop-shadow">
            کدام بازی را شروع کنیم؟
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-purple-100/90">
            یکی از دو حالت را انتخاب کنید و سپس تنظیمات تیم‌ها را ادامه دهید.
          </p>
        </section>

        {/* Two Equal-Height Glowing Mode Cards */}
        <section className="grid sm:grid-cols-2 gap-4 items-stretch">
          {/* DOWR Card */}
          <button
            type="button"
            onClick={() => setSelected('dowr')}
            className={`relative rounded-[28px] p-6 text-right cursor-pointer transition-all flex flex-col justify-between gap-5 overflow-hidden ${
              selected === 'dowr'
                ? 'stage-panel-amber ring-4 ring-[#FFE047]/80 shadow-[0_0_28px_rgba(255,224,71,0.45)] scale-[1.01]'
                : 'stage-panel opacity-85 hover:opacity-100'
            }`}
          >
            {selected === 'dowr' && (
              <span className="absolute top-4 left-4 w-8 h-8 rounded-full bg-[#10C469] text-white flex items-center justify-center border-2 border-white shadow-lg">
                <Check className="w-5 h-5" strokeWidth={3} />
              </span>
            )}

            <div className="flex flex-col items-center text-center gap-3 pt-2">
              <span
                className="relative w-20 h-20 rounded-3xl flex items-center justify-center border-2 border-[#FFF3A8] shadow-[0_8px_22px_rgba(0,0,0,0.45)] overflow-hidden"
                style={{
                  background: 'radial-gradient(circle at 30% 25%, #FFE875 0%, #F59E0B 55%, #B45309 100%)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-1 h-[45%] rounded-b-full bg-gradient-to-b from-white/55 to-transparent"
                />
                <Lightbulb className="relative z-10 w-10 h-10 text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]" />
              </span>
              <h2 className="font-display text-3xl text-white drop-shadow">بازی دُور</h2>
              <p className="text-xs sm:text-sm font-bold text-amber-100/95 leading-relaxed">
                میز گرد سه‌بعدی با تایمر یکسره و آهنگ هیجانی! توضیح بده تا یارت حدس بزند.
              </p>
            </div>

            <div className="rounded-2xl bg-black/25 border border-white/20 p-3 flex items-center justify-center gap-2 text-xs font-extrabold text-[#FFF7B2]">
              <Users className="w-4 h-4 shrink-0" />
              <span>۴، ۶، ۸ یا ۱۰ نفر (تیم‌های دونفره)</span>
            </div>
          </button>

          {/* PANTOMIME Card */}
          <button
            type="button"
            onClick={() => setSelected('pantomime')}
            className={`relative rounded-[28px] p-6 text-right cursor-pointer transition-all flex flex-col justify-between gap-5 overflow-hidden ${
              selected === 'pantomime'
                ? 'stage-panel-violet ring-4 ring-[#C084FC]/85 shadow-[0_0_28px_rgba(192,132,252,0.5)] scale-[1.01]'
                : 'stage-panel opacity-85 hover:opacity-100'
            }`}
          >
            {selected === 'pantomime' && (
              <span className="absolute top-4 left-4 w-8 h-8 rounded-full bg-[#10C469] text-white flex items-center justify-center border-2 border-white shadow-lg">
                <Check className="w-5 h-5" strokeWidth={3} />
              </span>
            )}

            <div className="flex flex-col items-center text-center gap-3 pt-2">
              <span
                className="relative w-20 h-20 rounded-3xl flex items-center justify-center border-2 border-[#E9D5FF] shadow-[0_8px_22px_rgba(0,0,0,0.45)] overflow-hidden"
                style={{
                  background: 'radial-gradient(circle at 30% 25%, #D8B4FE 0%, #8B35FF 55%, #4C1D95 100%)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-1 h-[45%] rounded-b-full bg-gradient-to-b from-white/55 to-transparent"
                />
                <Theater className="relative z-10 w-10 h-10 text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]" />
              </span>
              <h2 className="font-display text-3xl text-white drop-shadow">بازی پانتومیم</h2>
              <p className="text-xs sm:text-sm font-bold text-purple-100/95 leading-relaxed">
                ادابازی حرفه‌ای فقط با حرکت دست و صورت؛ خطا فقط امتیاز کم می‌کند و بازی ادامه دارد.
              </p>
            </div>

            <div className="rounded-2xl bg-black/25 border border-white/20 p-3 flex items-center justify-center gap-2 text-xs font-extrabold text-[#E9D5FF]">
              <Users className="w-4 h-4 shrink-0" />
              <span>۲ تا ۵ تیم دلخواه (۲-۲، ۵-۵ و بیشتر)</span>
            </div>
          </button>
        </section>
      </div>

      {/* Bottom Reference Glossy Navigation Buttons */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="game-btn game-btn-blue min-h-[56px] rounded-2xl px-3 flex items-center gap-2.5 cursor-pointer"
        >
          <span className="w-10 h-10 rounded-full bg-white/25 border border-white/60 flex items-center justify-center shrink-0">
            <ArrowRight className="w-5 h-5" strokeWidth={2.8} />
          </span>
          <span className="font-display text-2xl flex-1 text-center pl-4">قبلی</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectMode(selected)}
          className="game-btn game-btn-green min-h-[56px] rounded-2xl px-3 flex items-center gap-2.5 cursor-pointer"
        >
          <span className="w-10 h-10 rounded-full bg-white/25 border border-white/60 flex items-center justify-center shrink-0">
            <ArrowLeft className="w-5 h-5" strokeWidth={2.8} />
          </span>
          <span className="font-display text-2xl flex-1 text-center pl-4">تأیید</span>
        </button>
      </div>
    </div>
  );
}
