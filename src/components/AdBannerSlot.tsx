import {useEffect, useRef} from 'react';
import type {AdConfig, AdNetworkId} from '../types';

export const AD_NETWORK_LABELS: Record<AdNetworkId, {name: string; en: string; desc: string}> = {
  tapsell: {
    name: 'تپسل پلاس',
    en: 'Tapsell Plus',
    desc: 'محبوب‌ترین پلتفرم تبلیغات بنری و همسان برای اپ‌های اندرویدی ایران',
  },
  adivery: {
    name: 'ادوری',
    en: 'Adivery',
    desc: 'شبکه واسط هوشمند برای بنر استاندارد و تبلیغات کافه‌بازار / گوگل‌پلی',
  },
  yektanet: {
    name: 'یکتانت',
    en: 'Yektanet',
    desc: 'پلتفرم تبلیغات بنری و همسان تحت وب و PWA فارسی',
  },
  admob: {
    name: 'Google AdMob',
    en: 'Google AdMob',
    desc: 'شبکه رسمی تبلیغات گوگل‌پلی (مناسب کاربران بین‌المللی)',
  },
  bazaar: {
    name: 'کافه‌بازار / مایکت',
    en: 'Bazaar Bridge',
    desc: 'جایگاه اختصاصی سازگار با WebView اندروید و پرداخت درون‌برنامه‌ای',
  },
};

declare global {
  interface Window {
    PantomDowrAds?: {
      renderBanner?: (el: HTMLElement, network: AdNetworkId, unitId: string, appId: string) => void;
    };
  }
}

interface AdBannerSlotProps {
  config: AdConfig;
  placement: string;
  onOpenAdSettings?: () => void;
  className?: string;
}

export function AdBannerSlot({config, placement, onOpenAdSettings, className = ''}: AdBannerSlotProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const unitId = config.adUnitIds[config.activeNetwork]?.trim() || '';
  const appId = config.appIds[config.activeNetwork]?.trim() || '';
  const networkMeta = AD_NETWORK_LABELS[config.activeNetwork];

  useEffect(() => {
    if (!config.bannersEnabled || !containerRef.current) return;
    // Hook for real native Android WebView / JS SDK bridge (Tapsell, Adivery, Yektanet, AdMob)
    if (unitId && window.PantomDowrAds?.renderBanner) {
      window.PantomDowrAds.renderBanner(containerRef.current, config.activeNetwork, unitId, appId);
    }
  }, [config.bannersEnabled, config.activeNetwork, unitId, appId, placement]);

  if (!config.bannersEnabled) return null;

  const hasLiveUnit = Boolean(unitId) && !config.testMode;

  return (
    <div
      ref={containerRef}
      data-ad-network={config.activeNetwork}
      data-ad-placement={placement}
      data-ad-unit-id={unitId || 'unconfigured'}
      data-ad-mode={config.testMode ? 'test' : 'live'}
      aria-label="جایگاه تبلیغ بنری"
      className={`w-full max-w-3xl mx-auto ${className}`}
    >
      {hasLiveUnit ? (
        <div
          id={`pantom-ad-slot-${placement}`}
          className="min-h-[54px] w-full flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B28] px-4 py-2 text-xs text-slate-500 dark:text-slate-400"
        >
          در انتظار پاسخ تبلیغ از {networkMeta.name}...
        </div>
      ) : config.houseAdFallback ? (
        <div className="min-h-[52px] w-full flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-[#161B28]/80 px-4 py-2">
          <div className="min-w-0 flex flex-col sm:flex-row sm:items-center sm:gap-2">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 shrink-0">
              جایگاه تبلیغ بنری · {networkMeta.name}
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
              |
            </span>
            <span className="text-xs text-slate-700 dark:text-slate-300 truncate">
              {unitId
                ? `حالت آزمایشی فعال است (شناسه: ${unitId.slice(0, 14)})`
                : 'آماده اتصال شناسه بنر (تپسل، ادوری، یکتانت یا AdMob)'}
            </span>
          </div>
          {onOpenAdSettings && (
            <button
              type="button"
              onClick={onOpenAdSettings}
              className="text-xs font-semibold text-[#3B5BDB] dark:text-[#748FFC] hover:underline whitespace-nowrap shrink-0 py-1 px-2"
            >
              تنظیم تبلیغ
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
