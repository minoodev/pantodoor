import {Download, X} from 'lucide-react';
import {useState} from 'react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  className?: string;
}

export function PWAInstallButton({compact = false, className = ''}: PWAInstallButtonProps) {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`game-btn game-btn-blue inline-flex items-center justify-center gap-2 rounded-2xl font-extrabold whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3 py-2 text-xs min-h-[40px]' : 'px-4 py-2.5 text-sm min-h-[48px]'
        } ${className}`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{compact ? 'نصب اپ' : 'نصب روی گوشی (رایگان)'}</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={`game-btn game-btn-blue inline-flex items-center justify-center gap-2 rounded-2xl font-extrabold whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3 py-2 text-xs min-h-[40px]' : 'px-4 py-2.5 text-sm min-h-[48px]'
        } ${className}`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{compact ? 'نصب اپ' : isIOS ? 'راهنمای نصب آیفون' : 'نصب روی اندروید'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="راهنمای نصب اپلیکیشن پانتوم دور"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm stage-panel-gold p-6 animate-card-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="font-display text-2xl text-[#FFE047]">
                نصب پانتوم دور روی گوشی
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-purple-200 hover:bg-white/10 cursor-pointer"
                aria-label="بستن"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-3 text-sm leading-relaxed text-purple-100 list-decimal pr-5">
                <li>در مرورگر Safari دکمه اشتراک‌گذاری (Share) را لمس کنید.</li>
                <li>گزینه «Add to Home Screen» را انتخاب کنید.</li>
                <li>در پایان دکمه Add را بزنید تا اپ روی صفحه اصلی قرار گیرد.</li>
              </ol>
            ) : (
              <ol className="space-y-3 text-sm leading-relaxed text-purple-100 list-decimal pr-5">
                <li>در مرورگر Chrome اندروید، منوی سه‌نقطه بالا را باز کنید.</li>
                <li>گزینه «نصب برنامه» یا «Add to Home screen» را بزنید.</li>
                <li>پانتوم دور به‌صورت تمام‌صفحه و آفلاین روی گوشی اجرا می‌شود.</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="game-btn game-btn-gold mt-6 w-full min-h-[48px] rounded-2xl text-sm font-extrabold cursor-pointer"
            >
              متوجه شدم
            </button>
          </div>
        </div>
      )}
    </>
  );
}
