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
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E3085] dark:bg-[#3B5BDB] text-white font-semibold transition-colors hover:bg-[#18266B] dark:hover:bg-[#4C6EF5] whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3 py-2 text-xs min-h-[40px]' : 'px-4 py-2.5 text-sm min-h-[44px]'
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
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#1B2233] text-slate-800 dark:text-slate-100 font-medium transition-colors hover:bg-slate-50 dark:hover:bg-[#232C42] whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3 py-2 text-xs min-h-[40px]' : 'px-4 py-2.5 text-sm min-h-[44px]'
        } ${className}`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{compact ? 'نصب اپ' : isIOS ? 'راهنمای نصب آیفون' : 'نصب روی اندروید'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="راهنمای نصب اپلیکیشن پانتوم دور"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#161B28] p-6 shadow-xl border border-slate-200 dark:border-slate-800 animate-card-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                نصب پانتوم دور روی گوشی
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="بستن"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300 list-decimal pr-5">
                <li>در مرورگر Safari دکمه اشتراک‌گذاری (Share) را لمس کنید.</li>
                <li>گزینه «Add to Home Screen» را انتخاب کنید.</li>
                <li>در پایان دکمه Add را بزنید تا اپ روی صفحه اصلی قرار گیرد.</li>
              </ol>
            ) : (
              <ol className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300 list-decimal pr-5">
                <li>در مرورگر Chrome اندروید، منوی سه‌نقطه بالا را باز کنید.</li>
                <li>گزینه «نصب برنامه» یا «Add to Home screen» را بزنید.</li>
                <li>پانتوم دور به‌صورت تمام‌صفحه و آفلاین روی گوشی اجرا می‌شود.</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[44px] rounded-xl bg-[#1E3085] dark:bg-[#3B5BDB] text-white text-sm font-semibold hover:bg-[#18266B] transition-colors cursor-pointer"
            >
              متوجه شدم
            </button>
          </div>
        </div>
      )}
    </>
  );
}
